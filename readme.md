# Elşən İsmayılov — Official Site

Fullstack site for Elşən İsmayılov: public content (lessons, sermons, articles, books, gallery) and an admin panel for managing it.

Built with **Next.js App Router**, **TypeScript**, **Sequelize** (MySQL), and **Cloudinary**.

## Stack

| Area | Tech |
|------|------|
| App | Next.js 16, React 19, TypeScript |
| UI | Tailwind CSS 4, CoreUI (admin), Swiper, TipTap |
| Data | Sequelize + MySQL (`mysql2`) |
| Media | Cloudinary |
| Auth | httpOnly JWT cookie (`jose` + `bcryptjs`) — see `AUTH.md` |
| Forms / validation | React Hook Form + Zod |
| Email | Nodemailer (subscriptions / notifications) |

## Features (current)

- Public pages: home, sections (lessons / sermons / speeches / trainings / articles / books), article & book detail, about, gallery, contact
- Admin panel behind cookie auth (`/admin`)
- Media uploads to Cloudinary (no local `public/assets/uploads` dependency)
- SEO: metadata, Open Graph, `sitemap.xml`, `robots.txt`, JSON-LD — see `SEO.md`
- Email subscription verify / unsubscribe flows

## Docs

| File | Topic |
|------|--------|
| `AUTH.md` | Admin authentication |
| `SEO.md` | SEO setup |
| `.env.example` | Environment variables |

## Requirements

- Node.js 20+ (recommended)
- pnpm
- MySQL database
- Cloudinary account (for uploads)

## Local setup

```bash
git clone <repository-url>
cd elshan
pnpm install
```

Copy env and fill values:

```bash
cp .env.example .env
```

Minimum variables:

```env
DB_HOST=
DB_USER=
DB_NAME=
DB_PORT=
DB_PASS=

SITE_URL=http://localhost:3000

AUTH_SECRET=                 # openssl rand -base64 48
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD_HASH=         # pnpm auth:hash -- "YourPassword"

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Generate admin password hash:

```bash
pnpm auth:hash -- "YourStrongPassword"
```

Paste the escaped hash into `ADMIN_PASSWORD_HASH` (see `AUTH.md` for `$` escaping).

Run:

```bash
pnpm run dev
```

- Site: http://localhost:3000  
- Admin: http://localhost:3000/admin/login  

Other scripts:

```bash
pnpm run build    # production build
pnpm start        # run production server
pnpm lint         # ESLint
pnpm auth:hash    # bcrypt hash for admin password
```

## Production notes

- Set `SITE_URL` to the real origin, **no trailing slash** (e.g. `https://example.com`). Used for emails, canonical URLs, sitemap, and Open Graph.
- Use HTTPS so the admin session cookie is `Secure`.
- Keep `.env` out of git (see `.gitignore`).

## Project layout (short)

```
src/
  app/           # App Router pages, API routes, components
  services/      # Server-side domain services
  models/        # Sequelize models
  @lib/          # Shared libs (db, auth, cloudinary, API client)
  proxy.ts       # Admin / API auth gate
scripts/         # One-off CLIs (e.g. auth:hash)
```
