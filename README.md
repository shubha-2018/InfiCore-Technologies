<img src="public/icon.svg" width="64" height="64" alt="InfiCore Technologies logo">

# InfiCore Technologies — Full-Stack Website

A full-stack company website for **InfiCore Technologies**, built with **Next.js (React)**, **Node.js API routes** and **PostgreSQL**. It showcases web, mobile app, game, AR/VR, enterprise and e-governance development services.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 (App Router), React 19 |
| Backend | Node.js via Next.js Route Handlers (`/app/api/*`) |
| Database | PostgreSQL (`pg` driver; local embedded PostgreSQL via PGlite when `DATABASE_URL` is not set) |
| Styling | Custom CSS (responsive, animated, dark theme) |

## Features

- **Hero** with particle-network canvas, floating UI cards and typewriter headline
- **Tabbed service catalog** — Mobile App, Web, Game, Enterprise Solutions
- **Industry solutions** and **Government / e-governance** sections
- **Delivery process timeline** and **tabbed technology stack**
- **Engagement models** — part-time, full-time, hourly hiring
- **Portfolio loaded from PostgreSQL** with category filtering (All / Government / Web / Mobile / AR/VR & Games) and custom SVG cover images
- **Contact enquiry form** → name, email, **contact number**, service, budget and details validated and saved to `contact_enquiries` via `POST /api/contact`
- **Admin dashboard** (`/admin`) → passwordless login with email/mobile + 6-digit OTP for admin accounts. **Enquiries tab** lists all contact enquiries (with contact number), search, refresh and CSV export. **Users tab** lets a logged-in admin add new admin users (email + mobile number, name optional) and view all admin accounts. **No public registration** — the developer account is seeded from env, and other admins can only be added from the Users tab
- **Site search box** → in the header (and mobile menu), searches page sections/services/portfolio and jumps straight to them. Typing **admin** (or any query containing "admin") shows an **Admin Login / Admin Dashboard** result and pressing Enter (or clicking it) opens `/admin` (login page, or dashboard if already logged in). No Admin link is shown visibly on the website
- **Newsletter** → saved to `newsletter_subscribers` via `POST /api/newsletter`
- **Projects API** → `GET /api/projects`
- Testimonial slider, scroll-reveal animations, counters, mobile navigation and `prefers-reduced-motion` support

## Project structure

```
app/
  layout.js               Root layout & metadata
  page.js                 Server component — loads projects from PostgreSQL
  globals.css             Theme, layout, animations, responsive styles
  api/contact/route.js    POST contact enquiry · GET enquiries (admin session required)
  api/newsletter/route.js POST newsletter subscription
  api/projects/route.js   GET portfolio projects
  api/admin/login         POST request OTP for admin login
  api/admin/verify        POST verify OTP, create session cookie
  api/admin/me            GET current logged-in admin
  api/admin/users         GET list admin users · POST add admin user (session required)
  api/admin/logout        POST end admin session
  admin/page.js           Admin login + dashboard page (hidden, direct URL only)
components/
  HomeClient.jsx          Interactive React UI & animations
  AdminInbox.jsx          Admin auth + Enquiries/Users dashboard UI
lib/
  db.js                   PostgreSQL connection (pg / PGlite fallback)
  projects.js             Project queries with fallback data
  validation.js           Email / mobile normalisation & validation
  admin-auth.js           OTP, hashing, sessions, cookies
db/
  schema.sql              Tables: projects, contact_enquiries, newsletter_subscribers, admin_users, admin_otps, admin_sessions
  seed.sql                Portfolio project seed data
scripts/
  db-setup.mjs            Creates tables & seeds projects
public/
  icon.svg, portfolio/*.svg
```

## Run locally

```powershell
npm install

# Optional: seed the database explicitly (the app also auto-initialises the local DB on first request)
npm run db:setup

npm run dev
```

Open **http://localhost:8080**.

### Database configuration

