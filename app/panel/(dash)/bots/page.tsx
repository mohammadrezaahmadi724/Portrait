import { guardPanelPage } from "../../../../lib/panel/page-access";
import { getDb } from "../../../../db/client";
import { channelPublishQueue, messengerBots } from "../../../../db/schema";
import { approveChannelPublish } from "./actions";

export default async function BotsAdminPage() {
  await guardPanelPage("messenger_bots");
  const db = getDb();
  const bots = db ? await db.select().from(messengerBots) : [];
  const queue =
    db &&
    (await db.select().from(channelPublishQueue).limit(20));

  return (
    <>
      <h2 style={{ marginTop: 0 }}>ربات و کانال</h2>
      <p className="panel-muted">ارسال واقعی فقط با مستند رسمی و send:true.</p>
      {!bots.length && <p className="panel-muted">ربات ثبت نشده است.</p>}
      <h3>صف انتشار کانال</h3>
      {!queue?.length && <p className="panel-muted">صف خالی است.</p>}
      {queue?.map((q) =>
        q.status === "pending_admin" ? (
          <form key={q.id} action={approveChannelPublish} className="panel-card">
            <input type="hidden" name="id" value={q.id} />
            {q.platform} — {q.channelId}
            <button className="panel-btn" type="submit">
              تأیید مدیر (send:false)
            </button>
          </form>
        ) : null
      )}
    </>
  );
}