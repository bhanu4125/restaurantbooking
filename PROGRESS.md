# AMBRA — Build Progress

Luxury fine-dining Restaurant Reservation & Table Management System.
Target: **100 commits / 100 PRs across 4 phases** · quality bar: **7+/10**.

## Status

| Phase | Scope | PRs | Status |
| --- | --- | --- | --- |
| Phase 1 | Foundation: monorepo, database, auth, validation, errors, seed, client scaffold, UI primitives | 25 / 25 | ✅ Complete |
| Phase 2 | Backend REST + Socket.IO APIs & warm editorial AMBRA landing page | 25 / 25 | ✅ Complete |
| Phase 3 | Guest reservation wizard, interactive floor plan, content pages & customer portal | 25 / 25 | ✅ Complete |
| Phase 4 | Admin operations, Recharts analytics, Vitest integration tests, code-splitting & docs | 25 / 25 | ✅ Complete |
| **Total** | | **100 / 100** | 🏆 AMBRA Complete |

## Phase 1 — Foundation (PRs 1–25) ✅

- [x] 01. Initialize root workspace, `.gitignore`, `.env.example`, and `PROGRESS.md`
- [x] 02. Scaffold Express ES Module server
- [x] 03. MongoDB connection manager with graceful shutdown and retry logic
- [x] 04. Security middleware (helmet, cors, rate limit, cookies, request logger)
- [x] 05. `AppError` and global error-handling middleware
- [x] 06. `User` Mongoose model
- [x] 07. `Table` Mongoose model
- [x] 08. `MenuItem` Mongoose model
- [x] 09. `Reservation` Mongoose model
- [x] 10. `Waitlist` Mongoose model
- [x] 11. `Review` Mongoose model
- [x] 12. `EventInquiry` Mongoose model
- [x] 13. JWT utility (access token, HTTP-only cookie, Bearer extraction)
- [x] 14. `protect` and `restrictTo(...roles)` middleware
- [x] 15. Zod validation schemas and `validate(schema)` middleware
- [x] 16. Auth service & controller
- [x] 17. `/api/auth` routes with rate limiting
- [x] 18. Idempotent seed script
- [x] 19. React 19 + Vite frontend scaffold
- [x] 20. AMBRA editorial design tokens
- [x] 21. Axios API client
- [x] 22. `AuthContext` and `useAuth`
- [x] 23. `ProtectedRoute` and `AdminRoute`
- [x] 24. UI primitives (`Button`, `Badge`, `Modal`, `Drawer`, `Toast`)
- [x] 25. `SPEC.md` and Phase 1 verification

### Merged PRs — Phase 1

| # | PR title |
| --- | --- |
| 1 | chore: initialize AMBRA workspace foundation |
| 2 | feat(server): scaffold Express 5 ES module API |
| 3 | feat(server): add MongoDB connection manager with retries and graceful shutdown |
| 4 | feat(server): add security middleware stack and request logger |
| 5 | feat(server): add AppError and centralized error handling middleware |
| 6 | feat(server): add User model with roles and bcrypt password hashing |
| 7 | feat(server): add Table model with zones and floor-plan coordinates |
| 8 | feat(server): add MenuItem model with dietary tags and allergens |
| 9 | feat(server): add Reservation model with confirmation codes and double-booking guard |
| 10 | feat(server): add Waitlist model with notification lifecycle |
| 11 | feat(server): add Review model with verified booking references |
| 12 | feat(server): add EventInquiry model for private dining requests |
| 13 | feat(server): add JWT sign/verify utility and auth cookie helpers |
| 14 | feat(server): add protect and role-based restrictTo middleware |
| 15 | feat(server): add Zod validation schemas and reusable validate middleware |
| 16 | feat(server): add auth service and controller |
| 17 | feat(server): wire /api/auth routes with rate limiting |
| 18 | feat(seed): add idempotent seed script with tables, menu, reservations, reviews and demo accounts |
| 19 | feat(client): scaffold React 19 + Vite app with Tailwind, Router, Query and Framer Motion |
| 20 | feat(client): configure AMBRA editorial design tokens and typography |
| 21 | feat(client): add Axios API client with auth and error interceptors |
| 22 | feat(client): add AuthContext provider and useAuth hook |
| 23 | feat(client): add ProtectedRoute and AdminRoute guards with routed placeholders |
| 24 | feat(client): add AMBRA UI primitives — Button, Badge, Modal, Drawer and Toast provider |
| 25 | docs: add SPEC.md and Phase 1 verification record |

