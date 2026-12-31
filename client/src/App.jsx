import { lazy, Suspense, useCallback } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import AdminRoute from './components/routing/AdminRoute.jsx';
import ProtectedRoute from './components/routing/ProtectedRoute.jsx';
import RouteLoader from './components/routing/RouteLoader.jsx';
import RouteMetaManager from './components/routing/RouteMetaManager.jsx';
import ErrorBoundary from './components/ui/ErrorBoundary.jsx';
import { QuickReserveProvider } from './context/QuickReserveContext.jsx';
import { useRealtimeTables } from './hooks/useRealtimeTables.js';
import { useToast } from './hooks/useToast.js';
import HomePage from './pages/HomePage.jsx';

const MenuPage = lazy(() => import('./pages/MenuPage.jsx'));
const ReservePage = lazy(() => import('./pages/ReservePage.jsx'));
const BookingConfirmationPage = lazy(() => import('./pages/BookingConfirmationPage.jsx'));
const ManageBookingPage = lazy(() => import('./pages/ManageBookingPage.jsx'));
const StoryPage = lazy(() => import('./pages/StoryPage.jsx'));
const GalleryPage = lazy(() => import('./pages/GalleryPage.jsx'));
const EventsPage = lazy(() => import('./pages/EventsPage.jsx'));
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'));
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const RegisterPage = lazy(() => import('./pages/RegisterPage.jsx'));
const AccountPage = lazy(() => import('./pages/AccountPage.jsx'));
const StyleguidePage = lazy(() => import('./pages/StyleguidePage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));

const AdminLayout = lazy(() => import('./components/admin/AdminLayout.jsx'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage.jsx'));
const AdminFloorPage = lazy(() => import('./pages/admin/AdminFloorPage.jsx'));
const AdminReservationsPage = lazy(() => import('./pages/admin/AdminReservationsPage.jsx'));
const AdminWaitlistPage = lazy(() => import('./pages/admin/AdminWaitlistPage.jsx'));
const AdminMenuPage = lazy(() => import('./pages/admin/AdminMenuPage.jsx'));
const AdminInquiriesPage = lazy(() => import('./pages/admin/AdminInquiriesPage.jsx'));
const AdminAnalyticsPage = lazy(() => import('./pages/admin/AdminAnalyticsPage.jsx'));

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
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/reserve" element={<ReservePage />} />
            <Route path="/reservation-confirmed" element={<BookingConfirmationPage />} />
            <Route path="/manage-booking" element={<ManageBookingPage />} />
            <Route path="/story" element={<StoryPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/contact" element={<ContactPage />} />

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
        </Suspense>
      </QuickReserveProvider>
    </ErrorBoundary>
  );
}
