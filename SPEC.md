# AMBRA — Product & Technical Specification

> **AMBRA** is a luxury fine-dining Restaurant Reservation & Table Management System.
> One intimate room, sixteen tables across four distinct spaces, a seasonal menu and
> a cellar worth lingering over — composed through a warm editorial web application.

**Stack:** MongoDB · Express 5 (ES Modules) · React 19 + Vite · Node 20+
**Repository:** `https://github.com/bhanu4125/restaurantbooking`
**Quality bar:** 7+/10 · **Roadmap:** 4 phases · 100 PRs

---

## 1. Vision

Guests should feel they are corresponding with a maître d' rather than filling in a
form: choose a room and a time, pre-order signature dishes, note an occasion or a
dietary requirement, and receive a confirmation code. The host's floor plan and the
admin's menu, waitlist and event pipeline should feel like the same restaurant —
same calm typography, same warm paper palette, same respect for the evening.

**Principles**

- **Editorial, not transactional.** Cream paper `#FAF8F5`, burgundy `#7A1C1C`,
  charcoal ink `#181615`, hairline rules `#E5DFD5`, display type `Anton`, body
  type `Plus Jakarta Sans`.
- **The database is the source of truth for availability.** A partial unique index
  on `{ date, timeSlot, tableId }` for active statuses makes double-booking
  impossible even under concurrency.
- **Secure by default.** Passwords are bcrypt-hashed, sessions live in HTTP-only
  cookies (with a memory-only bearer fallback), every write is Zod-validated, and
  auth endpoints are more tightly rate-limited than the rest of the API.
- **Idempotent operations.** The seed script can be run any number of times
  without duplicating a single document.

---

## 2. Personas

| Persona | Role | Needs |
| --- | --- | --- |
| **Guest** | `guest` | Browse the menu and rooms, book a table, pre-order dishes, manage upcoming reservations, join the waitlist, leave a verified review, send a private-event inquiry. |
| **Host** | `host` | Live floor plan of all 16 tables, today's arrivals, seat / complete / cancel / no-show flows, manage waitlist and table status, view event inquiries. |
| **Admin** | `admin` | Everything a host can do, plus menu CRUD, table layout CRUD, user management, review moderation, analytics dashboards, event pipeline. |
| **Visitor** | — | Read the menu, rooms and verified reviews; register or sign in to book. |

---

## 3. Architecture

```
┌──────────────────────────────┐        ┌──────────────────────────────┐
│  Client · React 19 + Vite    │        │  Server · Express 5 (ESM)    │
│  localhost:5173              │  /api  │  localhost:5100              │
│                              │ ─────▶ │                              │
│  React Router 7              │ proxy  │  helmet · cors · cookie      │
│  TanStack Query              │        │  rate-limit · morgan         │
│  Axios (in-memory token)     │        │  Zod validate · AppError     │
│  AuthContext · ToastProvider │        │  protect · restrictTo        │
│  Tailwind + Framer Motion    │        └──────────────┬───────────────┘
└──────────────────────────────┘                       │ Mongoose 8
                                                       ▼
                                        ┌──────────────────────────────┐
                                        │  MongoDB · ambra             │
                                        │  7 collections + indexes     │
                                        └──────────────────────────────┘
```

**Why port 5100?** The default API port is `5100` (set in `server/.env.example`
and `client/vite.config.js`). Any port can be used — update `PORT`, `VITE_API_URL`
and `VITE_API_PROXY_TARGET` together.

### Monorepo layout