- **Local development (default):** with no `DATABASE_URL`, the app uses an embedded PostgreSQL engine (PGlite) stored in `.pglite/`. Real PostgreSQL SQL, zero setup.
- **Production / external PostgreSQL:** copy `.env.example` to `.env.local` and set:

```env
DATABASE_URL=postgresql://user:password@host:5432/inficore
PGSSL=true
```

Then run `npm run db:setup` once to create tables and seed projects.

## Where contact enquiries are saved

Every website contact form submission goes through:

1. **Form** (`components/HomeClient.jsx`) sends `POST /api/contact` with name, email, contact number, service, budget and project details.
2. **API route** (`app/api/contact/route.js`, Node.js runtime) validates again and runs an `INSERT` into the **`contact_enquiries`** table (columns: `id`, `name`, `email`, `phone`, `service`, `budget`, `message`, `created_at`).
3. **Database** is PostgreSQL: either your external server when `DATABASE_URL` is set, or the embedded PGlite database stored in `.pglite/` during local development.

## Check contact details in the backend (step by step)

The admin area is **developer-only** and there is no visible Admin link on the public website. Open `/admin` in either of these ways (you can also go directly to **http://localhost:8080/admin**):

- Type `admin` in the **site search box** in the header → click **Admin Login / Admin Dashboard** (or press **Enter**) → `/admin` opens
- Or enter **http://localhost:8080/admin** directly in the browser address bar

Below, the admin dashboard lists every enquiry newest-first (name, email, contact number, service, budget, message, time in IST) with search, refresh and CSV export.

### Developer admin authentication

- **No public registration:** there is no register page or public register API. The main admin account is the developer account configured with `ADMIN_EMAIL`, `ADMIN_MOBILE` (and optional `ADMIN_NAME`) in `.env.local` / environment variables. Additional admin users are added **only by an already logged-in admin** from the **Users** tab in the dashboard (`POST /api/admin/users`, requires admin session). The env developer account is always ensured on login; added users are never deleted.
- **Users tab:** enter a new user's **email** and **mobile number** (name optional) → **Add admin user**. The user appears in the admin users list and can immediately login at `/admin` using either their email or mobile number with an OTP. New admins can also add more users and view enquiries.
- **Login:** enter an admin email or mobile number at `/admin` → a 6-digit OTP is issued → verify it to open the dashboard. Any email/mobile that is not an admin account is rejected.
- **Admin tables:** `admin_users` (all admin accounts), `admin_otps` (hashed OTPs with expiry + attempt counter) and `admin_sessions` (hashed session tokens). Passwords are not stored; login is OTP-based.
- **Session:** after OTP verification the server sets an `HttpOnly`, `SameSite=Lax` cookie (`inficore_admin_session`, 7 days). `GET /api/contact` returns `401` without a valid session.
- **OTP:** 6 digits, valid for 5 minutes, single use, max 5 wrong attempts, resent OTPs invalidate the previous one.
- **Demo OTP:** for local development `OTP_DEMO_MODE=true` in `.env.local` makes the API return the OTP so `/admin` can display it on screen (with an **Autofill** button); the OTP is also logged in the server console. For production, connect an SMS/email gateway to deliver the OTP to the developer, set `OTP_DEMO_MODE=false`, and use a long random `ADMIN_KEY`.

With an external PostgreSQL server you can also query directly:

```sql
SELECT id, name, email, phone, service, budget, message, created_at
FROM contact_enquiries
ORDER BY created_at DESC;
```

> The local `.pglite/` folder is locked by the running dev server, so use the `/admin` dashboard (or stop the server before opening `.pglite/` from another process) to read local data.

## Production build

```powershell
npm run build
npm start
```

## Notes

- Contact email (`hello@inficoretech.com`), testimonials and project names are sample content — update them before publishing.
- Phone number is intentionally left blank; address shows "India · Serving clients across India & globally".

Created in [T3 Code](https://t3.codes).
