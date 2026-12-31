import { useCallback } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import AdminLayout from './components/admin/AdminLayout.jsx';
import AdminRoute from './components/routing/AdminRoute.jsx';
import ProtectedRoute from './components/routing/ProtectedRoute.jsx';
import RouteMetaManager from './components/routing/RouteMetaManager.jsx';
import ErrorBoundary from './components/ui/ErrorBoundary.jsx';
import { QuickReserveProvider } from './context/QuickReserveContext.jsx';
import { useRealtimeTables } from './hooks/useRealtimeTables.js';
import { useToast } from './hooks/useToast.js';
import AccountPage from './pages/AccountPage.jsx';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage.jsx';
import AdminDashboardPage from './pages/admin/AdminDashboardPage.jsx';
import AdminFloorPage from './pages/admin/AdminFloorPage.jsx';
import AdminInquiriesPage from './pages/admin/AdminInquiriesPage.jsx';
import AdminMenuPage from './pages/admin/AdminMenuPage.jsx';
import AdminReservationsPage from './pages/admin/AdminReservationsPage.jsx';
import AdminWaitlistPage from './pages/admin/AdminWaitlistPage.jsx';
import BookingConfirmationPage from './pages/BookingConfirmationPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import EventsPage from './pages/EventsPage.jsx';
import GalleryPage from './pages/GalleryPage.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ManageBookingPage from './pages/ManageBookingPage.jsx';
import MenuPage from './pages/MenuPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ReservePage from './pages/ReservePage.jsx';
import StoryPage from './pages/StoryPage.jsx';
import StyleguidePage from './pages/StyleguidePage.jsx';

export default function App() {
  const { toast } = useToast();
  const { pathname } = useLocation();

  const handleRealtimeEvent = useCallback(
    (eventName, payload) => {
      if (pathname === '/reserve' && eventName === 'reservation:created') {
        toast({
          variant: 'warning',
          title: 'Floor plan updated',
          description: 'A table was just reserved — live availability has refreshed.',
        });
      } else if (pathname === '/reserve' && eventName === 'table:updated') {
        toast({
          variant: 'info',
          title: 'Table status updated',
          description: payload?.tableNumber
            ? `Table ${payload.tableNumber} status is now ${payload.status}.`
            : 'Floor plan availability refreshed.',
        });
      } else if (eventName === 'waitlist:updated' && payload?.status === 'notified') {
        toast({
          variant: 'info',
          title: 'Waitlist opening',
          description: 'A waitlisted party was just notified of an open table.',
        });
      }
    },
    [pathname, toast],
  );

  // Bridge Socket.IO broadcasts (table / reservation / waitlist) into TanStack Query & toasts.
  useRealtimeTables({ onEvent: handleRealtimeEvent });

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
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="floor" element={<AdminFloorPage />} />
              <Route path="reservations" element={<AdminReservationsPage />} />
              <Route path="waitlist" element={<AdminWaitlistPage />} />
              <Route path="menu" element={<AdminMenuPage />} />
              <Route path="inquiries" element={<AdminInquiriesPage />} />
              <Route path="analytics" element={<AdminAnalyticsPage />} />
            </Route>
          </Route>

      <Route path="/styleguide" element={<StyleguidePage />} />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </QuickReserveProvider>
    </ErrorBoundary>
  );
}
