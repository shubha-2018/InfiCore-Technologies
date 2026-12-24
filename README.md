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
- **Contact enquiry form** → validated and saved to `contact_enquiries` via `POST /api/contact`
- **Admin inbox** (`/admin`) → key-protected dashboard listing all contact enquiries, with search, refresh and CSV export via `GET /api/contact`
- **Newsletter** → saved to `newsletter_subscribers` via `POST /api/newsletter`
- **Projects API** → `GET /api/projects`
- Testimonial slider, scroll-reveal animations, counters, mobile navigation and `prefers-reduced-motion` support

## Project structure

```
app/
  layout.js               Root layout & metadata
  page.js                 Server component — loads projects from PostgreSQL
  globals.css             Theme, layout, animations, responsive styles
  api/contact/route.js    POST contact enquiry · GET enquiries (admin key required)
  api/newsletter/route.js POST newsletter subscription
  api/projects/route.js   GET portfolio projects
  admin/page.js           Admin inbox page (view contact enquiries)
components/
  HomeClient.jsx          Interactive React UI & animations
  AdminInbox.jsx          Admin inbox UI (unlock, search, CSV export)
lib/
  db.js                   PostgreSQL connection (pg / PGlite fallback)
  projects.js             Project queries with fallback data
db/
  schema.sql              Tables: projects, contact_enquiries, newsletter_subscribers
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

1. **Form** (`components/HomeClient.jsx`) validates the fields and sends `POST /api/contact`.
2. **API route** (`app/api/contact/route.js`, Node.js runtime) validates again and runs an `INSERT` into the **`contact_enquiries`** table (columns: `id`, `name`, `email`, `service`, `budget`, `message`, `created_at`).
3. **Database** is PostgreSQL: either your external server when `DATABASE_URL` is set, or the embedded PGlite database stored in `.pglite/` during local development.

### Check contact details in the backend (step by step)

1. Make sure `ADMIN_KEY` is set in `.env.local` (a value is already provided for local development) and restart the dev server after changing it.
2. Open **http://localhost:8080/admin**.
3. Enter the `ADMIN_KEY` value and click **Unlock inbox**.
4. You will see every enquiry, newest first: name, email, service, budget, message, ID and the submission time (IST). Use the search box to filter, **Refresh** to reload, or **Export CSV** to download the list.

The page calls `GET /api/contact` with the header `x-admin-key: <ADMIN_KEY>`. Without a valid key the API returns `401`; if `ADMIN_KEY` is not configured it returns `503`.

With an external PostgreSQL server you can also query directly:

```sql
SELECT id, name, email, service, budget, message, created_at
FROM contact_enquiries
ORDER BY created_at DESC;
```

> The local `.pglite/` folder is locked by the running dev server, so use the `/admin` page (or stop the server before opening `.pglite/` from another process) to read local data.

## Production build

```powershell
npm run build
npm start
```

## Notes

- Contact email (`hello@inficoretech.com`), testimonials and project names are sample content — update them before publishing.
- Phone number is intentionally left blank; address shows "India · Serving clients across India & globally".

Created in [T3 Code](https://t3.codes).
