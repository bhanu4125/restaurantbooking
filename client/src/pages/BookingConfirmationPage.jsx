import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import Footer from '../components/landing/Footer.jsx';
import Navbar from '../components/landing/Navbar.jsx';
import QrCheckInPass from '../components/reserve/QrCheckInPass.jsx';

/**
 * Booking Confirmation Page (/reservation-confirmed) with AMB-XXXX code,
 * QR check-in pass, and .ics calendar export.
 */
export default function BookingConfirmationPage() {
  const { state } = useLocation();
  const reservation = state?.reservation || null;
  const table = state?.table || reservation?.tableId || null;
  const timeSlotLabel = state?.timeSlotLabel || reservation?.timeSlot || '7:30 PM';

  const tableLabel =
    table && typeof table === 'object'
      ? `${table.tableNumber} (${table.zone})`
      : '';

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      <main className="ambra-shell py-14 sm:py-20">
        <div className="mx-auto max-w-2xl">
          <div className="text-center">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-burgundy-soft text-burgundy">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </span>
            <p className="ambra-eyebrow mt-4">Reservation Confirmed</p>
            <h1 className="mt-3 font-display text-[clamp(2.5rem,5vw,4.4rem)] uppercase leading-[0.9] text-ink">
              Your Table Awaits.
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
              A confirmation has been recorded for{' '}
              <span className="font-semibold text-ink">
                {reservation?.guestEmail || 'your email'}
              </span>
              . Keep your code and QR pass handy for arrival.
            </p>
          </div>

          <div className="mt-10">
            <QrCheckInPass
              confirmationCode={reservation?.confirmationCode || 'AMB-DEMO'}
              date={reservation?.date || new Date().toISOString().slice(0, 10)}
              timeSlot={reservation?.timeSlot || '19:30'}
              timeSlotLabel={timeSlotLabel}
              partySize={reservation?.partySize || 2}
              guestName={reservation?.guestName || 'Valued Guest'}
              tableLabel={tableLabel}
            />
          </div>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/manage-booking"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-hairline bg-white px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-ink transition hover:border-burgundy hover:text-burgundy"
            >
              Manage Booking
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/menu"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-burgundy px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-burgundy-dark"
            >
              Explore the Menu
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
