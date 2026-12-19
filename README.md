# Aurelia Estates — Real Estate Customer Account Portal

A modern, responsive **Real Estate Customer Account Portal** built for a property rental and resale agency (Stage 2 — Frontend Application). Customers can sign in, view their portfolio dashboard, manage their profile, search and filter property bookings, download PDF invoices, and submit support requests.

---

## Project Features

- **Customer Login & Logout:** Email/password validation, show/hide password toggle, remember-me checkbox, forgot-password demo notice, and client-side route protection.
- **Customer Dashboard:** Welcome banner, 4 KPI summary cards (Total Bookings, Active Bookings, Pending Payments, Total Invoices), Recent Bookings, Recent Activities timeline, and quick-action navigation links.
- **Profile Management:** View personal details and Account Information (`Customer ID`, `Account Tier`, `Member Since`), with Edit / Save Changes / Cancel state management and name, email, and phone validation.
- **Orders & Bookings:** Search by property name, location, or booking ID; filter by status (`All`, `Confirmed`, `Pending`, `Cancelled`); empty state with filter reset; and an accessible Booking Details modal.
- **Invoice Management & PDF Downloads:** Invoice history table with payment status badges and client-side PDF invoice generation (`jsPDF`) with download confirmation feedback.
- **Customer Support:** Support request form (Subject, Category dropdown, Message textarea) with validation and live Support Ticket History updates.
- **Responsive Design & Accessibility:** Mobile navigation drawer, responsive grids, loading/error/empty states, and WCAG 2.1 AA-oriented accessibility improvements.

---

## Technology Stack

| Technology | Version | Purpose |
| :--- | :--- | :--- |
| **Next.js** | `16.5.3` | App Router framework |
| **React** | `19.3.1` | UI library (JavaScript / JSX) |
| **Tailwind CSS** | `4.3.3` | Utility-first styling (`@tailwindcss/turbopack`) |
| **Lucide React** | `^1.94.0` | Icon library |
| **jsPDF** | `^4.2.1` | Client-side invoice PDF generation |
| **clsx / tailwind-merge** | `^2.1.1` / `^3.7.3` | Conditional class utilities |
| **ESLint** | `^10` (`eslint-config-next 16.5.3`) | Linting |

---

## Application Routes

| Route | Title | Purpose |
| :--- | :--- | :--- |
| `/login` | `Login \| Aurelia Estates` | Customer sign-in screen (demo authentication) |
| `/dashboard` | `Dashboard \| Aurelia Estates` | Portfolio overview, KPIs, recent bookings & activities |
| `/profile` | `My Profile \| Aurelia Estates` | View and edit customer contact details |
| `/bookings` | `Orders & Bookings \| Aurelia Estates` | Search, filter, and inspect property bookings |
| `/invoices` | `Invoices & Billing \| Aurelia Estates` | View invoice history and download PDFs |
| `/support` | `Customer Support \| Aurelia Estates` | Submit support requests and view ticket history |

---

## Local Installation & Setup

### Prerequisites
- Node.js 18+ and npm

### Steps
```bash
# 1. Clone the repository
git clone <your-repository-url>
cd Real_Estate_Customer_Account_Portal1

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```
Open `http://localhost:3000` in your browser.

### Other Scripts
```bash
npm run lint    # Run ESLint
npm run build   # Create production build
npm run start   # Start production server
```

---

## Demo Login Credentials

> **Demonstration Only:** This application uses frontend-only demo authentication. No real server authentication is performed, and no passwords are stored in `localStorage`.

- **Pre-filled Demo Email:** `alex.vance@example.com`
- **Pre-filled Demo Password:** `DemoPass2026!`
- **Procedure:** Any valid email format and password of at least 6 characters will start a frontend demo session stored in `sessionStorage` (`aurelia_demo_session`).

---

## Project Folder Structure

