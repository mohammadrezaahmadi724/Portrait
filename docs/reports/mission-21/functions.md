# functions.md

## ZARINPAL_OPEN_PAYMENT_STATUSES

`lib/payments/zarinpal-open-statuses.ts`

```typescript
/** وضعیت‌هایی که verify/callback می‌تواند به verified برساند */
export const ZARINPAL_OPEN_PAYMENT_STATUSES = [
  "initiated",
  "verify_pending",
  "failed",
  "expired",
] as const;

export type ZarinpalOpenPaymentStatus = (typeof ZARINPAL_OPEN_PAYMENT_STATUSES)[number];
```

## handleZarinpalCallback

`lib/payments/service.ts`

```typescript
export async function handleZarinpalCallback(input: {
  authority: string;
  statusParam?: string;
}): Promise<ZarinpalCallbackResult> {
  if (!(await isModuleEnabled("payments"))) {
    return { ok: false, status: 403, error: "module disabled" };
  }
  const db = getDb();
  if (!db) return { ok: false, status: 503, error: "no db" };
  const payments = await db
    .select()
    .from(shopPayments)
    .where(eq(shopPayments.authority, input.authority))
    .limit(1);
  const payment = payments[0];
  if (!payment) return { ok: false, status: 404, error: "payment not found" };

  const orderRows = await db
    .select()
    .from(shopOrders)
    .where(eq(shopOrders.id, payment.orderId))
    .limit(1);
  const order = orderRows[0];
  if (!order || payment.amount !== order.totalAmount) {
    return { ok: false, status: 400, error: "amount mismatch" };
  }

  if (payment.status === "verified") {
    const out = await db.transaction(async (tx) => {
      const rows = await tx
        .select()
        .from(shopPayments)
        .where(eq(shopPayments.id, payment.id))
        .limit(1);
      const p = rows[0]!;
      return finalizeVerifiedPaymentInTx(tx, p);
    });
    if (out && out.ok) {
      return { ok: true, orderId: out.orderId, duplicate: out.duplicate, refId: payment.refId ?? undefined };
    }
    if (out && out.ok === false) {
      return { ok: false, status: out.status, error: out.error };
    }
    return { ok: true, orderId: payment.orderId, duplicate: true };
  }

  if (input.statusParam === "NOK") {
    await db
      .update(shopPayments)
      .set({ status: "failed", rawCallback: { status: input.statusParam } })
      .where(
        and(
          eq(shopPayments.id, payment.id),
          eq(shopPayments.status, "initiated")
        )
      );
    return { ok: false, status: 400, error: "cancelled" };
  }

  const verify = await zarinpalVerifyDetailed({
    authority: input.authority,
    amount: payment.amount,
    paymentCreatedAt: payment.createdAt,
  });

  if (verify.ok === false && "retry" in verify && verify.retry) {
    await db
      .update(shopPayments)
      .set({
        status: "verify_pending",
        lastError: verify.error,
        rawCallback: { code: verify.code, pending: true },
      })
      .where(and(eq(shopPayments.id, payment.id), openZarinpalPaymentStatus()));
    return {
      ok: false,
      status: 503,
      error: "verify_pending",
      errorCode: "retry",
    };
  }

  if (verify.ok === false) {
    await db
      .update(shopPayments)
      .set({
        status: "failed",
        lastError: verify.error,
        rawCallback: { code: verify.code, failed: true },
      })
      .where(and(eq(shopPayments.id, payment.id), openZarinpalPaymentStatus()));
    return {
      ok: false,
      status: 400,
      error: verify.error,
      errorCode: verify.code != null ? String(verify.code) : undefined,
    };
  }

  const verifiedRef = verify.refId;
  const verifiedCode = verify.code;

  const result = await db.transaction(async (tx) => {
    const [verified] = await tx
      .update(shopPayments)
      .set({
        status: "verified",
        refId: verifiedRef,
        verifiedAt: new Date(),
        lastError: null,
        rawCallback: { refId: verifiedRef, code: verifiedCode },
      })
      .where(and(eq(shopPayments.id, payment.id), openZarinpalPaymentStatus()))
      .returning();
    if (!verified) {
      const current = await tx
        .select()
        .from(shopPayments)
        .where(eq(shopPayments.id, payment.id))
        .limit(1);
      const p = current[0];
      if (p?.status === "verified") {
        const fin = await finalizeVerifiedPaymentInTx(tx, p);
        if (fin?.ok) {
          return {
            ok: true as const,
            duplicate: true,
            orderId: payment.orderId,
            refId: p.refId ?? verifiedRef,
          };
        }
        if (fin && fin.ok === false) {
          return { ok: false as const, status: fin.status, error: fin.error };
        }
      }
      return { ok: false as const, status: 409, error: "already processed" };
    }
    const paid = await markOrderPaidInTx(tx, payment.orderId);
    if (!paid) {
      const orderNow = await tx
        .select()
        .from(shopOrders)
        .where(eq(shopOrders.id, payment.orderId))
        .limit(1);
      const st = orderNow[0]?.status;
      if (st === "cancelled") {
        await refundRequiredForCancelledOrder(tx, payment.id, payment.orderId);
        return { ok: false as const, status: 409, error: "order cancelled" };
      }
      if (st === "paid" || st === "fulfillment" || st === "completed") {
        return {
          ok: true as const,
          duplicate: true,
          orderId: payment.orderId,
          refId: verifiedRef,
        };
      }
    } else {
      await enqueuePostOrderPaidInTx(tx, payment.orderId);
    }
    return {
      ok: true as const,
      duplicate: !paid,
      orderId: payment.orderId,
      refId: verifiedRef,
    };
  });

  return result;
}
```

