# Hostinger deployment guide

This application is a Node.js Next.js server and must be deployed as a Node application, not as a static export. Use Node 20 (or the current Node version offered by the Hostinger plan) and MySQL 8+ from hPanel.

## 1. Create the Hostinger database

1. Open hPanel → Databases → MySQL databases.
2. Create a database, database user, and strong password.
3. Copy the exact database host, database name, user, password, and port shown by hPanel. Hostinger commonly uses a managed host rather than `127.0.0.1`.
4. Build a URL in this form:

```text
mysql://DB_USER:DB_PASSWORD@DB_HOST:3306/DB_NAME?connection_limit=5&pool_timeout=20
```

URL-encode reserved characters in the password.

## 2. Upload and configure the project

Upload the repository to the application directory, copy `.env.production.example` to `.env.production`, and set:

- `DATABASE_URL` to the Hostinger MySQL URL
- `APP_URL` to the HTTPS public domain
- `ADMIN_EMAIL` and a unique 14+ character `ADMIN_PASSWORD`
- `CRON_SECRET` to a long random value
- SMTP variables for the provider used by the contact/test-email workflow
- `UPLOAD_DIR=public/uploads` or another directory inside `public/`

Never commit `.env.production` or secrets. No admin credentials are hardcoded in the source.

## 3. Install, migrate, seed, and build

Run from the project directory:

```bash
npm ci
npm run db:migrate
npm run db:check
npm run db:seed
npm run build
npm run start
```

`npm run db:migrate` applies the checked-in SQL migration. The seed creates the default roles/permissions and the administrator only when `ADMIN_EMAIL` and `ADMIN_PASSWORD` are supplied. Replace illustrative portfolio content before launch.

## 4. Configure the Hostinger Node application

In hPanel → Node.js:

1. Select the application directory.
2. Select Node 20 or the supported current Node release.
3. Set the build command to `npm run build`.
4. Set the start command to `npm run start`.
5. Set the application port using the value provided by Hostinger.
6. Point the public domain to the Node application and enable HTTPS.
7. Restart the application after environment or migration changes.

## 5. Upload storage

The authenticated upload route writes optimized files to `public/uploads`. The directory must be writable and persistent on the Hostinger plan. Do not use an ephemeral deployment volume. Back up both MySQL and `public/uploads`; if your plan does not provide persistent Node storage, replace the upload adapter with S3-compatible object storage before launch.

## 6. SMTP

Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, and `SMTP_SECURE` in the production environment. The admin settings page can send a test message through `/api/admin/email-test`. Do not expose SMTP credentials to the browser or commit them.

## 7. Scheduled publishing

Create a Hostinger cron job that runs every few minutes and calls:

```bash
curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://your-domain.example/api/cron/publish
```

The endpoint publishes due records, expires scheduled unpublishes, and uses MySQL transactions for each state change.

## 8. Verification checklist

1. Visit `/api/health` and confirm `{ "ok": true, "database": "mysql" }`; run `npm run db:check`.
2. Sign in at `/admin/login` with the administrator created by the seed.
3. Create, edit, publish, schedule, and delete a project; verify the public project page.
4. Upload and replace an image; verify its media metadata and public rendering.
5. Submit the contact form and confirm the inquiry in the admin inbox.
6. Open a contact submission, save a reply draft, and send a reply after configuring SMTP. Verify the reply history and delivery log.
7. Trigger the cron endpoint and verify scheduled state changes.
8. Test the dashboard and public pages at mobile and desktop widths.
9. Run the full verification commands from the README.

## Backups and restore

Export MySQL from hPanel or with `mysqldump`, and archive `public/uploads`. To restore, import the SQL backup, restore uploads, run `npm run db:migrate`, and restart the Node application. Test restores on a separate database before a production incident.
