import { Route, Routes } from 'react-router-dom';
import AdminRoute from './components/routing/AdminRoute.jsx';
import ProtectedRoute from './components/routing/ProtectedRoute.jsx';
import RouteMetaManager from './components/routing/RouteMetaManager.jsx';
import ErrorBoundary from './components/ui/ErrorBoundary.jsx';
import { QuickReserveProvider } from './context/QuickReserveContext.jsx';
import { useRealtimeTables } from './hooks/useRealtimeTables.js';
import AccountPage from './pages/AccountPage.jsx';
import BookingConfirmationPage from './pages/BookingConfirmationPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import EventsPage from './pages/EventsPage.jsx';
import GalleryPage from './pages/GalleryPage.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ManageBookingPage from './pages/ManageBookingPage.jsx';
import MenuPage from './pages/MenuPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import PlaceholderPage from './pages/PlaceholderPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ReservePage from './pages/ReservePage.jsx';
import StoryPage from './pages/StoryPage.jsx';
import StyleguidePage from './pages/StyleguidePage.jsx';

export default function App() {
  // Bridge Socket.IO broadcasts (table / reservation / waitlist) into TanStack Query.
  useRealtimeTables();

  return (
    <ErrorBoundary>
      <QuickReserveProvider>
        <RouteMetaManager />
        <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/menu" element={<MenuPage />} />
      <Route path="/story" element={<StoryPage />} />
      <Route path="/gallery" element={<GalleryPage />} />
      <Route path="/events" element={<EventsPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/reserve" element={<ReservePage />} />
      <Route path="/reservation-confirmed" element={<BookingConfirmationPage />} />
      <Route path="/manage-booking" element={<ManageBookingPage />} />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/account" element={<AccountPage />} />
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

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </QuickReserveProvider>
    </ErrorBoundary>
  );
}