## finalizeVerifiedPaymentInTx

`lib/payments/service.ts`

```typescript
export async function finalizeVerifiedPaymentInTx(
  tx: PortraitDbTx,
  payment: typeof shopPayments.$inferSelect
): Promise<FinalizePaymentResult> {
  if (payment.status !== "verified") {
    return null;
  }
  const orderRows = await tx
    .select()
    .from(shopOrders)
    .where(eq(shopOrders.id, payment.orderId))
    .limit(1);
  const order = orderRows[0];
  if (!order) {
    return { ok: false, status: 404, error: "order not found" };
  }
  if (order.status === "pending_payment") {
    const paid = await markOrderPaidInTx(tx, payment.orderId);
    if (paid) {
      await enqueuePostOrderPaidInTx(tx, payment.orderId);
      if (order.userId) {
        await notifyPanelUser({
          userId: order.userId,
          kind: "payment_verified",
          title: "پرداخت موفق",
          body: `سفارش ${payment.orderId} با موفقیت پرداخت شد.`,
        });
      }
    }
    return { ok: true, duplicate: !paid, orderId: payment.orderId };
  }
  if (
    order.status === "paid" ||
    order.status === "fulfillment" ||
    order.status === "completed"
  ) {
    return { ok: true, duplicate: true, orderId: payment.orderId };
  }
  if (order.status === "cancelled") {
    await refundRequiredForCancelledOrder(tx, payment.id, payment.orderId);
    return { ok: false, status: 409, error: "order cancelled" };
  }
  return { ok: false, status: 409, error: "order not payable" };
}
```

## reverseZarinpalPayment

`lib/payments/zarinpal-reverse.ts`

