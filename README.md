# Aurelia Estates — Real Estate Customer Account Portal

A modern, responsive, and accessible **Real Estate Customer Account Portal** built for a property rental and resale agency (Stage 2). Customers can securely sign in, view their portfolio dashboard, manage their profile, search and filter property bookings, download PDF invoices, and submit support requests.

- **Live Production Website:** [https://aurelia-estates-customer-portal.vercel.app](https://aurelia-estates-customer-portal.vercel.app)
- **GitHub Repository:** [https://github.com/24bca034-png/aurelia-estates-customer-portal](https://github.com/24bca034-png/aurelia-estates-customer-portal)
- **Walkthrough Video:** [Watch Project Walkthrough](https://drive.google.com/file/d/1JRdlagrmsdvdOG4gAQrlVPqU10igbwyP/view?usp=sharing)

---

## Project Objectives

- Deliver a logged-in customer account area for a real estate agency covering profile management, orders/bookings, invoices, and customer support.
- Integrate with a real server-side API and relational database with loading, error, and empty states.
- Enforce secure, server-validated session handling and customer-level data isolation.
- Meet WCAG 2.1 AA accessibility and responsive design across mobile, tablet, and desktop viewports.

---

## Key Features

- **Secure Customer Authentication:** `scrypt` password hashing, HMAC-SHA256 signed `HttpOnly` / `SameSite=Lax` / `Secure` cookies, server-side `src/proxy.js` HTTP `307` redirects, database-backed session revocation, and persistent login rate limiting.
- **Customer Dashboard:** Welcome banner, 4 KPI summary cards (Total Bookings, Active Bookings, Pending Payments, Total Invoices), Recent Bookings, Recent Activities, and quick-action links.
- **Profile Management:** View Account Information (`Customer ID`, `Account Tier`, `Member Since`) and edit/save/cancel contact details with client and server validation and `autoComplete` attributes.
- **Orders & Bookings:** Search by property name, location, or booking ID; filter by status (`All`, `Confirmed`, `Pending`, `Cancelled`); empty state with filter reset; and an accessible Booking Details modal with focus trapping and `Escape` dismissal.
- **Invoices & Billing:** Invoice history table (`<th scope="col">`) with payment status badges and client-side PDF invoice downloads via `jsPDF`.
- **Customer Support:** Support request form (Subject, Category, Message) with validation and database-persisted Support Ticket History.

---

## Technology Stack

| Technology | Version / Service | Purpose |
| :--- | :--- | :--- |
| **Next.js** | `16.5.3` (App Router + Route Handlers + `proxy.js`) | Full-stack React framework |
| **React** | `19.3.1` | UI library (JavaScript / JSX) |
| **Tailwind CSS** | `4.3.3` (`@tailwindcss/turbopack`) | Utility-first styling |
| **Lucide React** | `^1.94.0` | Icon library |
| **Reusable UI Components** | Custom (`src/components/ui/`) | `Card`, `Badge`, `Button`, `StateMessage` |
| **MySQL / `mysql2`** | `^3.22.0` (`mysql2/promise`) | Relational database client |
| **TiDB Cloud Starter** | MySQL-compatible (`ap-southeast-1`, TLS 1.2+) | Production cloud database |
| **jsPDF** | `^4.2.1` | Client-side invoice PDF generation |
| **ESLint** | `^10` (`eslint-config-next 16.5.3`) | Code quality & linting |
| **Vercel & GitHub** | Vercel CLI / Git | Hosting and version control |

---

## Application Architecture & Routes

### User-Facing Routes
| Route | Title | Purpose |
| :--- | :--- | :--- |
| `/login` | `Login \| Aurelia Estates` | Customer sign-in screen |
| `/dashboard` | `Dashboard \| Aurelia Estates` | Portfolio overview, KPIs, recent bookings & activities |
| `/profile` | `My Profile \| Aurelia Estates` | View and edit customer contact details |
| `/bookings` | `Orders & Bookings \| Aurelia Estates` | Search, filter, and inspect property bookings |
| `/invoices` | `Invoices & Billing \| Aurelia Estates` | View invoice history and download PDFs |
| `/support` | `Customer Support \| Aurelia Estates` | Submit support requests and view ticket history |

### API Endpoints (`src/app/api/`)
- `POST /api/auth/login` — Credential validation, rate limiting, and `HttpOnly` cookie issuance
- `POST /api/auth/logout` — Session revocation in `revoked_tokens` and cookie clearing
- `GET /api/auth/session` — Server-side session verification
- `GET /api/dashboard` — Aggregated customer KPIs, bookings, invoices, and activities
- `GET /api/profile`, `PATCH /api/profile` — Customer profile retrieval and update
- `GET /api/bookings` — Customer-scoped property bookings
- `GET /api/invoices` — Customer-scoped invoices
- `GET /api/support`, `POST /api/support` — Customer-scoped support tickets

---

## Database Architecture

Schema defined in [db/schema.sql](db/schema.sql) and seeded idempotently via [db/seed.mjs](db/seed.mjs):
- `customers` — Customer profiles and `scrypt` password hashes
- `bookings` — Property reservations scoped by `customer_id`
- `invoices` — Billing records linked to `customers` and `bookings`
- `support_tickets` — Customer support requests scoped by `customer_id`
- `revoked_tokens` — Persistent JWT/session `jti` revocation list
- `login_rate_limits` — Persistent IP-based login attempt counters

---

## Local Installation & Setup

### Prerequisites
- Node.js 18+ and npm
- Local MySQL/MariaDB (e.g., XAMPP) or TiDB Cloud Starter

### Steps
```bash
# 1. Clone the repository
git clone https://github.com/24bca034-png/aurelia-estates-customer-portal.git
cd aurelia-estates-customer-portal

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Edit .env.local with your SESSION_SECRET and DB_* values

# 4. Run database migration and seed
node db/seed.mjs

# 5. Start the development server
npm run dev
```
Open `http://localhost:3000` in your browser.

### Scripts
```bash
npm run lint    # Run ESLint
npm run build   # Create production build
npm run start   # Start production server
```

---

## Demo Customer Credentials

> **Synthetic Public Demonstration Credentials Only:** These are non-administrative demo credentials for testing the customer portal.

- **Email:** `alex.vance@example.com`
- **Password:** `DemoPass2026!`
- **Note:** The public demo account email (`alex.vance@example.com`) is protected on the server and UI to ensure reliable evaluator access, while other profile fields remain editable.

---

## Authentication & Security Features

- `scryptSync` + `timingSafeEqual` password hashing
- HMAC-SHA256 signed session tokens with explicit `exp` expiration
- `HttpOnly`, `SameSite=Lax`, and `Secure` (production) cookies
- Early HTTP `307` redirects in `src/proxy.js` + authoritative `getServerSession()` (`await connection()`) in protected `layout.js` files
- Persistent `revoked_tokens` and `login_rate_limits` in MySQL/TiDB Cloud
- `Origin`/`Host` CSRF validation on state-changing requests
- `Cache-Control: private, no-store` on sensitive customer API responses
- Restricted least-privilege `aurelia_app` database user in production (`SELECT`, `INSERT`, `UPDATE` only)

---

## Responsive Design & Accessibility

- Tested across `320px` reflow, `375 × 812px` (Mobile), `768 × 1024px` (Tablet), and `1280 × 800px` (Desktop).
- Includes skip-to-content link, semantic landmarks, page-specific `<title>` metadata, `autoComplete` attributes, `border-slate-500` input contrast, `text-slate-600` secondary text contrast, modal focus trapping, and mobile drawer focus management.

### Live Lighthouse Accessibility Scores (User-Reported)

| Page | Mobile | Desktop |
| :--- | :---: | :---: |
| Login | 100 | 100 |
| Dashboard | 100 | 100 |
| Profile | 100 | 100 |
| Bookings | 100 | 100 |
| Invoices | 100 | 100 |
| Support | 100 | 100 |

---

## Testing & Quality Assurance Results

- **Automated Production API & Security Retests:** `16/16 PASS` (login, invalid login, cookie attributes, all 5 private GET APIs, `Cache-Control: private, no-store`, CSRF `403`, tampered/expired/revoked tokens, profile `PATCH` & support `POST` persistence, customer isolation, rate limiting, and `HTTP 307` redirects).
- **User-Reported Manual Testing:** `6/6` initial live browser smoke tests PASS; `24/24` final live manual checks PASS; `12/12` Lighthouse accessibility audits scored `100/100`.
- **Static Checks:** `npm run lint` (`0` errors, `0` warnings) and `npm run build` (exit code `0`) PASS.

---

## Known Limitations

- Automated browser testing was blocked in the local CLI environment by Chrome DevTools (`DevToolsActivePort`); manual browser verification was completed by the project owner.
- Lighthouse accessibility scores of `100/100` do not independently constitute formal third-party WCAG 2.1 AA certification.
- TiDB Cloud uses a public network endpoint with mandatory TLS 1.2+ (`rejectUnauthorized: true`) and a restricted application database account.
- Vercel deployment is managed via Vercel CLI (`npx vercel --prod`); automatic GitHub push deployment integration is not configured.
- Generated invoice PDFs (`jsPDF`) are not independently verified for `PDF/UA` tagged accessibility; the `/invoices` HTML table provides an accessible equivalent.
