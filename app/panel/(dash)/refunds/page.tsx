import { desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db/client";
import { internalQueueJobs } from "../../../../db/schema";
import { guardPanelPage } from "../../../../lib/panel/page-access";
import { completeRefundQueueItemAction } from "./actions";

export default async function ManualRefundsPage() {
  await guardPanelPage("payments");
  const db = getDb();
  const rows = db
    ? await db
        .select()
        .from(internalQueueJobs)
        .where(eq(internalQueueJobs.jobType, "manual_refund_queue"))
        .orderBy(desc(internalQueueJobs.createdAt))
        .limit(50)
    : [];

  return (
    <>
      <h2 style={{ marginTop: 0 }}>صف بازپرداخت دستی</h2>
      <p className="panel-muted">بدون تماس خودکار با درگاه؛ فقط پیگیری و audit.</p>
      {!rows.length && <p className="panel-muted">داده‌ای نیست.</p>}
      <ul className="panel-card">
        {rows.map((j) => {
          const p = j.payload as { paymentId?: string; orderId?: string; reason?: string };
          return (
            <li key={j.id} style={{ marginBottom: "1rem" }}>
              <RefundQueueItem
                status={j.status}
                paymentId={p.paymentId ?? "—"}
                orderId={p.orderId ?? "—"}
                reason={p.reason ?? ""}
                jobId={j.id}
              />
            </li>
          );
        })}
      </ul>
    </>
  );
}

function RefundQueueItem(props: {
  status: string;
  paymentId: string;
  orderId: string;
  reason: string;
  jobId: string;
}) {
  if (props.status === "done") {
    return (
      <span>
        انجام شد — پرداخت {props.paymentId} / سفارش {props.orderId}
      </span>
    );
  }
  return (
    <form action={completeRefundQueueItemAction}>
      <input type="hidden" name="jobId" value={props.jobId} />
      <div>
        وضعیت: {props.status} — پرداخت {props.paymentId} — سفارش {props.orderId}
      </div>
      <div className="panel-muted">{props.reason}</div>
      <label className="panel-muted">شماره پیگیری</label>
      <input className="panel-input" name="trackingRef" required maxLength={120} />
      <button className="panel-btn" type="submit" style={{ marginTop: "0.5rem" }}>
        علامت انجام شد
      </button>
    </form>
  );
}