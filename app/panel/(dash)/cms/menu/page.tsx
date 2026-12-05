import { guardPanelPage } from "../../../../../lib/panel/page-access";
import { deleteMenuItemAction, listMenuItemsForPanel, saveMenuItemAction } from "./actions";

export default async function SiteMenuEditorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  await guardPanelPage("site_menu");
  const { error, saved } = await searchParams;
  const items = await listMenuItemsForPanel();

  return (
    <>
      <h2 style={{ marginTop: 0 }}>منوی هدر</h2>
      {error === "validation" && <p className="panel-warn">عنوان یا لینک نامعتبر است.</p>}
      {error === "db" && <p className="panel-warn">پایگاه داده در دسترس نیست.</p>}
      {saved === "1" && <p className="panel-muted">ذخیره شد.</p>}
      <form action={saveMenuItemAction} className="panel-card" style={{ maxWidth: 560 }}>
        <h3>آیتم جدید</h3>
        <input className="panel-input" name="title" placeholder="عنوان" required />
        <input className="panel-input" name="href" placeholder="/about.html" required />
        <input className="panel-input" name="sortOrder" type="number" defaultValue={0} />
        <label className="panel-muted">
          <input type="checkbox" name="published" /> منتشر شده
        </label>
        <button className="panel-btn" type="submit" style={{ marginTop: "1rem" }}>
          افزودن
        </button>
      </form>
      {items.length === 0 ? (
        <p className="panel-muted">داده‌ای نیست</p>
      ) : (
        items.map((item) => (
          <form key={item.id} action={saveMenuItemAction} className="panel-card">
            <input type="hidden" name="id" value={item.id} />
            <p className="panel-muted">id: {item.id}</p>
            <input className="panel-input" name="title" defaultValue={item.title} required />
            <input className="panel-input" name="href" defaultValue={item.href} required />
            <input className="panel-input" name="sortOrder" type="number" defaultValue={item.sortOrder} />
            <label className="panel-muted">
              <input type="checkbox" name="published" defaultChecked={item.published} /> منتشر شده
            </label>
            <button className="panel-btn" type="submit" style={{ marginTop: "0.75rem" }}>
              ذخیره
            </button>
          </form>
        ))
      )}
      {items.map((item) => (
        <form key={`del-${item.id}`} action={deleteMenuItemAction} className="panel-card">
          <input type="hidden" name="id" value={item.id} />
          <p className="panel-muted">حذف: {item.title}</p>
          <button className="panel-btn" type="submit">
            حذف
          </button>
        </form>
      ))}
    </>
  );
}