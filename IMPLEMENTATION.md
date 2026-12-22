# Implementation notes

The public portfolio and premium admin CMS share the same editorial design system: charcoal typography, white and soft-gray surfaces, muted-gold accents, rounded cards, Motion transitions, and responsive layouts.

The persistence layer is a small `mysql2` pool with parameterized SQL. Ordered project galleries, technology stacks, and media tags are stored as MySQL JSON values and normalized into string arrays at the public content boundary. Rich text is sanitized before storage. Admin sessions are opaque, hashed, expiring cookies; mutations are origin-checked, role-aware, rate-limited, audited, and validated with Zod.

The admin includes grouped navigation, responsive drawer navigation, command palette, dashboard metrics, record management, bulk actions, CSV/XLSX import/export, media uploads, project revisions, scheduling, notification controls, analytics, and responsive mobile states. See `README.md` and `DEPLOYMENT.md` for the operational setup.