### Phase 1 verification (run from `main` after PR #24)

| Check | Command | Result |
| --- | --- | --- |
| Server lint | `npm run lint -w server` | ✅ clean |
| Client lint | `npm run lint -w client` | ✅ clean |
| Client build | `npm run build` | ✅ succeeds — vendor chunks split (react / data / motion) |
| Seed idempotency | `npm run seed` (run repeatedly) | ✅ 3 users · 16 tables · 40 menu items · 9 reservations · 5 reviews; second and later runs report `0 created`, all updated |
| Database indexes | `mongosh ambra --eval "db.reservations.getIndexes()"` | ✅ `unique_active_table_slot` partial unique and `one_review_per_reservation` partial unique present |
| Server boot | `npm run dev:server` / `npm start` | ✅ `MongoDB connected → 127.0.0.1:27017/ambra`; listening on `http://localhost:5100` |
| Health check | `GET http://localhost:5100/api/health` | ✅ 200 `{ status: "success", service: "ambra-api", environment: "development" }` |
| Seeded admin login | `POST /api/auth/login` with `admin@ambra.restaurant` | ✅ 200, role `admin`, name `Amara Bellucci` |
| Session restore | `GET /api/auth/me` with Bearer token | ✅ 200, `admin@ambra.restaurant`, role `admin` |
| Unknown route | `GET /api/nope` | ✅ 404 `ROUTE_NOT_FOUND` JSON envelope |
| Auth smoke (PR #17) | register / login / me / patch / logout | ✅ 201→200→200→200→200; duplicate 409 `EMAIL_IN_USE`; bad password 401; validation 400 with field errors; role forced to `guest`; password never returned; cookie + Bearer both accepted |

### Run it locally

```bash
# 1. Install both workspaces (Node 20+)
npm install

# 2. Configure the API — copy the template and adjust if needed
cp .env.example server/.env          # Windows: copy .env.example server\.env

# 3. Make sure MongoDB is running on 127.0.0.1:27017, then seed the demo data
npm run seed

# 4. Start API (:5100) + web client (:5173) together
npm run dev
```

Open `http://localhost:5173` — the editorial landing page is live, and
`http://localhost:5173/styleguide` previews the Phase 1 UI kit.

### Demo accounts (created by `npm run seed`)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@ambra.restaurant` | `AmbraAdmin@2026` |
| Host | `host@ambra.restaurant` | `AmbraHost@2026` |
| Guest | `guest@ambra.restaurant` | `AmbraGuest@2026` |

### What Phase 1 delivered

- **Server:** Express 5 ESM app with helmet/CORS/cookies/rate limits/morgan, MongoDB
  connection manager with retries and graceful shutdown, `AppError` + global error
  handler, all 7 Mongoose models with indexes (including the partial unique
  double-booking guard on active reservations), JWT + HTTP-only cookie auth,
  `protect`/`restrictTo`, Zod validation, and `/api/auth` (register, login, logout,
  get me, update profile) plus `/api/health`.
- **Seed:** idempotent dataset — 3 demo users, 16 tables across 4 zones with
  floor-plan coordinates, 40 dishes across 4 categories, 9 sample reservations
  (5 past completed + 4 upcoming), 5 verified reviews tied to the completed bookings.
- **Client:** React 19 + Vite 6 (Tailwind, Framer Motion, Lucide, React Router 7,
  TanStack Query, Recharts, Axios), AMBRA editorial tokens and typography
  (Anton + Plus Jakarta Sans), Axios client with in-memory bearer token and 401
  broadcast, `AuthContext` / `useAuth`, `ProtectedRoute` / `AdminRoute` guards,
  and UI primitives (`Button`, `Badge`, `Modal`, `Drawer`, `Toast` provider).
- **Docs:** `SPEC.md` — product vision, personas, architecture, data model, API
  reference, design tokens, environment variables, scripts, roadmap and definition
  of done.

## Phase 2 — Backend APIs & Editorial Landing Page (PRs 26–50) ✅

- [x] 26. Reservation availability service (09:00 AM–11:00 PM slots, party size, dining zone)
- [x] 27. Reservation controller & `/api/reservations` routes (atomic double-booking check, lookup, reschedule, cancel, my-bookings)
- [x] 28. Table controller & `/api/tables` routes (floor plan, live status toggle)
- [x] 29. Menu controller & `/api/menu` routes (filters, search, admin CRUD)
- [x] 30. Waitlist controller & `/api/waitlist` routes (join, queue position, promote-to-reservation)
- [x] 31. Reviews controller & `/api/reviews` routes (featured reviews, stats, verified guest submission)
- [x] 32. Private Events Inquiry controller `/api/events` & Newsletter subscription `/api/newsletter`
- [x] 33. Admin Analytics service & `/api/admin/analytics` endpoint
- [x] 34. Server Socket.IO integration (`table:updated`, `reservation:created`, `waitlist:updated`)
- [x] 35. Client Socket.IO hook (`useRealtimeTables`) & TanStack Query invalidation bridge
- [x] 36. Editorial Navbar (`Menu`, `Our Story`, centered `AMBRA`, `Gallery`, `Contact`, `My Bookings`/`Admin`, mobile drawer)
- [x] 37. Hero Section (Top Row): condensed uppercase headline with inline dining pill, basil leaf accent & `Reserve a Table` CTA
- [x] 38. Hero Section (Media & Floating Card): full-width sunlit dining room with anchored `"Make a Reservation"` card
- [x] 39. Story & Social Proof Section (Left Column): overlapping diner avatars, `2K` badge, `4.8/5` rating & lifestyle photo
- [x] 40. Story & Metrics Section (Right Column): uppercase statement & 3-column metrics strip
- [x] 41. Signature Menu Preview (`"A TASTE WORTH REMEMBERING."`) backed live by `/api/menu?signature=true`
- [x] 42. `"OUR ENVIRONMENT"` interactive dining zone list & asymmetric bento photography grid
- [x] 43. `"SOMETHING FOR EVERY OCCASION."` category carousel linking to filtered `/menu`
- [x] 44. `"LOVED BY THOSE WHO DINE WITH US."` guest testimonials carousel backed by `/api/reviews`
- [x] 45. Editorial Footer with hours, location, interactive newsletter signup & quick links
- [x] 46. `EditorialReveal` Framer Motion scroll-reveal wrappers across landing sections
- [x] 47. Curated Unsplash media manifest (`client/src/data/media.js`) & `EditorialImage` graceful fallbacks
- [x] 48. `HomePage.jsx` wired with live API hydration, skeleton loaders & `QuickBookDrawer`
- [x] 49. Responsive layout refinements for mobile & tablet breakpoints + smooth anchor scrolling
- [x] 50. `PROGRESS.md` Phase 2 verification record (50/100 PRs)

### Merged PRs — Phase 2

| # | PR title |
| --- | --- |
| 26 | feat(server): add reservation availability service with 09:00-23:00 seating grid |
| 27 | feat(server): add reservation controller and routes with atomic double-booking guard |
| 28 | feat(server): add table floor-plan controller and live status toggle routes |
| 29 | feat(server): add menu controller and routes with filters and admin CRUD |
| 30 | feat(server): add waitlist controller and routes with queue position and promotion |
| 31 | feat(server): add reviews controller and routes with stats and verified guest submissions |
| 32 | feat(server): add private events inquiry and newsletter subscription APIs |
| 33 | feat(server): add admin analytics service with covers, peak hours, zone occupancy and top dishes |
| 34 | feat(server): integrate Socket.IO realtime broadcasts for tables, reservations and waitlist |
| 35 | feat(client): add Socket.IO client hook with TanStack Query invalidation bridge |
| 36 | feat(client): add editorial AMBRA navbar with centered wordmark and mobile drawer |
| 37 | feat(client): add editorial hero headline with inline dining pill and reserve CTA |
| 38 | feat(client): add full-width hero dining photo with floating reservation card |
| 39 | feat(client): add story social proof with diner avatars, 2K badge and 4.8/5 rating |
| 40 | feat(client): add story statement with years, dishes and awards metrics strip |
| 41 | feat(client): add signature menu preview with live signature dishes and seed rename |
| 42 | feat(client): add interactive environment zone list with asymmetric bento photo grid |
| 43 | feat(client): add occasion category carousel and filtered menu page |
| 44 | feat(client): add guest testimonials with live reviews carousel and floating quote card |
| 45 | feat(client): add editorial footer with hours, location and newsletter signup |
| 46 | feat(client): add EditorialReveal Framer Motion scroll-reveal wrappers |
| 47 | feat(client): add graceful media fallbacks and EditorialImage component |
| 48 | feat(client): wire HomePage with live hydration, skeleton loaders and QuickBookDrawer |
| 49 | feat(client): refine mobile and tablet responsive layouts and anchor scroll |
| 50 | docs: verify Phase 2 completion and update PROGRESS.md (50/100 PRs) |

### Phase 2 verification (run from `feature/phase2-verification` after PR #49)

| Check | Command | Result |
| --- | --- | --- |
| Server lint | `npm run lint -w server` | ✅ clean |
| Client lint | `npm run lint -w client` | ✅ clean |
| Client build | `npm run build -w client` | ✅ succeeds (`dist/` built in 4.09s, vendor chunks split) |

## Phase 3 — Guest Reservation Experience, Content Pages & Customer Portal (PRs 51–75) ✅

- [x] 51. `/reserve` Multi-Step Reservation Wizard layout with progress indicator & live summary sidebar
- [x] 52. Step 1: Date picker, 09:00 AM–11:00 PM time-slot grid with capacity badges, party size & zone filter
- [x] 53. Step 2: Interactive Visual SVG Floor Plan rendering all 16 tables across 4 zones with real-time Socket.IO status
- [x] 54. Step 3: Guest Details, Occasion selector & Dietary/Allergy notes
- [x] 55. Step 4: Optional Signature Pre-Order selector with running subtotal & reservation submission
- [x] 56. Smart Waitlist Modal & live queue status flow (`POST /api/waitlist`, `GET /api/waitlist/:id/position`)
- [x] 57. Booking Confirmation Page with `AMB-XXXX` code, QR Check-In Pass (`qrcode.react`) & `.ics` calendar export
- [x] 58. Self-Service Booking Lookup Page (`/manage-booking`) with reschedule & cancel confirmation dialog
- [x] 59. Interactive Menu Page (`/menu`) with category tabs, dietary filter chips, live search & allergen modal
- [x] 60. Our Story & Culinary Philosophy Page (`/story`) with chef showcase
- [x] 61. Gallery Page (`/gallery`) with filterable masonry photography grid & lightbox modal
- [x] 62. Private Dining & Events Page (`/events`) with zone capacity cards & `/api/events` inquiry form
- [x] 63. Contact & Location Page (`/contact`) with hours, valet/dress code notes, map & concierge form
- [x] 64. Editorial split-screen Login (`/login`) & Register (`/register`) pages
- [x] 65. Customer Account Portal (`/account`) with profile settings & tabbed layout
- [x] 66. My Reservations tab in Customer Portal with QR pass modal & one-click "Re-book Favorite Table"
- [x] 67. Verified Review Submission flow inside Customer Portal (`POST /api/reviews`)
- [x] 68. Global Quick Reserve Drawer accessible from Navbar and Hero on any page
- [x] 69. Optimistic UI updates & `RecoveryBanner` error-recovery banners across booking mutations
- [x] 70. Custom `404 Not Found` editorial page & React `ErrorBoundary` fallback UI
- [x] 71. `RouteMetaManager` for page-level document titles & smooth scroll-to-top restoration
- [x] 72. Mobile responsiveness for SVG Floor Plan (touch-scroll container + accessible table list toggle)
- [x] 73. Keyboard navigation & ARIA labels across modals, drawers, carousels & floor-plan buttons
- [x] 74. Global toast notifications for booking confirmation, waitlist, cancellations & real-time table alerts
- [x] 75. `PROGRESS.md` Phase 3 verification record (75/100 PRs)

### Merged PRs — Phase 3

| # | PR title |
| --- | --- |
| 51 | feat(client): add /reserve multi-step wizard layout and summary sidebar |
| 52 | feat(client): add Step 1 date, party size, zone filter and time-slot grid |
| 53 | feat(client): add interactive visual SVG floor plan in Step 2 |
| 54 | feat(client): add Step 3 guest details, occasion selector and dietary notes |
| 55 | feat(client): add Step 4 Signature Pre-Order selector and booking submission |
| 56 | feat(client): add Smart Waitlist Modal and live queue status flow |
| 57 | feat(client): add Booking Confirmation Page with QR Check-In Pass and .ics export |
| 58 | feat(client): add /manage-booking self-service lookup, reschedule and cancel |
| 59 | feat(client): enhance /menu with dietary filter chips and allergen detail modal |
| 60 | feat(client): add /story Our Story and Culinary Philosophy page |
| 61 | feat(client): add /gallery page with filterable masonry grid and lightbox |
| 62 | feat(client): add /events private dining and live inquiry page |
| 63 | feat(client): add /contact page with hours, valet/dress code notes and inquiry form |
| 64 | feat(client): add editorial split-screen Login and Register pages |
| 65 | feat(client): add /account Customer Portal with profile settings and tabs |
| 66 | feat(client): add My Reservations tab with QR pass modal and re-book flow |
| 67 | feat(client): add Verified Review submission flow in Customer Portal |
| 68 | feat(client): make Quick Reserve Drawer accessible globally from Navbar and Hero |
| 69 | feat(client): add optimistic booking updates and error-recovery banners |
| 70 | feat(client): add editorial 404 Not Found page and React ErrorBoundary |
| 71 | feat(client): add RouteMetaManager for document titles and scroll restoration |
| 72 | feat(client): add mobile scroll container and list toggle to Floor Plan |
| 73 | feat(client): add keyboard navigation and ARIA polish across carousels and floor plan |
| 74 | feat(client): connect global toast alerts for realtime table and waitlist events |
| 75 | docs: verify Phase 3 completion and update PROGRESS.md (75/100 PRs) |

### Phase 3 verification (run from `feature/phase3-verification` after PR #74)

| Check | Command | Result |
| --- | --- | --- |
| Server lint | `npm run lint -w server` | ✅ clean |
| Client lint | `npm run lint -w client` | ✅ clean |
| Client build | `npm run build -w client` | ✅ succeeds (`dist/` built in 11.48s, 2202 modules transformed) |

## Phase 4 — Admin Operations, Testing & Production Hardening (PRs 76–100) ✅

- [x] 76. `/admin` Dashboard Shell with editorial sidebar, live Socket.IO badge & KPI header
- [x] 77. Live Floor Manager (`/admin/floor`) with real-time table status toggles
- [x] 78. QR & Confirmation Code Check-In Bar in Floor Manager
- [x] 79. Reservations Manager (`/admin/reservations`) with filters & inline status actions
- [x] 80. Walk-In Quick Booking Modal for immediate table assignment
- [x] 81. Waitlist Queue Manager (`/admin/waitlist`) with Notify & Promote actions
- [x] 82. Menu CRUD Manager (`/admin/menu`) with `isSignature` & `isAvailable` switches
- [x] 83. Private Events & Reviews Moderation Panel (`/admin/inquiries`)
- [x] 84. Analytics Overview (`/admin/analytics`) with Recharts Daily Covers AreaChart
- [x] 85. Recharts Peak Dining Hours BarChart & Zone Occupancy DonutChart
- [x] 86. CSV export utility (`csvExport.js`) for Admin Reservations & Analytics
- [x] 87. Vitest + Supertest configuration in `server/` with isolated `ambra_test` DB
- [x] 88. Auth & RBAC integration tests
- [x] 89. Availability & concurrent double-booking prevention integration tests
- [x] 90. Booking lookup, reschedule, cancellation & waitlist promotion tests
- [x] 91. Menu filtering, search & Admin CRUD permission tests
- [x] 92. Reviews & Admin Analytics integration tests
- [x] 93. NoSQL injection sanitization middleware (`sanitize.js`) & security tests
- [x] 94. `React.lazy` route code-splitting across `/admin`, `/menu`, `/reserve`, `/gallery`
- [x] 95. ESLint cleanup pass across `client/` and `server/` + analytics payload unwrap fix
- [x] 96. Root convenience scripts (`test`, `verify`) & `.env.example` check
- [x] 97. REST & Socket.IO endpoint reference in `docs/API.md`
- [x] 98. Comprehensive root `README.md`
- [x] 99. End-to-end verification (`npm run verify` — lint, 16 Vitest tests, Vite build)
- [x] 100. Finalize `PROGRESS.md` (100/100 PRs merged)

### Merged PRs — Phase 4

| # | PR title |
| --- | --- |
| 76 | feat(client): add /admin dashboard shell with sidebar, live Socket.IO badge and KPIs |
| 77 | feat(client): add /admin/floor Live Floor Manager with real-time table toggles |
| 78 | feat(client): add QR and confirmation code check-in bar to Floor Manager |
| 79 | feat(client): add /admin/reservations manager with filters and inline actions |
| 80 | feat(client): add Walk-In Quick Booking Modal for hosts |
| 81 | feat(client): add /admin/waitlist queue manager with notify and promote actions |
| 82 | feat(client): add /admin/menu CRUD manager with signature and availability toggles |
| 83 | feat(client): add /admin/inquiries Private Events and Reviews moderation panel |
| 84 | feat(client): add /admin/analytics overview with Recharts Daily Covers AreaChart |
| 85 | feat(client): add Peak Dining Hours BarChart and Zone Occupancy DonutChart |
| 86 | feat(client): add CSV export utility for Admin Reservations and Analytics |
| 87 | test(server): configure Vitest + Supertest with isolated test DB helpers |
| 88 | test(server): add Auth and RBAC integration tests |
| 89 | test(server): add availability and concurrent double-booking integration tests |
| 90 | test(server): add booking lookup, reschedule, cancel and waitlist promotion tests |
| 91 | test(server): add Menu filtering, search and Admin CRUD integration tests |
| 92 | test(server): add Reviews and Admin Analytics integration tests |
| 93 | feat(server): add NoSQL injection sanitization middleware and security tests |
| 94 | perf(client): add React.lazy code-splitting across routes |
| 95 | chore: fix analytics payload unwrap and verify clean lint pass |
| 96 | chore: add root test and verify convenience scripts |
| 97 | docs: add REST and Socket.IO endpoint reference in docs/API.md |
| 98 | docs: add comprehensive root README.md |
| 99 | test: record end-to-end verification results across server and client |
| 100 | docs: finalize PROGRESS.md marking 100/100 PRs complete |

### Phase 4 verification (`npm run verify`)

| Check | Command | Result |
| --- | --- | --- |
| Server & Client Lint | `npm run lint` | ✅ 0 errors, 0 warnings |
| Integration Tests | `npm test` (Vitest + Supertest) | ✅ 7 files passed · 16 tests passed |
| Client Build | `npm run build` (Vite 6) | ✅ Succeeded in 10.88s (code-split chunks) |

## Conventions

- **Branches:** `feature/<short-name>` → PR → merge commit into `main` → delete branch.
- **Commits:** imperative, concise, one logical change per PR.
- **Stack:** MongoDB · Express 5 (ESM) · React 19 + Vite · Node 20+.
- **Ports:** API `5100` · web client `5173` (Vite proxies `/api` to `5100`).
- **Design language:** warm editorial luxury — cream `#FAF8F5`, burgundy `#7A1C1C`, charcoal `#181615`, hairline `#E5DFD5`, display type `Anton`, body type `Plus Jakarta Sans`.
