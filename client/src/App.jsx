import { motion } from 'framer-motion';
import { CalendarDays, Clock3, MapPin, ShieldCheck, UserRound, Wine } from 'lucide-react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import AdminRoute from './components/routing/AdminRoute.jsx';
import ProtectedRoute from './components/routing/ProtectedRoute.jsx';
import { useAuth } from './hooks/useAuth.js';
import { useRealtimeTables } from './hooks/useRealtimeTables.js';
import PlaceholderPage from './pages/PlaceholderPage.jsx';
import StyleguidePage from './pages/StyleguidePage.jsx';

const rooms = [
  {
    index: '01',
    name: 'Intimate Dining',
    copy: 'Velvet booths and candlelit corners composed for two to four guests.',
  },
  {
    index: '02',
    name: 'Private Events',
    copy: 'A walnut-lined salon with grand tables for milestone evenings.',
  },
  {
    index: '03',
    name: 'Curated Wine Cellar',
    copy: 'Reserve vintages, sommelier pairings and oak-wrapped alcoves.',
  },
  {
    index: '04',
    name: 'Seasonal Outdoor Terrace',
    copy: 'Olive trees, a retractable awning and long dusky dinners.',
  },
];

function HomePage() {
  const { isAuthenticated, isAdmin, user } = useAuth();

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="border-b border-hairline bg-cream/90 backdrop-blur">
        <div className="ambra-shell flex h-20 items-center justify-between gap-4">
          <Link to="/" className="flex items-baseline gap-2.5" aria-label="AMBRA home">
            <span className="font-display text-3xl leading-none tracking-[0.08em] text-burgundy">AMBRA</span>
            <span className="hidden text-[10px] font-bold uppercase tracking-editorial text-ink-muted sm:inline">
              Ristorante
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-4" aria-label="Primary">
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold uppercase tracking-[0.16em] text-ink-muted transition hover:text-burgundy sm:inline-flex"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Admin
                  </Link>
                )}
                <Link
                  to="/account"
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold uppercase tracking-[0.16em] text-ink-muted transition hover:text-burgundy"
                >
                  <UserRound className="h-4 w-4" aria-hidden="true" />
                  {user?.name?.split(' ')[0] || 'Account'}
                </Link>
              </>
            ) : (
              <Link
                to="/login"
                className="rounded-full px-3 py-2 text-xs font-bold uppercase tracking-[0.16em] text-ink-muted transition hover:text-burgundy"
              >
                Sign in
              </Link>
            )}

            <Link
              to="/account"
              className="inline-flex items-center gap-2 rounded-full bg-burgundy px-5 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-cream transition hover:bg-burgundy-dark"
            >
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              Reserve
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="ambra-grain relative overflow-hidden">
          <div className="ambra-shell grid gap-14 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-24">
            <div>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="ambra-eyebrow"
              >
                Fine Dining · Wine Cellar · Seasonal Terrace
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.08 }}
                className="mt-5 font-display text-[clamp(4.75rem,13vw,10.5rem)] leading-[0.86] tracking-[0.01em] text-ink"
              >
                AMBRA
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.16 }}
                className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted"
              >
                Four distinctive rooms. Sixteen tables. A seasonal menu shaped by fire, patience and
                quiet precision. Reserve your evening, pre-order signature dishes and let us compose
                the rest.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.24 }}
                className="mt-9 flex flex-wrap items-center gap-4"
              >
                <Link
                  to="/account"
                  className="inline-flex items-center gap-2 rounded-full bg-burgundy px-7 py-3.5 text-sm font-bold text-cream shadow-lift transition hover:bg-burgundy-dark"
                >
                  <CalendarDays className="h-4 w-4" aria-hidden="true" />
                  Reserve a table
                </Link>
                <span className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted">
                  <MapPin className="h-4 w-4 text-burgundy" aria-hidden="true" />
                  12 Via del Sole · Open Tuesday to Sunday
                </span>
              </motion.div>
            </div>

            {/* Editorial seating card */}
            <motion.aside
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="relative"
            >
              <div
                className="absolute -right-4 -top-4 hidden h-28 w-28 rounded-full border border-gold/50 sm:block"
                aria-hidden="true"
              />
              <div className="ambra-card overflow-hidden p-3">
                <div className="flex aspect-[4/5] flex-col justify-between rounded-xl bg-ink p-7 text-cream">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-editorial text-gold-soft">
                      Tonight&apos;s seating
                    </span>
                    <Wine className="h-5 w-5 text-gold" aria-hidden="true" />
                  </div>

                  <div>
                    <p className="font-display text-5xl leading-none sm:text-6xl">17:00 — 22:00</p>
                    <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/70">
                      Sixteen tables across four rooms — or one grand private salon for the
                      evenings you will remember.
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-cream/15 pt-4 text-[10px] font-bold uppercase tracking-[0.22em] text-cream/55">
                    <span className="inline-flex items-center gap-2">
                      <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                      Seatings every 30 min
                    </span>
                    <span className="text-gold-soft">Est. 2026</span>
                  </div>
                </div>
              </div>
            </motion.aside>
          </div>
        </section>

        {/* Rooms */}
        <section className="border-t border-hairline bg-cream-deep/55">
          <div className="ambra-shell py-14">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="ambra-eyebrow">The Rooms</p>
                <h2 className="mt-2 text-3xl text-ink sm:text-4xl">Choose the mood of your evening.</h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-ink-muted">
                Every room has its own rhythm, pour and view. Our hosts will guide you to the table
                that fits the occasion.
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {rooms.map((room) => (
                <article key={room.name} className="ambra-card flex h-full flex-col p-6">
                  <span className="font-display text-2xl text-burgundy">{room.index}</span>
                  <div className="ambra-rule my-4" />
                  <h3 className="font-sans text-base font-bold tracking-normal text-ink">{room.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{room.copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-hairline">
        <div className="ambra-shell flex flex-col justify-between gap-2 py-7 text-xs text-ink-muted sm:flex-row">
          <span>© {new Date().getFullYear()} AMBRA Ristorante. All rights reserved.</span>
          <span className="font-bold uppercase tracking-[0.24em] text-burgundy">AMBRA</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  // Bridge Socket.IO broadcasts (table / reservation / waitlist) into TanStack Query.
  useRealtimeTables();

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route
        path="/login"
        element={(
          <PlaceholderPage
            eyebrow="Members' Entrance"
            title="Sign in"
            description="The full sign-in and registration experience arrives with the guest pages in Phase 2. The API endpoints behind it are already live and rate-limited."
          />
        )}
      />

      <Route element={<ProtectedRoute />}>
        <Route
          path="/account"
          element={(
            <PlaceholderPage
              eyebrow="Guest Account"
              title="Your table"
              description="Profile details, reservation history and pre-orders will live here once the guest pages land in Phase 2."
            />
          )}
        />
      </Route>

      <Route element={<AdminRoute />}>
        <Route
          path="/admin"
          element={(
            <PlaceholderPage
              eyebrow="Admin Atelier"
              title="Operations"
              description="Floor plan, reservations, menu and analytics dashboards arrive in Phases 3 and 4."
            />
          )}
        />
      </Route>

      <Route path="/styleguide" element={<StyleguidePage />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
