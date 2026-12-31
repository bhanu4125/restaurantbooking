import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import EnvironmentSection from './components/landing/EnvironmentSection.jsx';
import Footer from './components/landing/Footer.jsx';
import HeroMedia from './components/landing/HeroMedia.jsx';
import HeroTop from './components/landing/HeroTop.jsx';
import Navbar from './components/landing/Navbar.jsx';
import OccasionsCarousel from './components/landing/OccasionsCarousel.jsx';
import SignatureMenu from './components/landing/SignatureMenu.jsx';
import StorySocialProof from './components/landing/StorySocialProof.jsx';
import StoryStatement from './components/landing/StoryStatement.jsx';
import TestimonialsSection from './components/landing/TestimonialsSection.jsx';
import EditorialReveal from './components/ui/EditorialReveal.jsx';
import AdminRoute from './components/routing/AdminRoute.jsx';
import ProtectedRoute from './components/routing/ProtectedRoute.jsx';
import { useRealtimeTables } from './hooks/useRealtimeTables.js';
import MenuPage from './pages/MenuPage.jsx';
import PlaceholderPage from './pages/PlaceholderPage.jsx';
import StyleguidePage from './pages/StyleguidePage.jsx';

function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      <main>
        {/* Hero top row */}
        <EditorialReveal distance={16} duration={0.55} amount={0.05}>
          <HeroTop onReserve={() => navigate('/account')} />
        </EditorialReveal>

        {/* Hero media + floating reservation card */}
        <EditorialReveal delay={0.08} distance={20} amount={0.08}>
          <HeroMedia onReserve={() => navigate('/account')} />
        </EditorialReveal>

        {/* Story — left column: social proof */}
        <section id="our-story" className="bg-cream pb-16 pt-2 sm:pb-20 lg:pb-24">
          <div className="ambra-shell">
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14 xl:gap-20">
              <EditorialReveal distance={22}>
                <StorySocialProof />
              </EditorialReveal>
              <EditorialReveal delay={0.1} distance={22}>
                <StoryStatement />
              </EditorialReveal>
            </div>
          </div>
        </section>

        {/* Signature menu preview — live from /api/menu?signature=true */}
        <EditorialReveal>
          <SignatureMenu />
        </EditorialReveal>

        {/* Interactive rooms bento */}
        <EditorialReveal>
          <EnvironmentSection />
        </EditorialReveal>

        {/* Category carousel → filtered /menu */}
        <EditorialReveal>
          <OccasionsCarousel />
        </EditorialReveal>

        {/* Guest testimonials — live from /api/reviews */}
        <EditorialReveal>
          <TestimonialsSection />
        </EditorialReveal>
      </main>

      <EditorialReveal distance={16}>
        <Footer />
      </EditorialReveal>
    </div>
  );
}

export default function App() {
  // Bridge Socket.IO broadcasts (table / reservation / waitlist) into TanStack Query.
  useRealtimeTables();

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/menu" element={<MenuPage />} />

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