```
.
├── package.json                 # npm workspaces: server, client (dev/build/seed/lint)
├── package-lock.json
├── .env.example                 # all server + client env vars in one place
├── SPEC.md                      # this document
├── PROGRESS.md                  # phase checklist & verification log
├── server/
│   ├── package.json             # Express 5 ESM API
│   ├── eslint.config.js
│   ├── .env.example
│   └── src/
│       ├── app.js               # express app (middleware, health, routes, errors)
│       ├── server.js            # connect DB → listen → graceful shutdown
│       ├── config/              # env.js (typed env), db.js (retry + shutdown)
│       ├── middleware/          # security, requestLogger, errorHandler,
│       │                        # auth (protect/restrictTo), validate
│       ├── models/              # User, Table, MenuItem, Reservation,
│       │                        # Waitlist, Review, EventInquiry
│       ├── validators/          # Zod: authSchemas, bookingSchemas
│       ├── services/            # auth.service.js
│       ├── controllers/         # auth.controller.js
│       ├── routes/              # index.js, auth.routes.js
│       ├── utils/               # AppError.js, jwt.js
│       └── seed/                # seed.js + data/ (tables, menuItems, reservations, reviews)
└── client/
    ├── package.json             # React 19 + Vite 6
    ├── vite.config.js           # /api proxy → :5100, @ alias, chunk splitting
    ├── eslint.config.js         # flat config + react, hooks, refresh
    ├── tailwind.config.js       # AMBRA colors, fonts, shadows
    ├── postcss.config.js
    ├── index.html               # fonts + meta
    ├── public/favicon.svg
    ├── .env.example
    └── src/
        ├── main.jsx             # QueryClientProvider → BrowserRouter →
        │                        # ToastProvider → AuthProvider → App
        ├── App.jsx              # home + routed placeholders
        ├── index.css            # tokens, base, components, utilities
        ├── services/api.js      # Axios instance + interceptors
        ├── context/             # AuthContext, ToastContext (+ context objects)
        ├── hooks/               # useAuth, useToast, useOverlay
        ├── components/
        │   ├── routing/         # ProtectedRoute, AdminRoute, RouteLoader
        │   └── ui/              # Button, Badge, Modal, Drawer
        ├── pages/               # home placeholders, StyleguidePage
        └── utils/cn.js          # class-name composer
```

---

## 4. Data model

All timestamps are UTC. Dates that represent a calendar day (`Reservation.date`,
`Waitlist.date`, `EventInquiry.eventDate`) are normalized to **UTC midnight** so a
booking on "Friday" is the same Friday regardless of server timezone.

### 4.1 `User` — `users`

| Field | Type | Notes |
| --- | --- | --- |
| `name` | String | required, trimmed, max 80 |
| `email` | String | required, unique, lowercase, trimmed |
| `password` | String | required, min 8, `select: false`, bcrypt 12 rounds pre-save |
| `role` | Enum | `guest` \| `host` \| `admin` — default `guest`; **registration always forces `guest`** |
| `phone` | String | optional, trimmed |
| `avatarUrl` | String | optional |
| `dietaryPreferences` | [String] | e.g. `Gluten-Free`, `Vegan` |
| `isActive` | Boolean | default `true`; disabled accounts cannot sign in |
| `timestamps` | | `createdAt`, `updatedAt` |

Methods: `comparePassword(candidate)`, `hasRole(...roles)`. `toJSON`/`toObject`
strip `password` and `__v`.

### 4.2 `Table` — `tables` (one per physical table)

| Field | Type | Notes |
| --- | --- | --- |
| `tableNumber` | String | required, unique, uppercase (`T-01`…) |
| `capacity` | Number | required, 1–20 |
| `zone` | Enum | `Intimate Dining` \| `Private Events` \| `Curated Wine Cellar` \| `Seasonal Outdoor Terrace` |
| `x`, `y` | Number | 0–100 floor-plan coordinates (percent of plan width/height) |
| `shape` | Enum | `round` \| `square` \| `rectangle` \| `booth` |
| `status` | Enum | `available` \| `occupied` \| `reserved` \| `cleaning` \| `out_of_service` |
| `description` | String | optional editorial note |
| `isActive` | Boolean | default `true` — inactive tables are never offered |

Indexes: unique `tableNumber`; `{ zone, isActive }`.

### 4.3 `MenuItem` — `menuitems`

| Field | Type | Notes |
| --- | --- | --- |
| `name` | String | required, unique |
| `description` | String | required |
| `price` | Number | required, ≥ 0 (USD) |
| `category` | Enum | `Starters` \| `Mains` \| `Desserts` \| `Cellar & Cocktails` |
| `dietaryTags` | [String] | e.g. `Vegetarian`, `Vegan`, `Gluten-Free`, `Dairy-Free` |
| `allergens` | [String] | e.g. `Dairy`, `Gluten`, `Nuts`, `Shellfish`, `Fish`, `Eggs`, `Soy`, `Sesame`, `Sulfites`, `Molluscs` |
| `imageUrl` | String | optional |
| `isSignature` | Boolean | default `false` |
| `isAvailable` | Boolean | default `true` |

Indexes: unique `name`; `{ category, isAvailable }`; text index on `{ name, description }`.

### 4.4 `Reservation` — `reservations`

