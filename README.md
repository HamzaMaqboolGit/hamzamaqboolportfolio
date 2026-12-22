# Muhammad Hamza — Portfolio Studio

Production Next.js portfolio and admin CMS backed by Hostinger MySQL. Public content, CMS records, sessions, upload metadata, scheduling, audit events, and analytics are persisted through parameterized server-side SQL; there is no browser-only storage or hardcoded production administrator.

## Stack

- Next.js App Router and Node.js 20+
- TypeScript, Tailwind CSS, Motion, Lucide, TipTap
- mysql2 with MySQL 8+
- bcrypt password hashing and database-backed sessions
- MySQL-backed rate limiting, audit logging, scheduled publishing, spam events, and analytics

## Local development

1. Install Node 20 or the Node version supported by your Hostinger plan.
2. Copy `.env.example` to `.env` and set a reachable MySQL database URL.
3. Install dependencies and apply the SQL schema:

```bash
npm ci
npm run db:migrate
npm run db:check
npm run db:seed
npm run dev
```

4. Set `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` of at least 14 characters before running `npm run db:seed`. The seed never overwrites an existing admin password.
5. Open `/admin/login`. The health endpoint is `/api/health`.

## Production commands

```bash
npm ci
npm run db:migrate
npm run db:seed
npm run build
npm run start
```

Required production variables are documented in `.env.production.example`. `DATABASE_URL` must use the `mysql://` protocol and include the Hostinger database host, user, password, database, and port. Add `connection_limit` and `pool_timeout` query parameters when your Hostinger plan requires a smaller connection pool.

## What is stored in MySQL

The SQL schema covers admins and sessions, roles and permissions, homepage/content blocks, projects/categories/galleries, media and folders, services, experience, skills, testimonials, achievements, statistics, workflow steps, FAQs, social links, settings, SEO metadata, contact and booking inquiries, contact replies, email delivery logs/templates, spam events, notifications and sounds, audit logs, scheduled publishing, analytics events, project revisions, and admin preferences. JSON fields are used only for ordered list metadata such as galleries, stacks, and tags.

## Uploads and SMTP

Authenticated uploads are validated, decoded, resized, metadata-stripped, and stored as WebP or validated document/video files below `UPLOAD_DIR` (default `public/uploads`). Keep this directory on persistent Hostinger storage and back it up with the database. Configure SMTP variables for test email delivery from the admin settings page.

## Security and operations

- HTTPS-safe `__Host-portfolio-session` cookies in production. Sessions are stored in MySQL, use a sliding configurable duration (`SESSION_DURATION_DAYS`), support “Remember this device”, and are revoked by logout, password change, or an admin session revoke.
- Origin checks, bcrypt hashes, role-aware mutations, database rate limits, upload size/type checks, sanitised rich text, security headers, and audit events
- Run the cron endpoint every few minutes with `Authorization: Bearer $CRON_SECRET`:

```bash
curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://your-domain.example/api/cron/publish
```

Back up MySQL and `public/uploads` before migrations. To restore, import the SQL backup, restore uploads, run `npm run db:migrate`, then start the Node application.

## Verification

```bash
npm run typecheck
npm test
npm run db:check
npm run db:migrate
npm run build
```

`npm run db:migrate` and live CRUD require a reachable MySQL 8+ instance. The repository contains a numbered SQL migration and a migration ledger table.
