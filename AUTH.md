# Admin Authentication

How the admin panel is secured in this project.

## 1. Previous approach (insecure)

The old system:

- compared email/password as plain text from `process.env`;
- had default `admin@admin.com` / `admin123` fallbacks;
- returned a static `ADMIN_TOKEN` in the response;
- stored the token in `localStorage` (stealable via XSS);
- only checked the token on the client in the admin layout;
- did not protect API routes with real auth.

## 2. Current model

```
Browser  --POST /api/auth/login-->  Server
         <-- Set-Cookie: admin_session (httpOnly JWT)

Browser  --/admin/* + cookie-->  Proxy (JWT verify)
Browser  --/api/*  + cookie-->  Proxy (public allowlist or JWT)
```

### Design choices

| Topic | Choice |
|--------|--------|
| Session | JWT (`jose`, HS256) |
| Storage | `httpOnly` + `Secure` (production) + `SameSite=Lax` cookie |
| Password | `bcryptjs` hash (`ADMIN_PASSWORD_HASH`) |
| Email compare | `timingSafeEqual` |
| Brute-force | Per-IP rate limit (15 min / 8 attempts) |
| Page protection | Next.js `proxy` (`src/proxy.ts`) |
| API protection | Proxy + public allowlist |
| Client token | **No** `localStorage` |

Cookie name: `admin_session`  
Lifetime: **8 hours**

## 3. Environment variables

`.env` / hosting:

```env
AUTH_SECRET=                                 # min 32 characters
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD_HASH=$2a$12$...               # bcrypt hash
```

### Generate a secret

```bash
openssl rand -base64 48
```

### Generate a password hash

```bash
pnpm auth:hash -- "YourStrongPassword"
```

Put the output into `ADMIN_PASSWORD_HASH`. Never store the plain password in env.

The hash starts with `$`. Next.js treats `$` in `.env` as variable expansion and can corrupt the hash; quoting alone does not always help. Escape `$` as `\$`:

```env
ADMIN_PASSWORD_HASH=\$2b\$12\$...
```

(`pnpm auth:hash` already prints an escaped value.)

## 4. Files involved

### Auth helpers

| File | Purpose |
|------|---------|
| `src/@lib/auth/constants.ts` | Cookie name, maxAge, cookie options |
| `src/@lib/auth/password.ts` | bcrypt hash/verify + timing-safe string compare |
| `src/@lib/auth/session.ts` | Create / verify JWT (`jose`) |
| `src/@lib/auth/rate-limit.ts` | Login rate limit |
| `src/@lib/auth/require-admin.ts` | Extra server check in route handlers |
| `src/@lib/auth/is-public-api.ts` | Shared public API allowlist helpers |
| `src/app/api/auth/login/route.ts` | bcrypt + JWT cookie + rate limit |
| `src/app/api/auth/logout/route.ts` | Clear cookie |
| `src/app/api/auth/me/route.ts` | Session status |
| `src/proxy.ts` | Protects `/admin/*` and `/api/*` |
| `scripts/hash-admin-password.mjs` | Hash generator CLI |
| `AUTH.md` | This document |

### Related app pieces

| File | Role |
|------|------|
| `src/app/admin/login/page.tsx` | Cookie-based login (no localStorage) |
| `src/app/admin/layout.tsx` | No client-side token gate |
| `src/app/admin/components/header/AppHeaderDropdown.tsx` | Calls `/api/auth/logout` |
| `src/@lib/api/interceptor.ts` | `withCredentials`, 401 → login |
| `.env.example` | `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` |
| `package.json` | `auth:hash` script; `jose`, `bcryptjs` |

## 5. API allowlist (public)

Auth **not** required:

- `POST /api/auth/login|logout`
- `GET /api/auth/me`
- `POST /api/subscription`, `verify`, `unsubscribe`
- `POST /api/contacts` (public contact form)
- `POST /api/articles/view/*`
- `GET` content APIs: articles, videos, books, gallery, categories, sliders, mini-sliders, settings, search, about
- `/api/cron/*` (protected separately with `CRON_SECRET`)

Auth **required** (examples):

- admin CRUD (`POST` / `PUT` / `DELETE`)
- `GET /api/contacts`, reply, unread, bulk-delete (also `requireAdmin` in the route)
- `GET /api/subscription` (subscriber list)
- `POST /api/upload-media`

Source of truth: `src/proxy.ts` (primary) + `src/@lib/auth/is-public-api.ts`.

## 6. Flows

### Login

1. User submits email/password.
2. Rate limit is checked.
3. Email is compared with `timingSafeEqual`; password with `bcrypt.compare`.
4. On success, a JWT cookie is set.
5. The token is never exposed to browser JS.

### Admin pages

1. Proxy reads the cookie and verifies the JWT.
2. If missing → redirect `/admin/login?next=...`
3. If already logged in on the login page → redirect `/admin`

### Logout

1. `POST /api/auth/logout` clears the cookie (`maxAge=0`).
2. Redirect to `/admin/login`.

## 7. Security checklist

- [ ] `AUTH_SECRET` is unique in production and ≥ 32 characters
- [ ] `ADMIN_PASSWORD_HASH` is bcrypt (no plain password in env)
- [ ] Old `ADMIN_PASSWORD` / `ADMIN_TOKEN` are removed
- [ ] HTTPS in production (`Secure` cookie)
- [ ] No default admin credentials
- [ ] Login rate limit is active

## 8. Local setup

```bash
# 1) secret
openssl rand -base64 48

# 2) password hash
pnpm auth:hash -- "MyStrongPass123!"

# 3) .env
AUTH_SECRET=...
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD_HASH=...

# 4) dev
pnpm run dev
# → http://localhost:3000/admin/login
```

## 9. Defense in depth (optional)

The proxy is the main gate. On sensitive routes you can also do:

```ts
import { requireAdmin } from "@/@lib/auth/require-admin";

export async function DELETE(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  // ...
}
```

## 10. Known limitations

- Rate limit is in-process memory (not shared across serverless instances). Redis is recommended for production scale-out.
- Single admin account lives in env (no DB user table). Multi-admin needs a separate user model.
- CSRF: `SameSite=Lax` + same-origin cookie reduces cross-site form risk. There is no extra CSRF token yet.

This file documents architecture only. Never commit real secrets, passwords, or hashes into the repo.