| Field | Type | Notes |
| --- | --- | --- |
| `confirmationCode` | String | unique, `AMB-XXXX` (alphabet excludes `I`, `O`, `0`, `1`), auto-generated default, `AMB-1001`-style explicit codes in seed |
| `userId` | ObjectId → User | nullable for guest bookings made by a host |
| `guestName` / `guestEmail` / `guestPhone` | String | snapshot at booking time |
| `partySize` | Number | required, 1–20, must not exceed table capacity (service rule) |
| `date` | Date | required, normalized to UTC midnight |
| `timeSlot` | String | enum: `17:00`, `17:30`, `18:00` … `22:00` (half-hourly) |
| `tableId` | ObjectId → Table | required |
| `status` | Enum | `pending` \| `confirmed` \| `seated` \| `completed` \| `cancelled` \| `no-show` — default `confirmed` |
| `occasion` | String | optional (birthday, anniversary…) |
| `dietaryNotes` | String | optional, max 500 |
| `preOrderItems` | `[{ menuItemId, quantity }]` | no subdocument `_id` |
| `timestamps` | | |

**Indexes**

- unique `confirmationCode`
- **partial unique** `unique_active_table_slot` on `{ date: 1, timeSlot: 1, tableId: 1 }`
  with `partialFilterExpression: { status: { $in: ['pending', 'confirmed', 'seated'] } }`
  — the database-level double-booking guard. Cancelled / completed / no-show
  bookings release the slot.
- `{ userId: 1, date: -1 }`
- `{ date: 1, status: 1 }`

Static helper: `Reservation.generateUniqueCode()`.

### 4.5 `Waitlist` — `waitlists`

| Field | Type | Notes |
| --- | --- | --- |
| `userId` | ObjectId → User | optional |
| `guestName` / `guestEmail` / `guestPhone` | String | required contact snapshot |
| `date` | Date | UTC midnight |
| `timeSlot` | String | one of the shared `TIME_SLOTS` |
| `partySize` | Number | 1–20 |
| `zone` | Enum | optional zone preference |
| `status` | Enum | `waiting` \| `notified` \| `seated` \| `expired` \| `cancelled` — default `waiting` |
| `notifiedAt` | Date | set automatically when status becomes `notified` |
| `notes` | String | optional |

Indexes: `{ date, status }`, `{ guestEmail, date }`.

### 4.6 `Review` — `reviews`

| Field | Type | Notes |
| --- | --- | --- |
| `userId` | ObjectId → User | optional |
| `guestName` | String | required |
| `rating` | Number | integer 1–5 |
| `quote` | String | required, 10–1000 chars |
| `reservationId` | ObjectId → Reservation | optional; presence makes the review verified |
| `isVerified` | Boolean | set `true` when a reservation is linked |
| `isFeatured` | Boolean | default `false` — shown on the home page |

Indexes: **partial unique** `one_review_per_reservation` on `{ reservationId: 1 }`
with `partialFilterExpression: { reservationId: { $type: 'objectId' } }` (one
review per verified booking; reviews without a booking do not collide);
`{ isFeatured: 1, createdAt: -1 }`; `{ rating: 1 }`.

### 4.7 `EventInquiry` — `eventinquiries`

| Field | Type | Notes |
| --- | --- | --- |
| `name`, `email`, `phone` | String | required contact |
| `eventType` | Enum | `Private Dinner` \| `Corporate Event` \| `Wedding Reception` \| `Wine Tasting` \| `Celebration` \| `Other` |
| `eventDate` | Date | required, UTC midnight, not in the past |
| `guestCount` | Number | 1–200 |
| `zonePreference` | Enum | optional `TABLE_ZONES` |
| `message` | String | 10–2000 chars |
| `status` | Enum | `new` \| `contacted` \| `touring` \| `confirmed` \| `closed` — default `new` |

Indexes: `{ status: 1, eventDate: 1 }`, `{ email: 1 }`.

---

## 5. API

Base URL: `http://localhost:5100/api` · JSON only · `Content-Type: application/json`.

### 5.1 Response envelope

Success:

```json
{ "status": "success", "data": { "...": "..." } }
```

Auth responses additionally return a top-level `token` and set the HTTP-only
`ambra_token` cookie:

```json
{ "status": "success", "token": "<jwt>", "data": { "user": { "_id": "…", "name": "…", "role": "guest" } } }
```

Error:

```json
{
  "status": "error",
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "errors": [{ "field": "email", "message": "Enter a valid email address" }]
}
```

