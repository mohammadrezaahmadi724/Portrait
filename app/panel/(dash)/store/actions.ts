"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "../../../../db/client";
import {
  shopCategories,
  shopDownloadAssets,
  shopEntitlementDefinitions,
  shopPlans,
  shopProducts,
  shopSchedules,
  usdExchangeRates,
} from "../../../../db/schema";
import { requirePanelAction } from "../../../../lib/panel/require-panel-action";
import { writeShopAdminAudit } from "../../../../lib/store/admin-audit";
import { isModuleEnabled } from "../../../../lib/modules/registry";
import { enqueueJob } from "../../../../lib/queue/internal-queue";
import { SHOP_OPEN_PRICE_CHECK_JOB } from "../../../../lib/jobs/shop-queue-handlers";
import path from "path";
import {
  parseCurrency,
  parseOptionalPositiveInt,
  parsePositiveBigInt,
  parsePositiveRate,
  parseProductType,
  parseSlug,
  parseWeeklyJson,
} from "../../../../lib/store/admin-form";
import { OrderEngineError } from "../../../../lib/store/order-errors";

function dbOrThrow() {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL not configured");
  return db;
}

export async function saveCategory(formData: FormData) {
  if (!(await isModuleEnabled("store"))) throw new Error("module disabled");
  const admin = await requirePanelAction("store_admin");
  const db = dbOrThrow();
  const id = String(formData.get("id") ?? "");
  const values = {
    slug: String(formData.get("slug")),
    title: String(formData.get("title")),
    enabled: formData.get("enabled") === "on",
    sortOrder: Number(formData.get("sortOrder") ?? 0),
  };
  await db.transaction(async (tx) => {
    if (id) {
      const before = await tx.select().from(shopCategories).where(eq(shopCategories.id, id)).limit(1);
      const [after] = await tx.update(shopCategories).set(values).where(eq(shopCategories.id, id)).returning();
      await writeShopAdminAudit(
        {
          actorUserId: admin.id,
          entity: "shop_categories",
          entityId: id,
          action: "update",
          before: before[0],
          after,
        },
        tx
      );
    } else {
      const [after] = await tx.insert(shopCategories).values(values).returning();
      await writeShopAdminAudit(
        {
          actorUserId: admin.id,
          entity: "shop_categories",
          entityId: after.id,
          action: "create",
          after,
        },
        tx
      );
    }
  });
  revalidatePath("/panel/store");
}

export async function saveProduct(formData: FormData) {
  if (!(await isModuleEnabled("store"))) throw new Error("module disabled");
  const admin = await requirePanelAction("store_admin");
  const db = dbOrThrow();
  const id = String(formData.get("id") ?? "");
  const currency = parseCurrency(String(formData.get("currency") ?? "IRR"));
  const values = {
    categoryId: String(formData.get("categoryId")),
    slug: parseSlug(String(formData.get("slug"))),
    title: String(formData.get("title")).trim(),
    productType: parseProductType(String(formData.get("productType"))),
    currency,
    priceAmount: parsePositiveBigInt(String(formData.get("priceAmount") ?? "0"), "priceAmount"),
    priceUsdStored:
      currency === "USD" ? String(formData.get("priceUsdStored") ?? "0") : null,
    digitalCapacity: parseOptionalPositiveInt(
      formData.get("digitalCapacity") ? String(formData.get("digitalCapacity")) : null
    ),
    enabled: formData.get("enabled") === "on",
    requiresSubscriptionProductId:
      String(formData.get("requiresSubscriptionProductId") ?? "").trim() || null,
    freeForSubscriptionProductId:
      String(formData.get("freeForSubscriptionProductId") ?? "").trim() || null,
  };
  if (!values.title) throw new OrderEngineError("invalid", "title required", 400);
  await db.transaction(async (tx) => {
    if (id) {
      const before = await tx.select().from(shopProducts).where(eq(shopProducts.id, id)).limit(1);
      const [after] = await tx
        .update(shopProducts)
        .set({ ...values, updatedAt: new Date() })
        .where(eq(shopProducts.id, id))
        .returning();
      await writeShopAdminAudit(
        {
          actorUserId: admin.id,
          entity: "shop_products",
          entityId: id,
          action: "update",
          before: before[0],
          after,
        },
        tx
      );
    } else {
      const [after] = await tx.insert(shopProducts).values(values).returning();
      await writeShopAdminAudit(
        {
          actorUserId: admin.id,
          entity: "shop_products",
          entityId: after.id,
          action: "create",
          after,
        },
        tx
      );
    }
  });
  revalidatePath("/panel/store");
}

export async function savePlan(formData: FormData) {
  if (!(await isModuleEnabled("store"))) throw new Error("module disabled");
  const admin = await requirePanelAction("store_admin");
  const db = dbOrThrow();
  const delivery = String(formData.get("accountDeliveryType") ?? "prebuilt");
  if (delivery !== "prebuilt" && delivery !== "buyer_email_activation") {
    throw new Error("invalid account delivery type");
  }
  await db.transaction(async (tx) => {
    const [after] = await tx
      .insert(shopPlans)
      .values({
        productId: String(formData.get("productId")),
        name: String(formData.get("name")),
        durationDays: Number(formData.get("durationDays") ?? 30),
        accountDeliveryType: delivery,
        currency: String(formData.get("currency") ?? "IRR"),
        priceAmount: BigInt(String(formData.get("priceAmount") ?? "0")),
        enabled: formData.get("enabled") === "on",
      })
      .returning();
    await writeShopAdminAudit(
      {
        actorUserId: admin.id,
        entity: "shop_plans",
        entityId: after.id,
        action: "create",
        after,
      },
      tx
    );
  });
  revalidatePath("/panel/store");
}