```typescript
export async function reverseZarinpalPayment(input: {
  paymentId: string;
  adminUserId: string;
  confirmToken: string;
}) {
  if (!(await isModuleEnabled("zarinpal_reverse"))) {
    return { ok: false as const, message: "module disabled" };
  }
  if (process.env.ZARINPAL_REVERSE_ENABLED !== "true") {
    return { ok: false as const, message: "ZARINPAL_REVERSE_ENABLED not true" };
  }
  const expected = input.paymentId.slice(0, 8);
  if (input.confirmToken !== expected) {
    return { ok: false as const, message: "confirm token mismatch" };
  }
  const db = getDb();
  if (!db) return { ok: false as const, message: "no db" };
  const [payment] = await db
    .select()
    .from(shopPayments)
    .where(eq(shopPayments.id, input.paymentId))
    .limit(1);
  if (!payment?.authority || payment.status !== "verified") {
    return { ok: false as const, message: "payment not reversible" };
  }
  const verifiedAt = payment.verifiedAt ?? payment.createdAt;
  if (Date.now() - verifiedAt.getTime() > REVERSE_WINDOW_MS) {
    await db.insert(internalQueueJobs).values({
      jobType: "manual_refund_queue",
      payload: { paymentId: payment.id, reason: "reverse_window_expired" },
      status: "pending",
      dedupeKey: `manual-refund-${payment.id}`,
    });
    return { ok: false as const, message: "window expired; queued manual refund" };
  }
  const out = await zarinpalReversePayment(payment.authority);
  await db.transaction(async (tx) => {
    if (out.ok) {
      await tx
        .update(shopPayments)
        .set({ status: "reversed", lastError: null })
        .where(eq(shopPayments.id, payment.id));
    }
    await writeShopAdminAudit(
      {
        actorUserId: input.adminUserId,
        entity: "shop_payments",
        entityId: payment.id,
        action: out.ok ? "zarinpal_reverse" : "zarinpal_reverse_failed",
        before: payment,
        after: {
          code: out.code,
          error: out.ok ? null : "error" in out ? out.error : "reverse failed",
        },
      },
      tx
    );
  });
  if (out.ok) return { ok: true as const, code: out.code };
  return { ok: false as const, message: "error" in out ? out.error : "reverse failed" };
}
```

## zarinpalReversePayment

`lib/payments/zarinpal-adapter.ts`

```typescript
export async function zarinpalReversePayment(authority: string): Promise<
  | { ok: true; code: number }
```

## checkScopedRateLimit

`lib/rate-limit/ip-bucket.ts`

```typescript
export async function checkScopedRateLimit(
  scopeKey: string,
  action: string,
  limitPerWindow: number
): Promise<boolean> {
  const db = getDb();
  if (!db) return true;
  const windowSlot = Math.floor(Date.now() / (15 * 60_000));
  const safe = scopeKey.slice(0, 120);
  const key = `scope:${action}:${safe}:${windowSlot}`;
  const rows = await db.execute(sql`
  INSERT INTO ip_rate_limits (bucket_key, count)
  VALUES (${key}, 1)
  ON CONFLICT (bucket_key)
  DO UPDATE SET count = ip_rate_limits.count + 1
  RETURNING count
`);
  const count = Number((rows as unknown as { count: number }[])[0]?.count ?? 0);
  return count <= limitPerWindow;
}
```

## stripHeaderNavActiveClasses

`lib/portrait-chrome/nav-inactive.ts`

```typescript
export function stripHeaderNavActiveClasses(html: string): string {
  return html.replace(
    /(<li[^>]*\bclass=")([^"]*)(")/g,
    (_full, prefix: string, classes: string, suffix: string) => {
      const trimmed = classes
        .split(/\s+/)
        .filter((c) => c && c !== "active")
        .join(" ");
      return `${prefix}${trimmed}${suffix}`;
    }
  );
}
```

## PortraitMobileNavScript

`lib/portrait-chrome/mobile-nav-script.tsx`

```typescript
export function PortraitMobileNavScript() {
  const code = `