`stack` is added to 5xx responses in non-production only. Known codes:
`VALIDATION_ERROR`, `INVALID_FIELD_VALUE`, `DUPLICATE_RESOURCE`, `ROUTE_NOT_FOUND`,
`INVALID_TOKEN`, `TOKEN_EXPIRED`, `INVALID_JSON`, `PAYLOAD_TOO_LARGE`,
`EMAIL_IN_USE`, `INVALID_CREDENTIALS`, `ACCOUNT_DISABLED`, `UNAUTHORIZED`,
`FORBIDDEN`.

### 5.2 Implemented endpoints (Phase 1)

| Method | Path | Access | Rate limit | Description |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | public | API limiter | Liveness: `{ status, service, environment, timestamp }` |
| `POST` | `/api/auth/register` | public | auth limiter | Create a **guest** account (role is forced, unknown fields stripped); returns 201 + token + cookie. Duplicate email → 409 `EMAIL_IN_USE`. |
| `POST` | `/api/auth/login` | public | auth limiter | Email + password → 200 + token + cookie. Wrong credentials → 401 `INVALID_CREDENTIALS`; inactive → 403 `ACCOUNT_DISABLED`. |
| `POST` | `/api/auth/logout` | public | API limiter | Clears the auth cookie. |
| `GET` | `/api/auth/me` | protected | API limiter | Returns the current user (fresh from DB; inactive accounts rejected). |
| `PATCH` | `/api/auth/me` | protected | API limiter | Update `name`, `phone`, `avatarUrl` or `dietaryPreferences`. Empty body rejected; at least one field required. |

**Auth mechanics**

- JWT payload `{ sub, role, email }`, issuer `ambra-api`, audience `ambra-client`,
  expiry `JWT_EXPIRES_IN` (default 7d).
- Cookie `ambra_token`: `httpOnly`, `path=/`, `sameSite: 'lax'` in development and
  `'none'` + `secure` in production, `maxAge` from `COOKIE_EXPIRES_DAYS`.
- `protect` reads a `Authorization: Bearer <token>` header first, then the cookie,
  verifies the token, re-loads the user and rejects inactive accounts.
- `restrictTo(...roles)` follows `protect` on role-gated routes.
- The client never writes the token to `localStorage`; the cookie is the primary
  session and the bearer token lives in memory only.

### 5.3 Planned endpoints (Phases 2–4)

| Area | Endpoints |
| --- | --- |
| Rooms & tables | `GET /api/tables`, `GET /api/tables/availability?date=&timeSlot=&partySize=`, admin `POST/PATCH/DELETE /api/tables/:id` |
| Menu | `GET /api/menu`, `GET /api/menu/:id`, admin `POST/PATCH/DELETE /api/menu` |
| Reservations | `POST /api/reservations`, `GET /api/reservations/me`, `GET /api/reservations` (host/admin, filters), `GET /api/reservations/:id`, `PATCH /api/reservations/:id`, `PATCH /api/reservations/:id/status`, `DELETE /api/reservations/:id` |
| Waitlist | `POST /api/waitlist`, host `GET /api/waitlist`, `PATCH /api/waitlist/:id/status` |
| Reviews | `GET /api/reviews` (public featured), `POST /api/reviews` (guest, verified booking), admin moderate/feature |
| Events | `POST /api/events`, admin `GET /api/events`, `PATCH /api/events/:id/status` |
| Users | admin `GET /api/users`, `PATCH /api/users/:id/role`, `PATCH /api/users/:id/status` |
| Analytics | admin `GET /api/analytics/overview`, `/occupancy`, `/revenue`, `/waitlist` |

Validation schemas for reservations, waitlist and event inquiries already exist in
`server/src/validators/bookingSchemas.js` and will be wired when those routes land.

---

## 6. Security & reliability

| Concern | Implementation |
| --- | --- |
| Headers | `helmet` via `securityHeaders()` |
| CORS | allow-list from `CLIENT_URL` (comma-separated allowed), credentials enabled |
| Rate limits | API: `RATE_LIMIT_MAX` / 15 min; auth: `AUTH_RATE_LIMIT_MAX` / 15 min |
| Body size | 10 kb JSON / urlencoded |
| Passwords | bcryptjs, 12 rounds, `select: false` |
| Sessions | HTTP-only cookie + optional Bearer; 401 clears client auth state |
| Input validation | Zod schemas + `validate(schema, source)` middleware; unknown keys stripped; field-level errors |
| Errors | Every error normalized by `errorHandler`; DB duplicate → 409; CastError / Zod / JWT mapped; 5xx details hidden in production |
| DB resilience | `connectDB({ retries, baseDelayMs, maxDelayMs })` exponential backoff; clear error if Mongo is unreachable |
| Shutdown | `registerGracefulShutdown(server)` handles `SIGINT`, `SIGTERM`, `unhandledRejection`, `uncaughtException`; closes HTTP server and Mongo connection; forced exit after 10 s |
| Double booking | Partial unique index on active reservations — concurrent requests cannot both succeed |

