import { asc } from "drizzle-orm";
import { guardPanelPage } from "../../../../lib/panel/page-access";
import { requireAdminUser } from "../../../../lib/panel/require-admin";
import { getDb } from "../../../../db/client";
import {
  shopCategories,
  shopProducts,
  shopSchedules,
  usdExchangeRates,
} from "../../../../db/schema";
import {
  queueShopPriceCheckAndOpen,
  saveCategory,
  saveDownloadAsset,
  saveEntitlementDef,
  saveManualFxRate,
  savePlan,
  saveProduct,
  saveShopSchedule,
} from "./actions";

export default async function StoreAdminPage() {
  await guardPanelPage("store");
  await requireAdminUser();
  const db = getDb();
  const categories = db ? await db.select().from(shopCategories).orderBy(asc(shopCategories.sortOrder)) : [];
  const products = db ? await db.select().from(shopProducts).limit(100) : [];
  const schedule = db ? await db.select().from(shopSchedules).limit(1) : [];
  const rates = db
    ? await db.select().from(usdExchangeRates).orderBy(asc(usdExchangeRates.effectiveAt)).limit(5)
    : [];

  return (
    <>
      <h2 style={{ marginTop: 0 }}>مدیریت فروشگاه</h2>
      <p className="panel-muted">فقط مدیر — ماژول store.</p>

      <section className="panel-card">
        <h3>دسته</h3>
        <form action={saveCategory}>
          <input name="slug" placeholder="slug" required />
          <input name="title" placeholder="عنوان" required />
          <input name="sortOrder" type="number" defaultValue={0} />
          <label>
            <input type="checkbox" name="enabled" defaultChecked /> فعال
          </label>
          <button className="panel-btn" type="submit">
            ذخیره دسته جدید
          </button>
        </form>
        {!categories.length && <p className="panel-muted">دسته‌ای نیست.</p>}
        <ul>
          {categories.map((c) => (
            <li key={c.id}>
              {c.title} ({c.slug}) — {c.enabled ? "روشن" : "خاموش"}
            </li>
          ))}
        </ul>
      </section>

      <section className="panel-card">
        <h3>محصول</h3>
        <form action={saveProduct}>
          <select name="categoryId" required>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <input name="slug" placeholder="slug" required />
          <input name="title" placeholder="عنوان" required />
          <select name="productType" defaultValue="downloadable">
            <option value="downloadable">downloadable</option>
            <option value="subscription">subscription</option>
            <option value="template">template</option>
            <option value="sim_card">sim_card</option>
          </select>
          <select name="currency" defaultValue="IRR">
            <option value="IRR">IRR</option>
            <option value="USD">USD</option>
          </select>
          <input name="priceAmount" placeholder="priceAmount (IRR minor)" />
          <input name="priceUsdStored" placeholder="priceUsdStored (USD)" />
          <input name="digitalCapacity" type="number" placeholder="ظرفیت" />
          <label>
            <input type="checkbox" name="enabled" defaultChecked /> فعال
          </label>
          <button className="panel-btn" type="submit">
            ذخیره محصول جدید
          </button>
        </form>
        {!products.length && <p className="panel-muted">محصولی نیست.</p>}
      </section>

      <section className="panel-card">
        <h3>پلن</h3>
        <form action={savePlan}>
          <select name="productId" required>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <input name="name" placeholder="نام پلن" required />
          <input name="durationDays" type="number" defaultValue={30} />
          <select name="accountDeliveryType" defaultValue="prebuilt">
            <option value="prebuilt">prebuilt</option>
            <option value="buyer_email_activation">buyer_email_activation</option>
          </select>
          <select name="currency" defaultValue="IRR">
            <option value="IRR">IRR</option>
            <option value="USD">USD</option>
          </select>
          <input name="priceAmount" placeholder="priceAmount" required />
          <label>
            <input type="checkbox" name="enabled" defaultChecked /> فعال
          </label>
          <button className="panel-btn" type="submit">
            افزودن پلن
          </button>
        </form>
      </section>

      <section className="panel-card">
        <h3>Entitlement</h3>
        <form action={saveEntitlementDef}>
          <input name="label" placeholder="برچسب" required />
          <select name="productId">
            <option value="">— محصول —</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <input name="quotaTotal" type="number" placeholder="سهمیه" />
          <input name="durationDays" type="number" placeholder="مدت روز" />
          <input name="serviceLevel" placeholder="سطح سرویس" />
          <button className="panel-btn" type="submit">
            تعریف entitlement
          </button>
        </form>
      </section>

      <section className="panel-card">
        <h3>فایل دانلود</h3>
        <form action={saveDownloadAsset}>
          <select name="productId" required>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <input name="storagePath" placeholder="مسیر نسبی زیر DOWNLOAD_STORAGE_ROOT" required />
          <input name="fileName" placeholder="نام فایل" required />
          <button className="panel-btn" type="submit">
            ثبت فایل
          </button>
        </form>
      </section>

      <section className="panel-card">
        <h3>نرخ دلار (دستی)</h3>
        <p className="panel-muted">منبع خودکار: نیازمند بررسی (adapter خاموش).</p>
        <form action={saveManualFxRate}>
          <input name="rateIrrPerUsd" placeholder="ریال به ازای هر USD" required />
          <button className="panel-btn" type="submit">
            ثبت نرخ
          </button>
        </form>
        <ul>
          {rates.map((r) => (
            <li key={r.id}>
              {r.rateIrrPerUsd} — {r.effectiveAt.toISOString()}
            </li>
          ))}
        </ul>
      </section>

      <section className="panel-card">
        <h3>برنامه هفتگی (Asia/Tehran)</h3>
        <form action={saveShopSchedule}>
          <textarea
            name="weeklyJson"
            rows={4}
            defaultValue={JSON.stringify(schedule[0]?.weeklyJson ?? {}, null, 2)}
          />
          <label>
            <input
              type="checkbox"
              name="forcedClosed"
              defaultChecked={schedule[0]?.forcedClosed ?? true}
            />
            forcedClosed
          </label>
          <button className="panel-btn" type="submit">
            ذخیره برنامه
          </button>
        </form>
        <form action={queueShopPriceCheckAndOpen}>
          <button className="panel-btn" type="submit">
            بررسی قیمت و سپس باز کردن
          </button>
        </form>
      </section>
    </>
  );
}