export async function saveEntitlementDef(formData: FormData) {
  if (!(await isModuleEnabled("store"))) throw new Error("module disabled");
  const admin = await requirePanelAction("store_admin");
  const db = dbOrThrow();
  await db.transaction(async (tx) => {
    const [after] = await tx
      .insert(shopEntitlementDefinitions)
      .values({
        productId: String(formData.get("productId")) || null,
        planId: String(formData.get("planId")) || null,
        label: String(formData.get("label")),
        quotaTotal: formData.get("quotaTotal") ? Number(formData.get("quotaTotal")) : null,
        durationDays: formData.get("durationDays")
          ? Number(formData.get("durationDays"))
          : null,
        serviceLevel: String(formData.get("serviceLevel") ?? "") || null,
      })
      .returning();
    await writeShopAdminAudit(
      {
        actorUserId: admin.id,
        entity: "shop_entitlement_definitions",
        entityId: after.id,
        action: "create",
        after,
      },
      tx
    );
  });
  revalidatePath("/panel/store");
}

export async function saveDownloadAsset(formData: FormData) {
  if (!(await isModuleEnabled("store"))) throw new Error("module disabled");
  const admin = await requirePanelAction("store_admin");
  const root = process.env.DOWNLOAD_STORAGE_ROOT?.trim();
  if (!root) throw new Error("DOWNLOAD_STORAGE_ROOT not set");
  const storagePath = String(formData.get("storagePath") ?? "");
  const resolvedRoot = path.resolve(root);
  const full = path.resolve(resolvedRoot, storagePath);
  if (!full.startsWith(resolvedRoot + path.sep)) {
    throw new Error("path outside storage root");
  }
  const db = dbOrThrow();
  await db.transaction(async (tx) => {
    const [after] = await tx
      .insert(shopDownloadAssets)
      .values({
        productId: String(formData.get("productId")),
        storagePath,
        fileName: String(formData.get("fileName")),
      })
      .returning();
    await writeShopAdminAudit(
      {
        actorUserId: admin.id,
        entity: "shop_download_assets",
        entityId: after.id,
        action: "create",
        after,
      },
      tx
    );
  });
  revalidatePath("/panel/store");
}

export async function saveManualFxRate(formData: FormData) {
  if (!(await isModuleEnabled("store"))) throw new Error("module disabled");
  const admin = await requirePanelAction("store_admin");
  const db = dbOrThrow();
  const rate = parsePositiveRate(String(formData.get("rateIrrPerUsd")));
  await db.transaction(async (tx) => {
    const [after] = await tx
      .insert(usdExchangeRates)
      .values({
        rateIrrPerUsd: rate,
        effectiveAt: new Date(String(formData.get("effectiveAt") ?? new Date().toISOString())),
        sourceNote: "manual",
      })
      .returning();
    await writeShopAdminAudit(
      {
        actorUserId: admin.id,
        entity: "usd_exchange_rates",
        entityId: after.id,
        action: "create",
        after,
      },
      tx
    );
  });
  revalidatePath("/panel/store");
}

export async function saveShopSchedule(formData: FormData) {
  if (!(await isModuleEnabled("store"))) throw new Error("module disabled");
  const admin = await requirePanelAction("store_admin");
  const db = dbOrThrow();
  const weeklyJson = parseWeeklyJson(String(formData.get("weeklyJson") ?? "{}"));
  const forcedClosed = formData.get("forcedClosed") === "on";
  await db.transaction(async (tx) => {
    const rows = await tx.select().from(shopSchedules).limit(1);
    let after;
    if (rows[0]) {
      [after] = await tx
        .update(shopSchedules)
        .set({ weeklyJson, forcedClosed, updatedAt: new Date() })
        .where(eq(shopSchedules.id, rows[0].id))
        .returning();
    } else {
      [after] = await tx.insert(shopSchedules).values({ weeklyJson, forcedClosed }).returning();
    }
    await writeShopAdminAudit(
      {
        actorUserId: admin.id,
        entity: "shop_schedules",
        entityId: after.id,
        action: "update",
        after,
      },
      tx
    );
  });
  revalidatePath("/panel/store");
}

export async function togglePlanEnabled(formData: FormData) {
  if (!(await isModuleEnabled("store"))) throw new Error("module disabled");
  const admin = await requirePanelAction("store_admin");
  const db = dbOrThrow();
  const id = String(formData.get("id"));
  const enabled = formData.get("enabled") === "true";
  await db.transaction(async (tx) => {
    const before = await tx.select().from(shopPlans).where(eq(shopPlans.id, id)).limit(1);
    const [after] = await tx
      .update(shopPlans)
      .set({ enabled })
      .where(eq(shopPlans.id, id))
      .returning();
    await writeShopAdminAudit(
      {
        actorUserId: admin.id,
        entity: "shop_plans",
        entityId: id,
        action: "toggle",
        before: before[0],
        after,
      },
      tx
    );
  });
  revalidatePath("/panel/store");
}

export async function queueShopPriceCheckAndOpen() {
  if (!(await isModuleEnabled("store"))) throw new Error("module disabled");
  await requirePanelAction("store_admin");
  await enqueueJob(SHOP_OPEN_PRICE_CHECK_JOB, {});
  revalidatePath("/panel/store");
}