---

## 7. Frontend

### 7.1 Design tokens

| Token | Hex | Usage |
| --- | --- | --- |
| `cream` | `#FAF8F5` | page background |
| `cream-light` | `#FCFBF9` | cards |
| `cream-deep` | `#F2EDE5` | tinted sections / hovers |
| `burgundy` | `#7A1C1C` | primary actions, brand, focus |
| `burgundy-dark` | `#5C1313` | hover |
| `burgundy-soft` | `#F3E6E3` | badge backgrounds |
| `ink` | `#181615` | primary text |
| `ink-muted` | `#6B645D` | secondary text |
| `hairline` | `#E5DFD5` | borders and rules |
| `gold` | `#B08D57` | accents, signature marks |
| `gold-soft` | `#E9DCC7` | gold badge backgrounds |
| `sage` / `amber` / `crimson` | `#3F6B4F` / `#A86A1D` / `#A12626` | success / warning / danger |

CSS variables mirror these in `client/src/index.css` (`--ambra-*`). Fonts: `Anton`
for display headings, `Plus Jakarta Sans` for interface and body. Helper classes:
`.ambra-shell`, `.ambra-eyebrow`, `.ambra-rule`, `.ambra-card`, `.ambra-input`,
`.ambra-label`, `.ambra-grain`.

### 7.2 Client conventions

- **Routing:** React Router 7. `<ProtectedRoute>` requires a session (redirects to
  `/login` with the attempted location in `state.from`); `<AdminRoute>` additionally
  requires `role === 'admin'` (non-admins go home). Both render `<RouteLoader />`
  while the session bootstraps and accept either layout (`<Outlet />`) or children.
- **API layer:** `client/src/services/api.js` exports the Axios instance, an
  in-memory token store (`setAccessToken`/`getAccessToken`), `AUTH_UNAUTHORIZED_EVENT`,
  and `fieldErrorsToMap`. Errors are normalized to `Error` objects with `status`,
  `code`, `errors`, `isNetworkError`, `isTimeout`. Any 401 outside login/register
  dispatches `ambra:unauthorized` on `window`.
- **Auth state:** `AuthProvider` bootstraps `/auth/me` on mount, exposes `user`,
  `isLoading`, `isAuthenticated`, `isAdmin`, `isHost`, `login`, `register`,
  `logout`, `updateProfile`, `refreshUser`; consumed via `useAuth()`.
- **UI kit:** `Button` (variants `primary`, `secondary`, `outline`, `ghost`, `gold`,
  `danger`; sizes `sm`, `md`, `lg`, `icon`; `isLoading`), `Badge` (variants
  `neutral`, `burgundy`, `gold`, `success`, `warning`, `danger`, `outline`; `dot`),
  `Modal` and `Drawer` (portal, Framer Motion, Escape/backdrop close, focus trap,
  scroll lock, focus restore via `useOverlay`), `ToastProvider` + `useToast()`
  (`success`, `error`, `warning`, `info`, `toast`, `dismiss`, `dismissAll`;
  bottom-right portal; hover pauses auto-dismiss). A living reference lives at
  `/styleguide`.
- **Styling:** Tailwind CSS v3 configured with the AMBRA palette, fonts, editorial
  shadows and tracking. Use `cn()` for conditional classes.

---

## 8. Environment variables

Copy `.env.example` to `server/.env` (and optionally `client/.env`).

| Variable | Default | Purpose |
| --- | --- | --- |
| `NODE_ENV` | `development` | `production` requires `JWT_SECRET`, hides 5xx details |
| `PORT` | `5100` | API port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/ambra` | MongoDB connection string |
| `JWT_SECRET` | dev fallback only | **Required in production**; long random string |
| `JWT_EXPIRES_IN` | `7d` | Access token lifetime |
| `COOKIE_EXPIRES_DAYS` | `7` | Cookie `maxAge` in days |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |
| `RATE_LIMIT_MAX` | `600` | API requests per 15 min per IP |
| `AUTH_RATE_LIMIT_MAX` | `20` | Auth requests per 15 min per IP |
| `SEED_*_NAME` / `SEED_*_EMAIL` / `SEED_*_PASSWORD` | see below | Demo accounts created by the seed (admin / host / guest) |
| `VITE_API_URL` | `/api` (proxy) | Client API base URL for split deployments |
| `VITE_API_PROXY_TARGET` | `http://localhost:5100` | Vite dev proxy target |

