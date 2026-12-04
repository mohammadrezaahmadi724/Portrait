# functions.md

## handleZarinpalCallback

Source: `lib/payments/service.ts`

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

Source: `lib/payments/service.ts`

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

## recordPaymentInit

Source: `lib/payments/service.ts`

```typescript
export async function recordPaymentInit(input: {
  orderId: string;
  gateway: string;
  amount: bigint;
  authority?: string;
  idempotencyKey?: string;
}) {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
  const orderRows = await db
    .select()
    .from(shopOrders)
    .where(eq(shopOrders.id, input.orderId))
    .limit(1);
  const order = orderRows[0];
  if (!order) throw new Error("order not found");
  if (input.amount !== order.totalAmount) {
    throw new Error("payment amount mismatch");
  }
  if (input.idempotencyKey) {
    const dup = await db
      .select()
      .from(shopPayments)
      .where(eq(shopPayments.idempotencyKey, input.idempotencyKey))
      .limit(1);
    if (dup[0]) return dup[0];
  }
  const [row] = await db
    .insert(shopPayments)
    .values({
      orderId: input.orderId,
      gateway: input.gateway,
      amount: input.amount,
      authority: input.authority,
      idempotencyKey: input.idempotencyKey,
      status: "initiated",
    })
    .returning();
  return row;
}
```

## runPostOrderPaid

Source: `lib/jobs/fulfill-order.ts`

```typescript
export async function runPostOrderPaid(orderId: string) {
  const db = getDb();
  if (!db) return { ok: false, message: "no db" };
  const orders = await db
    .select()
    .from(shopOrders)
    .where(eq(shopOrders.id, orderId))
    .limit(1);
  const order = orders[0];
  if (!order?.userId) return { ok: false, message: "no user" };
  if (order.status === "cancelled") {
    return { ok: true, message: "skipped cancelled" };
  }
  if (order.status !== "paid" && order.status !== "fulfillment") {
    return { ok: true, message: "skipped status" };
  }

  const meta = order.metadata as { kind?: string };
  if (meta.kind === "wallet_topup") {
    try {
      await applyWalletDelta({
        userId: order.userId,
        amountRial: order.totalAmount,
        kind: "gateway_topup",
        referenceId: order.id,
        note: "شارژ کیف پول",
      });
    } catch (e) {
      if (e instanceof OrderEngineError && e.code === "module_disabled") {
        return { ok: false, message: "wallet_module_disabled" };
      }
      return {
        ok: false,
        message: e instanceof Error ? e.message : "wallet topup failed",
      };
    }
    await db
      .update(shopOrders)
      .set({ status: "completed", updatedAt: new Date() })
      .where(
        and(
          eq(shopOrders.id, orderId),
          or(eq(shopOrders.status, "fulfillment"), eq(shopOrders.status, "paid"))
        )
      );
    return { ok: true, message: "wallet topped up" };
  }

  await db
    .update(shopOrders)
    .set({ status: "fulfillment", updatedAt: new Date() })
    .where(and(eq(shopOrders.id, orderId), eq(shopOrders.status, "paid")));

  const items = await db
    .select()
    .from(shopOrderItems)
    .where(eq(shopOrderItems.orderId, orderId));

  let pendingManual = false;
  for (const item of items) {
    const cfg = item.configJson as {
      productType?: string;
      renewSubscriptionId?: string;
      upgradeSubscriptionId?: string;
      targetPlanId?: string;
      domain?: string;
    };

    try {
      await createFulfillmentForOrderItem(item.id);
    } catch (e) {
      if (!isPgUniqueViolation(e)) throw e;
    }

    if (cfg.renewSubscriptionId) {
      await db.transaction(async (tx) => {
        try {
          await tx.insert(shopSubscriptionRenewals).values({
            orderItemId: item.id,
            subscriptionId: cfg.renewSubscriptionId!,
          });
        } catch (e) {
          if (!isPgUniqueViolation(e)) throw e;
          return;
        }
        await renewSubscriptionInTx(tx, cfg.renewSubscriptionId!);
      });
    } else if (cfg.upgradeSubscriptionId && cfg.targetPlanId) {
      await upgradeSubscriptionPlanAfterPayment({
        subscriptionId: cfg.upgradeSubscriptionId,
        targetPlanId: cfg.targetPlanId,
        paidOrderId: orderId,
        userId: order.userId,
      });
    } else if (cfg.productType === "subscription" && item.productId) {
      await createSubscriptionForOrderItem({
        userId: order.userId,
        productId: item.productId,
        planId: item.planId ?? undefined,
        sourceOrderItemId: item.id,
      });
    }

    await grantEntitlementsForOrderItem(order.userId, item);

    if (
      cfg.productType === "template" &&
      (await isModuleEnabled("template_activation_token"))
    ) {
      const domain = String(cfg.domain ?? "").trim();
      if (domain) {
        await insertTemplateToken(item, domain);
      }
    }

    const pType = cfg.productType ?? "";
    if (manualProductTypes.includes(pType)) {
      pendingManual = true;
    }
  }

  if (!pendingManual) {
    const open = await db
      .select()
      .from(shopFulfillments)
      .innerJoin(shopOrderItems, eq(shopOrderItems.id, shopFulfillments.orderItemId))
      .where(
        and(eq(shopOrderItems.orderId, orderId), eq(shopFulfillments.status, "pending"))
      )
      .limit(1);
    if (!open[0]) {
      await db
        .update(shopOrders)
        .set({ status: "completed", updatedAt: new Date() })
        .where(
          and(eq(shopOrders.id, orderId), eq(shopOrders.status, "fulfillment"))
        );
    }
  }

  return { ok: true, message: "fulfillment done" };
}
```

