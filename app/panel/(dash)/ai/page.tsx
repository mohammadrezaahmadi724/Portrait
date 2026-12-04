import { desc } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import {
  aiGenerationLogs,
  aiModelSettings,
  aiUsageLimits,
} from "../../../../db/schema";
import { guardPanelPage } from "../../../../lib/panel/page-access";

export default async function AiAdminPage() {
  await guardPanelPage("ai_settings");
  const db = getDb();
  const settings = db
    ? await db.select().from(aiModelSettings).orderBy(desc(aiModelSettings.updatedAt))
    : [];
  const limits = db ? await db.select().from(aiUsageLimits).limit(10) : [];
  const logs = db
    ? await db
        .select()
        .from(aiGenerationLogs)
        .orderBy(desc(aiGenerationLogs.createdAt))
        .limit(20)
    : [];

  return (
    <>
      <h2 style={{ marginTop: 0 }}>تنظیمات AI</h2>
      <p className="panel-muted">
        ارائه‌دهنده Aval AI خاموش است؛ فراخوانی واقعی و کپی کلید انجام نشده.
      </p>
      <div className="panel-card">
        <h3>مدل‌ها</h3>
        {settings.length === 0 && (
          <p className="panel-muted">تنظیمی ثبت نشده.</p>
        )}
        <ul>
          {settings.map((s) => (
            <li key={s.id}>
              {s.providerKey} / {s.modelName} — enabled:{" "}
              {String(s.enabled)}
            </li>
          ))}
        </ul>
      </div>
      <div className="panel-card">
        <h3>محدودیت مصرف</h3>
        {limits.length === 0 && (
          <p className="panel-muted">محدودیتی تعریف نشده.</p>
        )}
        <ul>
          {limits.map((l) => (
            <li key={l.id}>
              {l.scope}: روزانه {l.dailyTokenLimit ?? "—"} / ماهانه{" "}
              {l.monthlyTokenLimit ?? "—"}
            </li>
          ))}
        </ul>
      </div>
      <div className="panel-card">
        <h3>ثبت تولید</h3>
        {logs.length === 0 && (
          <p className="panel-muted">لاگی نیست.</p>
        )}
        <ul>
          {logs.map((g) => (
            <li key={g.id}>
              {g.purpose} — {g.status} — {g.createdAt.toISOString()}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}