const base = process.env.PORTRAIT_CRON_BASE ?? process.env.SMOKE_BASE ?? "http://localhost:3000";
const secret = process.env.CRON_SECRET;
if (!secret) {
  console.error("CRON_SECRET required");
  process.exit(1);
}
const res = await fetch(`${base}/panel/api/queue/process`, {
  method: "POST",
  headers: { Authorization: `Bearer ${secret}` },
});
console.log("queue/process", res.status);
process.exit(res.ok ? 0 : 1);