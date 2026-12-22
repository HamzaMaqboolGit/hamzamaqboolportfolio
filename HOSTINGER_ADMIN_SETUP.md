# Hostinger admin login setup

Admin credentials are deliberately not stored in source files, SQL dumps, or
the deployment ZIP. Set them as Hostinger Node.js environment variables before
running the seed command:

```env
ADMIN_EMAIL=your-admin-email@example.com
ADMIN_PASSWORD=use-a-unique-password-with-at-least-14-characters
```

Then run:

```bash
npm run db:migrate
npm run db:seed
```

The seed creates or updates the owner account using a bcrypt hash and creates
the default settings/content. It does not print or store the plaintext
password. After deployment, sign in at `/admin/login` and rotate the password
through your secure hosting environment if needed.

The portable database setup is in `sql/migrations/` and `sql/seed.sql`. Do not
add real credentials to `sql/seed.sql`, `.env.example`, or a ZIP archive.