```text
src/
├── app/
│   ├── globals.css
│   ├── layout.js
│   ├── page.js
│   ├── login/         (layout.js, page.js)
│   ├── dashboard/     (layout.js, page.js)
│   ├── profile/       (layout.js, page.js)
│   ├── bookings/      (layout.js, page.js)
│   ├── invoices/      (layout.js, page.js)
│   └── support/       (layout.js, page.js)
├── components/
│   ├── layout/        (AuthContext.jsx, PortalShell.jsx)
│   └── ui/            (Badge.jsx, Button.jsx, Card.jsx, StateMessage.jsx)
├── data/
│   └── demoData.js
├── services/
│   └── api.js
└── utils/
    ├── cn.js
    ├── formatters.js
    └── pdfGenerator.js
```

---

## API Architecture & Session Handling

- **Service Layer (`src/services/api.js`):** Provides async methods (`login`, `getDashboardData`, `getProfile`, `updateProfile`, `getBookings`, `getInvoices`, `getSupportTickets`, `createSupportTicket`) structured for future integration via `NEXT_PUBLIC_API_URL`.
- **Mock Data (`src/data/demoData.js`):** Currently powers all views with simulated network latency and loading, error, and empty states.
- **Session Handling (`src/components/layout/AuthContext.jsx`):** Uses `sessionStorage` for demo session state and client-side route redirects. Production-grade server authentication, HTTP-only cookies, and persistent storage depend on the company's Stage 1 backend API.

---

## Accessibility (WCAG 2.1 AA)

Implemented accessibility features include:
- Semantic HTML landmarks (`<main>`, `<nav>`, `<aside>`, `<header>`), `<th scope="col">`, and page-specific `<title>` metadata.
- Skip-to-content link (`Skip to main content` → `#main-content`).
- Keyboard navigation, visible `focus-visible` outlines, `Escape`-key dismissal, modal focus trapping & focus restoration, and mobile drawer focus management.
- Form `<label htmlFor>` bindings, `autoComplete` attributes on Profile inputs, `aria-invalid`, `role="alert"`, and `role="status"` announcements.
- `border-slate-500` input/control borders, `text-slate-600` secondary text contrast, and `alt=""` on redundant decorative avatars.

### User-Reported Lighthouse Accessibility Results (`375 × 812`)

| Page | Accessibility Score |
| :--- | :---: |
| Login | 100/100 |
| Dashboard | 100/100 |
| Orders & Bookings | 100/100 |
| Invoices | 100/100 |
| Customer Profile | 100/100 |
| Customer Support | 100/100 |

- **Average Lighthouse Score:** **100/100** *(Login verified prior to the authenticated-layout fix; the other five pages retested after the fix).*
- **User-Reported Manual QA:** 204/204 previous manual accessibility checks, 11/11 functional regression checks, 38/38 latest manual retesting checks, and 3/3 final regression checks passed *(some checks overlap across testing phases)*.
- **Note:** Automated Lighthouse scores and manual checks do not constitute formal third-party WCAG 2.1 AA certification.

---

## Responsive Design

Tested across:
- `320px` minimum-width reflow
- `375 × 812px` (Mobile)
- `768 × 1024px` (Tablet)
- `1280 × 800px` (Desktop)

---

## Testing & Quality Assurance

- `npm run lint`: **PASS** (0 errors, 0 warnings)
- `npm run build`: **PASS** (exit code `0`, all 8 routes compiled and prerendered)

---

## Deployment & Walkthrough

- **GitHub Repository:** *Pending*
- **Live Deployment URL:** *Pending*
- **Walkthrough Video:** *Pending*

---

## Known Limitations

- **Mock API & Demo Data:** No live backend API or database is currently connected; profile edits and support tickets persist only in the current frontend session.
- **Demo Authentication:** Uses client-side `sessionStorage` without server-side token validation or session expiration.
- **Invoice PDF Accessibility:** `jsPDF` generates selectable text but not a Tagged PDF (`PDF/UA`); the `/invoices` HTML table provides an accessible equivalent.