## createOrderIdempotent

Source: `lib/store/order-engine.ts`

```typescript
export async function createOrderIdempotent(input: {
  userId?: string;
  source: OrderSource;
  lines?: CreateOrderLineInput[];
  walletTopupRial?: bigint;
  idempotencyKey?: string;
  partnerId?: string;
  partnerExternalId?: string;
}) {
  if (!(await isModuleEnabled("store"))) {
    throw new OrderEngineError("module_disabled", "store module disabled", 403);
  }
  const db = getDb();
  if (!db) {
    throw new OrderEngineError("no_database", "DATABASE_URL not configured", 503);
  }

  const partnerKey = resolveOrderPartnerKey(input.partnerId);

  const existingIdem = await findIdempotentOrder({
    source: input.source,
    partnerKey,
    idempotencyKey: input.idempotencyKey,
  });
  if (existingIdem) {
    if (input.userId && existingIdem.userId && existingIdem.userId !== input.userId) {
      throw new OrderEngineError("forbidden", "idempotency key belongs to another user", 409);
    }
    return { order: existingIdem, created: false };
  }

  if (input.partnerId && input.partnerExternalId) {
    const dup = await db
      .select()
      .from(shopOrders)
      .where(
        and(
          eq(shopOrders.partnerId, input.partnerId),
          eq(shopOrders.partnerExternalId, input.partnerExternalId)
        )
      )
      .limit(1);
    if (dup[0]) {
      if (input.userId && dup[0].userId && dup[0].userId !== input.userId) {
        throw new OrderEngineError("forbidden", "partner order belongs to another user", 409);
      }
      return { order: dup[0], created: false };
    }
  }

  if (input.walletTopupRial != null) {
    throw new OrderEngineError("invalid", "use wallet topup order path", 400);
  }

  const lines = input.lines ?? [];
  if (lines.length === 0) {
    throw new OrderEngineError("invalid", "no lines", 400);
  }

  for (const line of lines) {
    await assertUserMayPurchaseProduct(input.userId, line.productId, line.config);
  }

  try {
    return await db.transaction(async (tx) => {
      await assertShopAcceptsOrdersInTx(tx);

      const resolved = [];
      for (const line of lines) {
        resolved.push(await resolveOrderLine(tx, line));
      }
      let total = BigInt(0);
      let pricingUsdTotal = 0;
      let fxRate: string | null = null;
      for (const r of resolved) {
        total += r.lineTotalIrr;
        if (r.config.pricingUsdAmount != null) {
          pricingUsdTotal += Number(r.config.pricingUsdAmount) * r.quantity;
        }
        if (r.config.pricingFxRateIrrPerUsd != null && !fxRate) {
          fxRate = String(r.config.pricingFxRateIrrPerUsd);
        }
      }

      if (total <= BigInt(0)) {
        throw new OrderEngineError("invalid_price", "order total must be positive", 400);
      }

      for (const r of resolved) {
        const cap = await tx
          .update(shopProducts)
          .set({
            digitalSold: sql`${shopProducts.digitalSold} + ${r.quantity}`,
          })
          .where(
            and(
              eq(shopProducts.id, r.productId),
              sql`(${shopProducts.digitalCapacity} IS NULL OR ${shopProducts.digitalSold} + ${r.quantity} <= ${shopProducts.digitalCapacity})`
            )
          )
          .returning({ id: shopProducts.id });
        if (cap.length === 0) {
          throw new OrderEngineError("capacity_exhausted", "capacity exhausted", 409);
        }
      }

      const [order] = await tx
        .insert(shopOrders)
        .values({
          userId: input.userId,
          source: input.source,
          status: "pending_payment",
          currency: "IRR",
          totalAmount: total,
          idempotencyKey: input.idempotencyKey,
          partnerKey,
          partnerId: input.partnerId,
          partnerExternalId: input.partnerExternalId,
          pricingUsdTotal: pricingUsdTotal > 0 ? String(pricingUsdTotal) : null,
          pricingFxRateIrrPerUsd: fxRate,
        })
        .returning();

      for (const r of resolved) {
        await tx.insert(shopOrderItems).values({
          orderId: order.id,
          productId: r.productId,
          planId: r.planId,
          quantity: r.quantity,
          unitPrice: r.unitPriceIrr,
          lineTotal: r.lineTotalIrr,
          configJson: r.config,
        });
      }

      return { order, created: true };
    });
  } catch (e) {
    if (isPgUniqueViolation(e)) {
      return fetchOrderAfterUniqueViolation({
        source: input.source,
        partnerKey,
        idempotencyKey: input.idempotencyKey,
      });
    }
    throw e;
  }
}
```

