# MySQL setup

The application uses MySQL 8+ through the parameterized `mysql2` adapter. The
complete schema is delivered as ordered SQL migrations and the seed data is in
`sql/seed.sql`.

Run migrations from the project root:

```bash
npm run db:migrate
npm run db:seed
```

The migration runner applies, in lexical order, every file in
`sql/migrations/` and records successful files in the `schema_migrations` table.
The current set is `001_initial.sql` through `006_core_setting_defaults.sql`.
This directory is the portable SQL setup/export for Hostinger phpMyAdmin or a
managed MySQL instance; no SQLite or Prisma files are required.

For a clean database, create an empty MySQL schema, set `DATABASE_URL`, then run
the two commands above. The seed is idempotent and will not overwrite an
existing SMTP password.
