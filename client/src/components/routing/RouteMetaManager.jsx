import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ROUTE_TITLES = {
  '/': 'AMBRA · Fine Dining & Table Reservations',
  '/menu': 'The Menu · AMBRA Ristorante',
  '/reserve': 'Reserve a Table · AMBRA Ristorante',
  '/reservation-confirmed': 'Reservation Confirmed · AMBRA Ristorante',
  '/manage-booking': 'Manage Booking · AMBRA Ristorante',
  '/story': 'Our Story · AMBRA Ristorante',
  '/gallery': 'Gallery · AMBRA Ristorante',
  '/events': 'Private Dining & Events · AMBRA Ristorante',
  '/contact': 'Contact & Location · AMBRA Ristorante',
  '/login': 'Sign In · AMBRA Ristorante',
  '/register': 'Create Account · AMBRA Ristorante',
  '/account': 'Your Table · AMBRA Ristorante',
  '/admin': 'Admin Atelier · AMBRA Ristorante',
  '/styleguide': 'Design System · AMBRA Ristorante',
};

/**
 * Updates document.title per route and restores scroll-to-top on navigation
 * (deferring when a hash anchor is targeted).
 */
export default function RouteMetaManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    document.title = ROUTE_TITLES[pathname] || 'AMBRA Ristorante';
  }, [pathname]);

  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname, hash]);

  return null;
}
