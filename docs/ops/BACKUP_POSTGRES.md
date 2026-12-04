# Postgres backup (definition only — not run on host in this mission)

```bash
pg_dump "$DATABASE_URL" -Fc -f "portrait-backup-$(date -u +%Y%m%dT%H%M%SZ).dump"
```

Store dumps outside the application tree. Restore:

```bash
pg_restore -d "$DATABASE_URL" --clean --if-exists portrait-backup.dump
```

Adjust flags per hosting policy.