(function(){
  function closeMenu(){
    document.querySelectorAll('.xb-nav-mobile').forEach(function(b){ b.classList.remove('active'); });
    document.querySelectorAll('.xb-header-menu').forEach(function(m){ m.classList.remove('active'); });
  }
  document.querySelectorAll('.xb-nav-mobile, .side-menu .xb-nav-mobile').forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.preventDefault();
      btn.classList.toggle('active');
      document.querySelectorAll('.xb-header-menu').forEach(function(m){ m.classList.toggle('active'); });
    });
  });
  document.querySelectorAll('.xb-menu-close, .xb-header-menu-backdrop').forEach(function(btn){
    btn.addEventListener('click', function(e){
      e.preventDefault();
      closeMenu();
    });
  });
})();`;
  return (
    <script
      dangerouslySetInnerHTML={{ __html: code }}
      suppressHydrationWarning
    />
  );
}
```

## smsIrSendVerify

`lib/sms/sms-ir-client.ts`

```typescript
export async function smsIrSendVerify(input: {
  mobile: string;
  templateId: number;
  parameters: { name: string; value: string }[];
}): Promise<
  | { ok: true; messageId: string; disposition: "success" }
```

## enqueueShopWeeklyTehranOpenCheck

`lib/jobs/shop-weekly-tehran.ts`

```typescript
export async function enqueueShopWeeklyTehranOpenCheck(
  openJobType: string,
  dedupeKey: string
) {
  if (!(await isModuleEnabled("price_check_policy"))) return;
  const db = getDb();
  if (!db) return;
  const rows = await db.select().from(shopSchedules).limit(1);
  const sched = rows[0];
  if (!sched || sched.forcedClosed) return;
  if (!isOpenByWeeklyJson(sched.weeklyJson)) return;
  await enqueueJob(openJobType, { source: "weekly_tehran" }, new Date(), dedupeKey);
}
```

## isOpenByWeeklyJson

`lib/jobs/shop-weekly-tehran.ts`

```typescript
export function isOpenByWeeklyJson(weeklyJson: unknown, now = new Date()): boolean {
  const w = weeklyJson as { slots?: WeeklySlot[] };
  if (!w?.slots?.length) return false;
  const { day, hm } = tehranParts(now);
  return w.slots.some((s) => s.day === day && hm >= s.open && hm < s.close);
}
```

## writeShopAdminAudit

`lib/store/admin-audit.ts`

```typescript
export async function writeShopAdminAudit(
  input: {
    actorUserId: string;
    entity: string;
    entityId: string;
    action: string;
    before?: unknown;
    after?: unknown;
  },
  tx?: PortraitDbTx
) {
  const db = tx ?? getDb();
  if (!db) return;
  await db.insert(shopAdminAudit).values({
    actorUserId: input.actorUserId,
    entity: input.entity,
    entityId: input.entityId,
    action: input.action,
    beforeJson: input.before != null ? auditJsonSafe(input.before) : null,
    afterJson: input.after != null ? auditJsonSafe(input.after) : null,
  });
}
```

## claimFulfillmentJob

`app/panel/(dash)/fulfillment/actions.ts`

```typescript
export async function claimFulfillmentJob(formData: FormData) {
  if (!(await isModuleEnabled("manual_fulfillment_ops"))) {
    throw new Error("module disabled");
  }
  const operator = await requirePanelAction("manual_fulfillment");
  const id = String(formData.get("id"));
  const db = getDb();
  if (!db) throw new Error("no db");
  const result = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(shopFulfillments)
      .set({
        staffUserId: operator.id,
        status: "in_progress",
      })
      .where(
        and(
          eq(shopFulfillments.id, id),
          eq(shopFulfillments.status, "pending"),
          isNull(shopFulfillments.staffUserId)
        )
      )
      .returning();
    if (row) {
      await writeShopAdminAudit(
        {
          actorUserId: operator.id,
          entity: "shop_fulfillments",
          entityId: id,
          action: "claim",
          after: row,
        },
        tx
      );
    }
    return row;
  });
  if (!result) throw new Error("already claimed");
  revalidatePath("/panel/fulfillment");
}
```

