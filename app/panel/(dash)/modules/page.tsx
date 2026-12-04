import { guardPanelPage } from "../../../../lib/panel/page-access";
import { listModules } from "../../../../lib/modules/registry";
import { toggleModule } from "./actions";

export default async function ModulesPage() {
  await guardPanelPage("auth_temp");
  const modules = await listModules();

  return (
    <>
      <h2 style={{ marginTop: 0 }}>ماژول‌ها</h2>
      <p className="panel-muted">
        خاموش = از منو/مسیر/صف حذف منطقی؛ جدول می‌ماند. ماژول‌های فروشگاه،
        پرداخت، کیف پول، تیکت، API شریک، توکن قالب، SpotPlayer، ربات، سیاست
        قیمت — جای خالی و پیش‌فرض خاموش. auth_temp از UI خاموش نمی‌شود.
      </p>
      <div className="panel-card">
        <table className="panel-table">
          <thead>
            <tr>
              <th>کلید</th>
              <th>عنوان</th>
              <th>روشن</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {modules.map((m) => (
              <tr key={m.key}>
                <td>{m.key}</td>
                <td>{m.label}</td>
                <td>{String(m.enabled)}</td>
                <td>
                  {m.key === "auth_temp" ? (
                    <span className="panel-muted">قفل روشن</span>
                  ) : (
                    <form action={toggleModule}>
                      <input type="hidden" name="key" value={m.key} />
                      <input
                        type="hidden"
                        name="enabled"
                        value={String(!m.enabled)}
                      />
                      <button className="panel-btn" type="submit">
                        {m.enabled ? "خاموش" : "روشن"}
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}