## checkoutFromWebsite

Source: `lib/checkout/website-checkout.ts`

```typescript
export async function checkoutFromWebsite(input: {
  productId?: string;
  planId?: string;
  paymentMethod: "zarinpal" | "wallet";
  domain?: string;
  topupRial?: bigint;
  checkoutNonce?: string;
  renewSubscriptionId?: string;
  upgradeSubscriptionId?: string;
  targetPlanId?: string;
  accountDeliveryType?: string;
}) {
  const user = await getPanelUser();
  if (!user) {
    redirect("/panel/login?next=/portrait-shop");
  }

  if (input.topupRial && input.topupRial > BigInt(0)) {
    if (!(await isModuleEnabled("wallet"))) {
      throw new OrderEngineError("module_disabled", "wallet disabled", 403);
    }
    assertTopupAmount(input.topupRial);
    const nonce = requireNonce(input.checkoutNonce);
    const order = await createWalletTopupOrderIdempotent({
      userId: user.id,
      amountRial: input.topupRial,
      idempotencyKey: `wallet-topup-${user.id}-${nonce}`,
    });
    return payOrRedirect(user.id, order.order.id, order.order.totalAmount, input.paymentMethod);
  }

  if (!input.productId) {
    throw new OrderEngineError("invalid", "product required", 400);
  }

  const nonce = requireNonce(input.checkoutNonce);
  const config: Record<string, unknown> = {};
  if (input.domain?.trim()) {
    config.domain = input.domain.trim();
  }
  if (input.renewSubscriptionId) {
    config.renewSubscriptionId = input.renewSubscriptionId;
  }
  if (input.upgradeSubscriptionId && input.targetPlanId) {
    config.upgradeSubscriptionId = input.upgradeSubscriptionId;
    config.targetPlanId = input.targetPlanId;
  }
  if (input.accountDeliveryType) {
    config.accountDeliveryType = input.accountDeliveryType;
  }

  if (input.upgradeSubscriptionId && input.targetPlanId && !input.planId) {
    const db = getDb();
    if (!db) throw new OrderEngineError("no_database", "no db", 503);
    const line = await db.transaction(async (tx) =>
      resolveOrderLine(tx, {
        productId: input.productId!,
        planId: input.targetPlanId,
        quantity: 1,
        config,
      })
    );
    const order = await createOrderIdempotent({
      userId: user.id,
      source: "website",
      lines: [
        {
          productId: input.productId,
          planId: input.targetPlanId,
          quantity: 1,
          config,
        },
      ],
      idempotencyKey: `checkout-${user.id}-${nonce}`,
    });
    if (order.created && line.lineTotalIrr !== order.order.totalAmount) {
      throw new OrderEngineError("pricing_changed", "pricing mismatch", 409);
    }
    return payOrRedirect(user.id, order.order.id, order.order.totalAmount, input.paymentMethod);
  }

  const order = await createOrderIdempotent({
    userId: user.id,
    source: "website",
    lines: [
      {
        productId: input.productId,
        planId: input.planId,
        quantity: 1,
        config,
      },
    ],
    idempotencyKey: `checkout-${user.id}-${nonce}`,
  });

  return payOrRedirect(user.id, order.order.id, order.order.totalAmount, input.paymentMethod);
}
```

## payOrRedirect

