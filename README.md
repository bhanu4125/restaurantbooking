# AMBRA — Luxury Fine-Dining Reservation & Table Management

> One intimate room, sixteen tables across four distinct spaces, a seasonal menu, and a cellar worth lingering over — composed through a warm editorial web application.

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS, Framer Motion, React Router 7, TanStack Query, Recharts, Socket.IO Client, `qrcode.react`, Lucide Icons.
- **Backend:** Node.js 20+, Express 5 (ESM), MongoDB + Mongoose 8, Socket.IO, Zod, JWT + HTTP-only cookies, `bcryptjs`, Helmet, CORS, Rate Limiting.
- **Testing & Quality:** Vitest + Supertest (isolated `ambra_test` DB), ESLint flat config across `server/` and `client/`.

---

## Architecture

```
┌─────────────────────────────────┐         ┌─────────────────────────────────┐
│  Client · React 19 + Vite       │         │  Server · Express 5 (ESM)       │
│  http://localhost:5173          │  /api   │  http://localhost:5100          │
│                                 │ ──────▶ │                                 │
│  React Router 7 (React.lazy)    │  proxy  │  helmet · cors · sanitize       │
│  TanStack Query + Socket.IO     │ ◀────── │  Zod validate · protect · RBAC  │
│  Tailwind + Framer Motion       │  WS/IO  │  AppError · Socket.IO gateway   │
└─────────────────────────────────┘         └────────────────┬────────────────┘
                                                             │ Mongoose 8
                                                             ▼
                                            ┌─────────────────────────────────┐
                                            │  MongoDB · ambra                │
                                            │  7 collections + partial unique │
                                            │  double-booking guard index     │
                                            └─────────────────────────────────┘
```

---

## Quick Start

1. **Install dependencies** (Node 20+):
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example server/.env   # Windows: copy .env.example server\.env
   ```

3. **Ensure MongoDB is running** on `127.0.0.1:27017`, then **seed the demo dataset** (idempotent):
   ```bash
   npm run seed
   ```

4. **Start API (`:5100`) & Web Client (`:5173`)**:
   ```bash
   npm run dev
   ```

5. **Run Verification Suite** (lint, integration tests, production build):
   ```bash
   npm run verify
   ```

---

## Seeded Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@ambra.restaurant` | `AmbraAdmin@2026` |
| **Host** | `host@ambra.restaurant` | `AmbraHost@2026` |
| **Guest** | `guest@ambra.restaurant` | `AmbraGuest@2026` |

---

## Feature Checklist

- [x] **Warm Editorial Landing Page**: Custom `Anton` + `Plus Jakarta Sans` typography, `#FAF8F5` cream & `#7A1C1C` burgundy palette, live signature menu, interactive environment bento grid, occasions carousel, live reviews carousel, and newsletter footer.
- [x] **Multi-Step Reservation Wizard (`/reserve`)**: 09:00 AM–11:00 PM availability grid, interactive 16-table SVG floor plan with real-time Socket.IO status, guest details & occasion selector, signature pre-ordering, and atomic double-booking prevention.
- [x] **Smart Waitlist & Self-Service**: Live queue joining & position tracking, `AMB-XXXX` QR Check-In Pass (`qrcode.react`) + `.ics` calendar export, and `/manage-booking` lookup, reschedule & cancel.
- [x] **Content & Customer Portal**: `/menu` (dietary chips + allergen modal), `/story`, `/gallery` (masonry + lightbox), `/events` (private dining inquiries), `/contact`, `/login`, `/register`, and `/account` (upcoming/past bookings, re-book favorite table, verified reviews).
- [x] **Host & Admin Command Center (`/admin`)**: Live Floor Manager with QR check-in bar, Walk-In seating modal, Reservations Manager with CSV export, Waitlist Queue Manager, Menu CRUD, Events & Reviews moderation, and Recharts Analytics (`AreaChart`, `BarChart`, `PieChart`).

---

## Documentation

- [Product & Technical Specification](SPEC.md)
- [REST & Socket.IO API Reference](docs/API.md)
- [Build Progress (100/100 PRs)](PROGRESS.md)
