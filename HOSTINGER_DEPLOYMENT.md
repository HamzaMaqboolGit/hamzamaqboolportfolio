# Hostinger deployment

This application is a Next.js Node application using direct parameterized SQL through `mysql2` and a Hostinger MySQL 8 database. No Prisma, SQLite, mock content, or browser-only settings storage is used.

## 1. Create the database

In hPanel, create a MySQL database and user. Copy the host, database name, user, password, and port (normally `3306`). Set these values in the Node application environment:

```env
DATABASE_URL=mysql://USER:PASSWORD@HOST:3306/DATABASE
DB_SSL=true
APP_URL=https://your-domain.example
CRON_SECRET=generate-a-long-random-secret
SESSION_DURATION_DAYS=365
UPLOAD_DIR=public/uploads
ADMIN_EMAIL=admin@your-domain.example
ADMIN_PASSWORD=use-a-unique-password-at-least-14-characters
```

Use `.env.production.example` as the complete variable checklist. Never commit `.env`, SMTP passwords, or real administrator credentials.

## 2. Upload and build

Upload the source (or the generated `portfolio-hostinger-ready.zip`) to the application directory, select Node.js 20 or the newest version supported by the plan, and run:

```bash
npm ci
npx tsx scripts/migrate.ts
npx tsx scripts/seed.ts
npm run build
npm run start
```

Set the Node start command to `npm run start`, the application port to the port assigned by hPanel, and point the domain to the Node application. The app serves persistent uploads from `public/uploads`; ensure that directory is writable and included in backups.

## 3. Database migrations and seed

Migrations are plain SQL in `sql/migrations`. The migration runner records applied files in `_Migration` and is safe to run repeatedly. `005_general_settings.sql` inserts every Appearance, Branding, Theme, Typography, Animations, Contact, SMTP, Notifications, Sounds, Spam Protection, Analytics, Maintenance, Security, and Backup setting with safe defaults while preserving existing values. The seed script also preserves a configured `smtpPassword`.

Check the connection after deployment:

```bash
npm run db:check
```

## 4. Admin and SMTP

Open `/admin/login` with `ADMIN_EMAIL` and `ADMIN_PASSWORD`. The session is an HttpOnly, HTTPS-safe cookie backed by MySQL. SMTP credentials are validated server-side and the settings API masks `smtpPassword`; it is never serialized to the browser. Configure SMTP in **General settings → SMTP and Email**, save, then use **Test SMTP**. The test endpoint requires an authenticated admin session and writes an audit event.

## 5. Scheduled publishing and backups

Run the scheduled publishing endpoint every few minutes with a Hostinger cron job:

```bash
curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://your-domain.example/api/cron/publish
```

Back up both MySQL and `public/uploads`. To restore, import the SQL backup, restore uploads, run `npm run db:migrate`, and restart the Node application.

## 6. Health and verification

The health endpoint is `/api/health`. After deployment verify `/`, `/about`, `/works`, `/contact`, `/admin`, logo/favicon uploads, dark/light/system themes, settings persistence after refresh, and the SMTP test. Run:

```bash
npm run typecheck
npm test
npm run db:check
npm run db:migrate
npm run build
```

`next.config.ts` supplies production security headers. HTTPS is required for the `__Host-portfolio-session` cookie.