Source: `lib/checkout/website-checkout.ts`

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
  if (live[0]?.authority) {
    redirect(zarinpalStartPayUrl(live[0].authority));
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

## processTelegramUpdateJob

Source: `lib/telegram/process-update.ts`

```typescript
export async function processTelegramUpdateJob(payload: { update?: unknown }) {
  const update = payload.update as TelegramUpdate | undefined;
  if (!update) return;

  if (update.message?.text === "/start") {
    await telegramApiCall("sendMessage", {
      chat_id: update.message.chat.id,
      text: "برای اتصال حساب، از پنل کاربری لینک «اتصال تلگرام» را بگیرید و با /start <کد> بزنید. برای خرید /shop",
    });
    return;
  }

  if (update.message?.text?.startsWith("/start ")) {
    const code = update.message.text.slice("/start ".length).trim();
    const fromId = String(update.message.from?.id ?? "");
    if (code && fromId) {
      const userId = await consumeTelegramLinkCode(code, fromId);
      await telegramApiCall("sendMessage", {
        chat_id: update.message.chat.id,
        text: userId
          ? "حساب متصل شد. برای سفارش /shop را بزنید."
          : "کد نامعتبر یا منقضی شده است.",
      });
    }
    return;
  }

  if (update.message?.text === "/shop") {
    await sendProductKeyboard(update.message.chat.id);
    return;
  }

  if (update.callback_query?.data?.startsWith("order:")) {
    const productId = update.callback_query.data.slice("order:".length);
    const externalId = String(update.callback_query.from.id);
    const chatId = update.callback_query.message?.chat.id;
    await telegramApiCall("answerCallbackQuery", {
      callback_query_id: update.callback_query.id,
    });
    const userId = await resolveBotLinkedUserId("telegram", externalId);
    if (!userId) {
      if (chatId != null) {
        await telegramApiCall("sendMessage", {
          chat_id: chatId,
          text: "ابتدا حساب را در سایت وصل کنید.",
        });
      }
      return;
    }
    const allowed = await checkIpRateLimit(`tg-order:${userId}:${productId}`, 3);
    if (!allowed) {
      if (chatId != null) {
        await telegramApiCall("sendMessage", {
          chat_id: chatId,
          text: "تعداد درخواست زیاد است؛ کمی بعد دوباره تلاش کنید.",
        });
      }
      return;
    }
    try {
      const result = await createOrderIdempotent({
        source: "telegram_bot",
        userId,
        lines: [{ productId, quantity: 1 }],
        idempotencyKey: `tg-${userId}-${productId}-${update.update_id}`,
      });
      const payUrl = `${getSiteUrl()}/portrait-shop/pay?orderId=${result.order.id}`;
      if (chatId != null) {
        await telegramApiCall("sendMessage", {
          chat_id: chatId,
          text: `سفارش ثبت شد. پرداخت:\n${payUrl}`,
        });
      }
    } catch {
      if (chatId != null) {
        await telegramApiCall("sendMessage", {
          chat_id: chatId,
          text: "ثبت سفارش ممکن نشد.",
        });
      }
    }
  }
}
```

## consumeTelegramLinkCode

Source: `lib/telegram/link-code.ts`

```typescript
export async function consumeTelegramLinkCode(
  code: string,
  telegramUserId: string
): Promise<string | null> {
  const db = getDb();
  if (!db) return null;
  const codeHash = createHash("sha256").update(code).digest("hex");
  const rows = await db.execute(sql`
    UPDATE telegram_link_codes
    SET used_at = now()
  WHERE code_hash = ${codeHash}
    AND used_at IS NULL
    AND expires_at > now()
    RETURNING user_id
  `);
  const userId = (rows as unknown as { user_id: string }[])[0]?.user_id;
  if (!userId) return null;
  const { linkMessengerUser } = await import("../bots/resolve-user");
  await linkMessengerUser("telegram", telegramUserId, userId);
  return userId;
}
```

## writeShopAdminAudit

Source: `lib/store/admin-audit.ts`

```typescript
export async function writeShopAdminAudit(input: {
  actorUserId: string;
  entity: string;
  entityId: string;
  action: string;
  before?: unknown;
  after?: unknown;
}) {
  const db = getDb();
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

## ensureRecurringJobs

Source: `lib/jobs/ensure-recurring.ts`

```typescript
export async function ensureRecurringJobs() {
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;
  await enqueueJob(CANCEL_STALE_ORDERS_JOB, {}, new Date(), windowKey("cancel_stale", hour));
  await enqueueJob(PAYMENT_RECONCILE_JOB, {}, new Date(), windowKey("payment_reconcile", hour));
  await enqueueJob(RATE_LIMIT_CLEANUP_JOB, {}, new Date(), windowKey("rate_limit_cleanup", day));
  await enqueueJob(
    TELEGRAM_UPDATES_CLEANUP,
    {},
    new Date(),
    windowKey("telegram_cleanup", day)
  );
}
```

## absolutizeRelativeUrlsInHtml

Source: `lib/portrait-chrome/absolutize-urls.ts`

```typescript
export function absolutizeRelativeUrlsInHtml(html: string): string {
  return html.replace(
    /(\s(?:href|src)=["'])([^"']+)(["'])/gi,
    (_m, pre: string, url: string, suf: string) => {
      const trimmed = url.trim();
      if (!trimmed || SKIP_PREFIX.test(trimmed) || trimmed.startsWith("/")) {
        return `${pre}${url}${suf}`;
      }
      return `${pre}/${trimmed.replace(/^\.\//, "")}${suf}`;
    }
  );
}
```