---

## 9. Scripts

Run from the repository root.

| Command | What it does |
| --- | --- |
| `npm install` | Install both workspaces |
| `npm run dev` | API (nodemon, `:5100`) + client (Vite, `:5173`) together |
| `npm run dev:server` / `npm run dev:client` | Run one side only |
| `npm run seed` | Idempotent demo dataset (`server/src/seed/seed.js`) |
| `npm run lint` | ESLint for server and client |
| `npm run build` | Production client build into `client/dist` |
| `npm run start` | Start the API with plain `node` (production) |

---

## 10. Seed data (`npm run seed`)

Idempotent upserts — safe to run repeatedly. First run on an empty database
creates; later runs update in place (`created: 0`).

| Collection | Count | Notes |
| --- | --- | --- |
| Users | 3 | Demo admin, host and guest below |
| Tables | 16 | `T-01` … `T-16`, four per zone, capacities 2–12, floor-plan coordinates |
| Menu items | 40 | 10 starters, 12 mains, 8 desserts, 10 cellar & cocktails; signature flags, dietary tags and allergens |
| Reservations | 9 | 5 past completed (`AMB-1001`…`AMB-1005`, basis for verified reviews) + 4 upcoming (`AMB-2001`…`AMB-2004`); dates are relative to the day of seeding; pre-orders reference real menu items |
| Reviews | 5 | Verified, tied one-to-one to the five completed reservations; three featured |

**Demo accounts**

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@ambra.restaurant` | `AmbraAdmin@2026` |
| Host | `host@ambra.restaurant` | `AmbraHost@2026` |
| Guest | `guest@ambra.restaurant` | `AmbraGuest@2026` |

Override any of these with `SEED_ADMIN_*`, `SEED_HOST_*`, `SEED_GUEST_*`.
The demo guest owns one completed and two upcoming reservations.

---

## 11. Roadmap

| Phase | PRs | Theme | Highlights |
| --- | --- | --- | --- |
| **1 — Foundation** | 1–25 | Monorepo, data layer, auth, design system | Complete: 7 models, JWT auth + RBAC, Zod validation, error handling, idempotent seed, React 19 scaffold, editorial tokens, Axios client, auth context, route guards, UI primitives |
| **2 — Guest & Host Experiences** | 26–50 | Public site, booking flow, host tools | Menu & rooms pages, availability search, reservation wizard with pre-order, account & booking management, waitlist, reviews, event inquiries, host floor plan and arrival flow |
| **3 — Admin Operations & Analytics** | 51–75 | Back-office control | Admin dashboard, menu/table/user management, reservation & event pipelines, review moderation, occupancy and revenue charts with Recharts |
| **4 — Polish, Testing & Deployment** | 76–100 | Production readiness | Component/API tests, accessibility pass, performance and code-splitting, SEO, CI, Docker/Render deployment, monitoring |

---

## 12. Definition of done (per PR)

- [ ] One logical change on a `feature/<name>` branch off `main`
- [ ] `npm run lint` clean (server and client)
- [ ] `npm run build` succeeds when client code changes
- [ ] Behaviour verified locally (API smoke test, seed idempotency, or build)
- [ ] `PROGRESS.md` updated at phase boundaries
- [ ] PR merged with `--merge`, branch deleted

## 13. Phase 1 verification log

| Check | Result |
| --- | --- |
| `npm run lint -w server` | clean |
| `npm run lint -w client` | clean |
| `npm run build -w client` | succeeds (code-split vendor chunks) |
| MongoDB connection + graceful shutdown | verified (`ping`, retry, clean SIGINT exit) |
| `npm run seed -w server` (first run, empty DB) | 3 users, 16 tables, 40 menu items, 9 reservations, 5 reviews created |
| `npm run seed -w server` (second run) | 0 created, all updated, totals unchanged — idempotent |
| Indexes | `unique_active_table_slot` and `one_review_per_reservation` present with partial filters |
| Server boot on `:5100` + `GET /api/health` | 200 `{ status: "success", service: "ambra-api" }` |
| Auth smoke test | register 201 (role forced guest), login 200, `/me` via cookie and Bearer, PATCH `/me`, duplicate → 409, bad password → 401, validation → 400, unknown route → 404, logout 200 |
| Seeded admin login | 200 via `POST /api/auth/login` with `admin@ambra.restaurant` |
