import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import HeroMedia from './components/landing/HeroMedia.jsx';
import HeroTop from './components/landing/HeroTop.jsx';
import Navbar from './components/landing/Navbar.jsx';
import SignatureMenu from './components/landing/SignatureMenu.jsx';
import StorySocialProof from './components/landing/StorySocialProof.jsx';
import StoryStatement from './components/landing/StoryStatement.jsx';
import AdminRoute from './components/routing/AdminRoute.jsx';
import ProtectedRoute from './components/routing/ProtectedRoute.jsx';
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
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      <main>
        {/* Hero top row */}
        <HeroTop onReserve={() => navigate('/account')} />

        {/* Hero media + floating reservation card */}
        <HeroMedia onReserve={() => navigate('/account')} />

        {/* Story — left column: social proof */}
        <section id="our-story" className="bg-cream pb-16 pt-2 sm:pb-20 lg:pb-24">
          <div className="ambra-shell">
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14 xl:gap-20">
              <StorySocialProof />
              <StoryStatement />
            </div>
          </div>
        </section>

        {/* Signature menu preview — live from /api/menu?signature=true */}
        <SignatureMenu />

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
