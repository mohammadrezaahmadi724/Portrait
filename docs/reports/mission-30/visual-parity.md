# visual-parity.md — مأموریت ۳۰

آستانه پیشنهادی: بالای صفحه &lt;۲٪، تمام‌صفحه &lt;۵٪.

منبع: `docs/reports/mission-30/baseline/` (legacy سرور 4173 یا dev برای contact/chatbot) در برابر `baseline-next/` (Next dev).

| صفحه | 1280 top% | 1280 full% | 390 top% | 390 full% | وضعیت |
|------|-----------|------------|----------|-----------|--------|
| index | 42.7 | 57.3 | 40.5 | 62.4 | **FAIL** (تفاوت chrome/اسکرین‌شات legacy کامل در برابر Next) |
| about | 11.2 | 45.5 | 8.1 | 37.5 | **FAIL** |
| team | 8.6 | 18.7 | 7.1 | 24.5 | **FAIL** |
| service | 7.9 | 16.5 | 72.0 | 36.4 | **FAIL** |
| contact | — | — | ~0 | ~0 | **DONE** (390) |

جزئیات کامل: `baseline-next/diff-report.json`.

Legacy baseline: `baseline/capture-log.json` (۳۰ PNG).