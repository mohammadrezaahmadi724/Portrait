# Cron patterns (examples — do not hardcode cPanel paths in app code)

1. **Queue worker** (every 5 minutes):

```http
POST /panel/api/queue/process
Authorization: Bearer <CRON_SECRET>
X-Worker-Id: cron-queue
```

2. **Daily report enqueue** (once per day, UTC or local as you choose):

Enqueue via panel or call `scheduleDailyReportJob` from a small ops script; then run the queue worker.

Use your host scheduler (cPanel Cron, systemd timer, etc.) to `curl` the queue endpoint. URL is environment-specific.