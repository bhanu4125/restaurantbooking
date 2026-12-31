# AMBRA — Build Progress

Luxury fine-dining Restaurant Reservation & Table Management System.
Target: **100 commits / 100 PRs across 4 phases** · quality bar: **7+/10**.

## Status

| Phase | Scope | PRs | Status |
| --- | --- | --- | --- |
| Phase 1 | Foundation: monorepo, database, auth, validation, errors, seed, client scaffold, UI primitives | 0 / 25 | 🚧 In progress |
| Phase 2 | Guest & host experiences (coming next) | 0 / 25 | ⏳ Pending |
| Phase 3 | Admin operations & analytics (coming next) | 0 / 25 | ⏳ Pending |
| Phase 4 | Polish, testing, performance, deployment (coming next) | 0 / 25 | ⏳ Pending |
| **Total** | | **0 / 100** | |

## Phase 1 — Foundation (PRs 1–25)

- [x] 01. Initialize root workspace, `.gitignore`, `.env.example`, and `PROGRESS.md`
- [ ] 02. Scaffold Express ES Module server
- [ ] 03. MongoDB connection manager with graceful shutdown and retry logic
- [ ] 04. Security middleware (helmet, cors, rate limit, cookies, request logger)
- [ ] 05. `AppError` and global error-handling middleware
- [ ] 06. `User` Mongoose model
- [ ] 07. `Table` Mongoose model
- [ ] 08. `MenuItem` Mongoose model
- [ ] 09. `Reservation` Mongoose model
- [ ] 10. `Waitlist` Mongoose model
- [ ] 11. `Review` Mongoose model
- [ ] 12. `EventInquiry` Mongoose model
- [ ] 13. JWT utility (access token, HTTP-only cookie, Bearer extraction)
- [ ] 14. `protect` and `restrictTo(...roles)` middleware
- [ ] 15. Zod validation schemas and `validate(schema)` middleware
- [ ] 16. Auth service & controller
- [ ] 17. `/api/auth` routes with rate limiting
- [ ] 18. Idempotent seed script
- [ ] 19. React 19 + Vite frontend scaffold
- [ ] 20. AMBRA editorial design tokens
- [ ] 21. Axios API client
- [ ] 22. `AuthContext` and `useAuth`
- [ ] 23. `ProtectedRoute` and `AdminRoute`
- [ ] 24. UI primitives (`Button`, `Badge`, `Modal`, `Drawer`, `Toast`)
- [ ] 25. `SPEC.md` and Phase 1 verification

## Conventions

- **Branches:** `feature/<short-name>` → PR → merge commit into `main`.
- **Commits:** imperative, concise, one logical change per PR.
- **Stack:** MongoDB · Express 5 (ESM) · React 19 + Vite · Node 20+.
- **Design language:** warm editorial luxury — cream `#FAF8F5`, burgundy `#7A1C1C`, charcoal `#181615`, hairline `#E5DFD5`, display type `Anton`, body type `Plus Jakarta Sans`.
