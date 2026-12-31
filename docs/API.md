# AMBRA — REST & Socket.IO API Reference

Base URL: `http://localhost:5100/api`
Content-Type: `application/json`

---

## Response Envelopes

### Success
```json
{
  "status": "success",
  "data": { }
}
```

### Error (4xx `fail` / 5xx `error`)
```json
{
  "status": "fail",
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "errors": [{ "field": "email", "message": "Enter a valid email address" }]
}
```

---

## Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new guest account (always forces `role: "guest"`). Returns `201` + JWT + `ambra_token` HTTP-only cookie. |
| `POST` | `/api/auth/login` | Public | Authenticate with `email` & `password`. Returns `200` + JWT + cookie. |
| `POST` | `/api/auth/logout` | Public | Clear the `ambra_token` cookie. |
| `GET` | `/api/auth/me` | Protected | Return the current authenticated user. |
| `PATCH` | `/api/auth/me` | Protected | Update `name`, `phone`, `avatarUrl`, or `dietaryPreferences`. |

---

## Availability & Tables (`/api/availability`, `/api/tables`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/availability` | Public | Query `?date=YYYY-MM-DD&partySize=2&zone=...&timeSlot=...` for 09:00–23:00 slot availability. |
| `GET` | `/api/tables` | Public | List active tables (supports `zone`, `status`, `minCapacity`). |
| `GET` | `/api/tables/floor-plan` | Public | Floor plan layout grouped by zone. |
| `PATCH` | `/api/tables/:id/status` | Host / Admin | Update live table status (`available`, `occupied`, `reserved`, `cleaning`, `out_of_service`). Emits `table:updated`. |
| `PATCH` | `/api/tables/:id` | Admin | Update table metadata/coordinates. |

---

## Reservations (`/api/reservations`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/reservations/availability` | Public | Alias for `/api/availability`. |
| `GET` | `/api/reservations/lookup` | Public | Self-service lookup by `?confirmationCode=AMB-XXXX&email=...`. |
| `GET` | `/api/reservations/my` | Protected | Signed-in guest's reservations (also `/my-bookings`). |
| `POST` | `/api/reservations` | Public / Optional Auth | Create reservation with atomic double-booking guard. Emits `reservation:created`. |
| `GET` | `/api/reservations` | Host / Admin | List/filter reservations (`date`, `status`, `search`). |
| `GET` | `/api/reservations/:id` | Protected | Fetch single reservation (owner or staff). |
| `PATCH` | `/api/reservations/:id` | Protected | Reschedule date/timeSlot/table or update notes/pre-orders. |
| `DELETE` | `/api/reservations/:id` | Protected | Cancel reservation and release table slot. |
| `PATCH` | `/api/reservations/:id/status` | Host / Admin | Transition status (`pending`, `confirmed`, `seated`, `completed`, `cancelled`, `no-show`). |

---

## Menu (`/api/menu`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/menu` | Public | Filter by `category`, `signature`, `available`, `dietary`, `search`. |
| `GET` | `/api/menu/:id` | Public | Get single menu item. |
| `POST` | `/api/menu` | Admin | Create dish. |
| `PATCH` | `/api/menu/:id` | Admin | Update dish details, `isSignature`, or `isAvailable`. |
| `DELETE` | `/api/menu/:id` | Admin | Remove dish. |

---

## Waitlist (`/api/waitlist`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/waitlist` | Public / Optional Auth | Join waitlist queue for a date, slot, partySize, and zone. |
| `GET` | `/api/waitlist/:id/position` | Public | Live queue position and estimated wait. |
| `GET` | `/api/waitlist/my` | Protected | Guest's waitlist entries. |
| `GET` | `/api/waitlist` | Host / Admin | List all waitlist entries. |
| `PATCH` | `/api/waitlist/:id/status` | Host / Admin | Update status (`waiting`, `notified`, `seated`, `expired`, `cancelled`). |
| `POST` | `/api/waitlist/:id/promote` | Host / Admin | Promote waitlist entry into a confirmed reservation. |

---

## Reviews, Events, Newsletter & Analytics

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/reviews` | Public | List reviews + `stats` (`averageRating`, `totalReviews`). |
| `POST` | `/api/reviews` | Protected | Submit verified review for a completed reservation. |
| `PATCH` | `/api/reviews/:id` | Admin | Toggle `isFeatured` moderation flag. |
| `DELETE` | `/api/reviews/:id` | Admin | Delete review. |
| `POST` | `/api/events` | Public | Submit private dining / event inquiry. |
| `GET` | `/api/events` | Host / Admin | List event inquiries. |
| `PATCH` | `/api/events/:id/status` | Admin | Update inquiry pipeline status (`new`, `contacted`, `touring`, `confirmed`, `closed`). |
| `POST` | `/api/newsletter/subscribe` | Public | Subscribe email to AMBRA journal. |
| `GET` | `/api/admin/analytics` | Admin | Returns `analytics` (`summary`, `dailyCovers`, `peakHours`, `zoneOccupancy`, `topDishes`). |

---

## Socket.IO Events

Connect to `http://localhost:5100` (proxied in dev via Vite `/socket.io`):

- `table:updated` — emitted when a table's live status changes.
- `reservation:created` — emitted when a new booking is created or promoted.
- `reservation:updated` — emitted when a booking is rescheduled, cancelled, or status-changed.
- `waitlist:updated` — emitted when a waitlist entry joins, is notified, or is promoted.
