# functions.md

## classifyZarinpalVerifyCode

`lib/payments/zarinpal-verify-codes.ts`

```typescript
export function classifyZarinpalVerifyCode(
  code: number | undefined,
  ctx?: { paymentAgeMinutes?: number; reconcileMinAgeMinutes?: number | null }
): "success" | "retry" | "failed" {
  if (code === 100 || code === 101) return "success";
  if (code == null || Number.isNaN(code)) return "retry";
  if (ZARINPAL_VERIFY_RETRY_CODES.has(code)) return "retry";
  if (code === -51) {
    const minAge = ctx?.reconcileMinAgeMinutes;
    const age = ctx?.paymentAgeMinutes ?? 0;
    if (minAge != null && age > minAge) return "failed";
    return "retry";
  }
  if (ZARINPAL_VERIFY_DEFINITIVE_FAIL_CODES.has(code)) return "failed";
  return "retry";
}
```

## isZarinpalVerifySuccessCode

`lib/payments/zarinpal-verify-codes.ts`

```typescript
export function isZarinpalVerifySuccessCode(code: number): boolean {
  return code === 100 || code === 101;
}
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

## openZarinpalPaymentStatus

`lib/payments/service.ts`

```typescript
/* openZarinpalPaymentStatus: not found */
```

## payOrRedirect

`lib/checkout/website-checkout.ts`

```typescript
export async function payOrRedirect(
  userId: string,
  orderId: string,
  amount: bigint,
  paymentMethod: "zarinpal" | "wallet"
) {
  const db = getDb();
  if (!db) throw new OrderEngineError("no_database", "no db", 503);
  const orderRows = await db
    .select()
    .from(shopOrders)
    .where(eq(shopOrders.id, orderId))
    .limit(1);
  const order = orderRows[0];
  if (!order) {
    throw new OrderEngineError("order_not_found", "order not found", 404);
  }
  if (order.userId && order.userId !== userId) {
    throw new OrderEngineError("forbidden", "order not owned", 403);
  }
  if (order.status !== "pending_payment") {
    redirect(`/portrait-shop/payment-result?orderId=${orderId}`);
  }
  if (paymentMethod === "wallet") {
    await payOrderWithWalletAndMark(orderId, userId);
    redirect(`/portrait-shop/payment-result?orderId=${orderId}`);
  }
  if (!(await isModuleEnabled("payments"))) {
    throw new OrderEngineError("module_disabled", "payments disabled", 403);
  }
  if (amount < ZARINPAL_MIN_AMOUNT_RIAL) {
    throw new OrderEngineError(
      "invalid_price",
      "amount below Zarinpal minimum (10000 Rial per Zarinpal docs)",
      400
    );
  }
  if (amount > ZARINPAL_MAX_AMOUNT_RIAL) {
    throw new OrderEngineError(
      "invalid_price",
      "amount above Zarinpal maximum per official docs",
      400
    );
  }
  const authorityTtl = zarinpalAuthorityTtlMinutes();
  const live = await db
    .select()
    .from(shopPayments)
    .where(
      and(
        eq(shopPayments.orderId, orderId),
        eq(shopPayments.status, "initiated"),
        isNotNull(shopPayments.authority)
      )
    )
    .orderBy(desc(shopPayments.createdAt))
    .limit(1);
  const liveRow = live[0];
  if (liveRow?.authority) {
    const ageMin =
      (Date.now() - liveRow.createdAt.getTime()) / 60_000;
    if (authorityTtl != null && ageMin < authorityTtl) {
      redirect(zarinpalStartPayUrl(liveRow.authority));
    }
    await db
      .update(shopPayments)
      .set({ status: "expired", lastError: "authority_ttl" })
      .where(
        and(
          eq(shopPayments.id, liveRow.id),
          eq(shopPayments.status, "initiated")
        )
      );
  }
  const counted = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(shopPayments)
    .where(eq(shopPayments.orderId, orderId));
  const attemptNo = Number(counted[0]?.c ?? 0) + 1;
  const callbackUrl = `${getSiteUrl()}/api/payments/callback/zarinpal`;
  const init = await zarinpalGateway.initiate({
    orderId,
    amount,
    currency: "IRR",
    description: `Portrait order ${orderId}`,
    callbackUrl,
  });
  if (!init.ok) {
    const err = "error" in init ? init.error : "payment failed";
    throw new OrderEngineError("payment_failed", err, 502);
  }
  await recordPaymentInit({
    orderId,
    gateway: "zarinpal",
    amount,
    authority: init.authority,
    idempotencyKey: `zp-${orderId}-${attemptNo}`,
  });
  redirect(init.redirectUrl);
}
```

## usdToIrrRounded

`lib/money/decimal-rial.ts`

```typescript
export function usdToIrrRounded(usd: string, rateIrrPerUsd: string): bigint {
  const [uw, uf = ""] = usd.trim().split(".");
  const usdFrac = uf.padEnd(4, "0").slice(0, 4);
  const [rw, rf = ""] = rateIrrPerUsd.trim().split(".");
  const rateFrac = rf.padEnd(4, "0").slice(0, 4);
  const usdMicro = BigInt(uw || "0") * BigInt(10000) + BigInt(usdFrac || "0");
  const rateMicro =
    BigInt(rw || "0") * BigInt(10000) + BigInt(rateFrac || "0");
  const product = usdMicro * rateMicro;
  const half = BigInt(50_000_000);
  return (product + half) / BigInt(100_000_000);
}
```

## clientIpFromForwardedList

`lib/http/client-ip.ts`

```typescript
export function clientIpFromForwardedList(forwarded: string, hops: number): string {
  const parts = forwarded
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return "unknown";
  const idx = Math.max(0, parts.length - hops);
  return parts[idx] ?? parts[parts.length - 1] ?? "unknown";
}
```

## clientIpFromRequest

`lib/http/client-ip.ts`

```typescript
export function clientIpFromRequest(request: Request): string {
  if (isTrustProxyEnabled()) {
    return clientIpTrusted(request.headers);
  }
  return "ip_untrusted";
}
```

## renderPortraitHeaderHtml

`lib/portrait-chrome/render-chrome.ts`

```typescript
export function renderPortraitHeaderHtml(navPageId: StyleOnePageId = "about") {
  const raw = renderSiteHeaderHtml(navPageId);
  return stripHeaderNavActiveClasses(absolutizeRelativeUrlsInHtml(raw));
}
```

## absolutizeRelativeUrlsInHtml

`lib/portrait-chrome/absolutize-urls.ts`

```typescript
export function absolutizeRelativeUrlsInHtml(html: string): string {
  let out = html.replace(
    /(\s(?:href|src)=["'])([^"']+)(["'])/gi,
    (_m, pre: string, url: string, suf: string) => {
      const trimmed = url.trim();
      if (!trimmed || SKIP_PREFIX.test(trimmed) || trimmed.startsWith("/")) {
        return `${pre}${url}${suf}`;
      }
      return `${pre}/${trimmed.replace(/^\.\//, "")}${suf}`;
    }
  );
  out = out.replace(
    /(\sdata-background=["'])([^"']+)(["'])/gi,
    (_m, pre: string, url: string, suf: string) => {
      const trimmed = url.trim();
      if (!trimmed || SKIP_PREFIX.test(trimmed) || trimmed.startsWith("/")) {
        return `${pre}${url}${suf}`;
      }
      return `${pre}/${trimmed.replace(/^\.\//, "")}${suf}`;
    }
  );
  return out;
}
```

## reconcilePendingZarinpalPayments

`lib/payments/payment-reconcile-verify.ts`

```typescript
export async function reconcilePendingZarinpalPayments(limit = 50) {
  const db = getDb();
  if (!db) return { ok: false as const, message: "no db", fixed: 0 };
  const minAge = zarinpalReconcileMinAgeMinutes();
  if (minAge == null) {
    return {
      ok: true as const,
      message: "ZARINPAL_RECONCILE_MIN_AGE_MINUTES not set; skipped",
      fixed: 0,
    };
  }
  const cutoff = new Date(Date.now() - minAge * 60_000);
  const rows = await db
    .select()
    .from(shopPayments)
    .where(
      and(
        eq(shopPayments.gateway, "zarinpal"),
        inArray(shopPayments.status, ["initiated", "verify_pending"]),
        lt(shopPayments.createdAt, cutoff)
      )
    )
    .limit(limit);
  let fixed = 0;
  let pending = 0;
  for (const payment of rows) {
    if (!payment.authority) continue;
    const orderRows = await db
      .select()
      .from(shopOrders)
      .where(eq(shopOrders.id, payment.orderId))
      .limit(1);
    const order = orderRows[0];
    if (!order || payment.amount !== order.totalAmount) continue;
    const verify = await zarinpalVerifyDetailed({
      authority: payment.authority,
      amount: payment.amount,
      paymentCreatedAt: payment.createdAt,
    });
    if (verify.ok === false && "retry" in verify && verify.retry) {
      await db
        .update(shopPayments)
        .set({
          status: "verify_pending",
          lastError: verify.error,
        })
        .where(eq(shopPayments.id, payment.id));
      pending += 1;
      continue;
    }
    if (
      verify.ok &&
      verify.code != null &&
      isZarinpalVerifySuccessCode(verify.code)
    ) {
      await db.transaction(async (tx) => {
        const out = await applyVerifySuccess(
          tx,
          payment.id,
          verify.refId,
          verify.code!
        );
        if (out) fixed += 1;
      });
      continue;
    }
    if (verify.ok === false && "failed" in verify && verify.failed && verify.code != null) {
      await db
        .update(shopPayments)
        .set({
          status: "failed",
          lastError: verify.error,
          rawCallback: { reconcile: true, code: verify.code },
        })
        .where(
          and(
            eq(shopPayments.id, payment.id),
            inArray(shopPayments.status, ["initiated", "verify_pending"])
          )
        );
    }
  }
  return {
    ok: true as const,
    message: `reconcile verify: fixed=${fixed} verify_pending=${pending} minAge=${minAge}`,
    fixed,
  };
}
```

## startZarinpalPay

`app/portrait-shop/pay/actions.ts`

```typescript
export async function startZarinpalPay(formData: FormData) {
  if (!(await isModuleEnabled("store"))) {
    throw new OrderEngineError("module_disabled", "store disabled", 404);
  }
  const user = await getPanelUser();
  if (!user) {
    throw new OrderEngineError("login_required", "login required", 401);
  }
  const orderId = String(formData.get("orderId") ?? "").trim();
  if (!UUID_RE.test(orderId)) {
    throw new OrderEngineError("not_found", "order not found", 404);
  }
  const db = getDb();
  if (!db) throw new OrderEngineError("no_database", "no db", 503);
  const rows = await db
    .select()
    .from(shopOrders)
    .where(eq(shopOrders.id, orderId))
    .limit(1);
  const order = rows[0];
  if (!order || order.userId !== user.id) {
    throw new OrderEngineError("not_found", "order not found", 404);
  }
  await payOrRedirect(user.id, order.id, order.totalAmount, "zarinpal");
}
```

## runBotPriceUpdate

`lib/jobs/shop-queue-handlers.ts`

```typescript
export async function runBotPriceUpdate(): Promise<{ ok: boolean; message: string }
```

## runChannelPublish

`lib/jobs/shop-queue-handlers.ts`

```typescript
export async function runChannelPublish(payload: {
  queueId?: string;
}): Promise<{ ok: boolean; message: string }
```

## dailySalesTehranTable

`lib/reports/daily-sales-tehran.ts`

```typescript
export async function dailySalesTehranTable() {
  const db = getDb();
  if (!db) return null;
  const { start, end, day } = tehranDayBounds();
  const rows = await db
    .select({
      total: sql<string>`coalesce(sum(${shopPayments.amount}), 0)`,
    })
    .from(shopPayments)
    .innerJoin(shopOrders, eq(shopOrders.id, shopPayments.orderId))
    .where(
      and(
        eq(shopPayments.status, "verified"),
        isNotNull(shopPayments.verifiedAt),
        gte(shopPayments.verifiedAt, start),
        lt(shopPayments.verifiedAt, end),
        sql`(${shopOrders.metadata}->>'kind') IS DISTINCT FROM 'wallet_topup'`
      )
    );
  const wallet = await db
    .select({
      total: sql<string>`coalesce(sum(${shopPayments.amount}), 0)`,
    })
    .from(shopPayments)
    .innerJoin(shopOrders, eq(shopOrders.id, shopPayments.orderId))
    .where(
      and(
        eq(shopPayments.status, "verified"),
        gte(shopPayments.verifiedAt, start),
        lt(shopPayments.verifiedAt, end),
        eq(sql`${shopOrders.metadata}->>'kind'`, "wallet_topup")
      )
    );
  return {
    dayTehran: day,
    productSalesIrr: rows[0]?.total ?? "0",
    walletTopupIrr: wallet[0]?.total ?? "0",
  };
}
```

