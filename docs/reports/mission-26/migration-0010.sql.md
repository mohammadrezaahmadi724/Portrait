# Migration 0010 — site_settings و site_menu

فایل تولید‌شده: `db/migrations/0010_amazing_malcolm_colcord.sql` (فقط `db:generate`؛ migrate روی DB واقعی ممنوع).

## جداول

- `site_settings` — کلید یکتا `setting_key`، مقدار متنی، `published`
- `site_settings_revisions` — `snapshot_json` + `author_user_id`
- `site_menu_items` — منوی سلسله‌مراتبی، `item_type` (link / megamenu card)، `published` پیش‌فرض false
- `site_menu_revisions` — snapshot منو

## ماژول‌ها

- `site_settings` — `defaultEnabled: false` در `lib/modules/definitions.ts`
- `site_menu` — `defaultEnabled: false`

## seed

ممنوع. پیش‌فرض‌های تماس فقط در `lib/site-settings/defaults.ts`.