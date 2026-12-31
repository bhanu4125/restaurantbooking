import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, Clock, Search, Trash2, Users } from 'lucide-react';
import Footer from '../components/landing/Footer.jsx';
import Navbar from '../components/landing/Navbar.jsx';
import QrCheckInPass from '../components/reserve/QrCheckInPass.jsx';
import Badge from '../components/ui/Badge.jsx';
import Modal from '../components/ui/Modal.jsx';
import { useToast } from '../hooks/useToast.js';
import api from '../services/api.js';
import { queryKeys } from '../services/queryKeys.js';

const getTodayIso = () => new Date().toISOString().slice(0, 10);

const STATUS_BADGE = {
  confirmed: 'success',
  pending: 'warning',
  seated: 'burgundy',
  completed: 'neutral',
  cancelled: 'danger',
  'no-show': 'danger',
};

/**
 * Self-Service Booking Lookup Page (/manage-booking) — lookup by
 * confirmationCode + email to inspect details, reschedule slot/table, or
 * cancel with a confirmation dialog.
 */
export default function ManageBookingPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [searching, setSearching] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [reservation, setReservation] = useState(null);

  // Reschedule state
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [newDate, setNewDate] = useState(getTodayIso);
  const [newTimeSlot, setNewTimeSlot] = useState('');
  const [newTableId, setNewTableId] = useState('');
  const [savingReschedule, setSavingReschedule] = useState(false);

  // Cancel confirmation modal
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const handleLookup = async (event) => {
    event.preventDefault();
    setLookupError('');
    setSearching(true);
    try {
      const response = await api.get('/reservations/lookup', {
        params: {
          confirmationCode: code.trim().toUpperCase(),
          email: email.trim().toLowerCase(),
        },
      });
      const found = response.data?.data?.reservation;
      setReservation(found);
      if (found?.date) {
        setNewDate(String(found.date).slice(0, 10));
      }
      setRescheduleOpen(false);
    } catch (err) {
      setReservation(null);
      setLookupError(err?.message || 'No matching reservation found.');
    } finally {
      setSearching(false);
    }
  };

  const { data: availability, isLoading: loadingAvailability } = useQuery({
    queryKey: [
      ...queryKeys.availability,
      { date: newDate, partySize: reservation?.partySize || 2, mode: 'reschedule' },
    ],
    queryFn: async () => {
      const response = await api.get('/availability', {
        params: { date: newDate, partySize: reservation?.partySize || 2 },
      });
      return response.data?.data?.availability ?? null;
    },
    enabled: Boolean(rescheduleOpen && reservation),
    staleTime: 20_000,
  });

  const openSlots = useMemo(
    () => (availability?.slots || []).filter((slot) => slot.available),
    [availability],
  );

  const selectedSlotObj = useMemo(
    () => openSlots.find((s) => s.timeSlot === newTimeSlot) || openSlots[0] || null,
    [openSlots, newTimeSlot],
  );

  const handleReschedule = async (event) => {
    event.preventDefault();
    if (!reservation || !selectedSlotObj) return;
    const targetTableId = newTableId || selectedSlotObj.availableTables?.[0]?._id;
    if (!targetTableId) return;

    setSavingReschedule(true);
    try {
      const response = await api.patch(`/reservations/${reservation._id}`, {
        date: newDate,
        timeSlot: selectedSlotObj.timeSlot,
        tableId: targetTableId,
      });
      const updated = response.data?.data?.reservation;
      setReservation(updated);
      setRescheduleOpen(false);
      queryClient.invalidateQueries({ queryKey: queryKeys.availability });
      queryClient.invalidateQueries({ queryKey: queryKeys.reservations });
      toast({
        variant: 'success',
        title: 'Reservation rescheduled',
        description: `Updated to ${newDate} at ${selectedSlotObj.label}.`,
      });
    } catch (err) {
      toast({
        variant: 'error',
        title: 'Reschedule failed',
        description: err?.message || 'Unable to reschedule this booking.',
      });
    } finally {
      setSavingReschedule(false);
    }
  };

  const handleCancelReservation = async () => {
    if (!reservation) return;
    setCancelling(true);
    try {
      await api.delete(`/reservations/${reservation._id}`);
      setReservation((prev) => (prev ? { ...prev, status: 'cancelled' } : null));
      setCancelModalOpen(false);
      queryClient.invalidateQueries({ queryKey: queryKeys.availability });
      queryClient.invalidateQueries({ queryKey: queryKeys.reservations });
      toast({
        variant: 'success',
        title: 'Reservation cancelled',
        description: `${reservation.confirmationCode} has been released.`,
      });
    } catch (err) {
      toast({
        variant: 'error',
        title: 'Cancellation failed',
        description: err?.message || 'Sign in or contact concierge to cancel this booking.',
      });
    } finally {
      setCancelling(false);
    }
  };

  const isMutable =
    reservation && ['pending', 'confirmed'].includes(reservation.status);

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      <main className="ambra-shell py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <p className="ambra-eyebrow">Self-Service Concierge</p>
          <h1 className="mt-3 font-display text-[clamp(2.5rem,5vw,4.4rem)] uppercase leading-[0.9] text-ink">
            Manage Your Booking
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            Enter your confirmation code (e.g. <span className="font-semibold text-ink">AMB-2001</span>)
            and the email used at booking to inspect your pass, reschedule, or cancel.
          </p>

          <form onSubmit={handleLookup} className="ambra-card mt-8 p-6 sm:p-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="lookup-code" className="ambra-label">
                  Confirmation Code
                </label>
                <input
                  id="lookup-code"
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="AMB-2001"
                  className="ambra-input uppercase"
                  required
                />
              </div>
              <div>
                <label htmlFor="lookup-email" className="ambra-label">
                  Guest Email
                </label>
                <input
                  id="lookup-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="guest@ambra.restaurant"
                  className="ambra-input"
                  required
                />
              </div>
            </div>

            {lookupError && (
              <p role="alert" className="mt-4 rounded-xl bg-burgundy-soft px-4 py-2.5 text-xs font-semibold text-burgundy">
                {lookupError}
              </p>
            )}

            <button
              type="submit"
              disabled={searching}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-burgundy px-7 py-3 text-xs font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-burgundy-dark disabled:opacity-50"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {searching ? 'Searching…' : 'Find Reservation'}
            </button>
          </form>

          {reservation && (
            <div className="mt-8 space-y-6">
              <div className="ambra-card p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-5">
                  <div>
                    <p className="ambra-eyebrow">Booking Found</p>
                    <h2 className="mt-1 font-display text-3xl text-ink">
                      {reservation.confirmationCode}
                    </h2>
                  </div>
                  <Badge variant={STATUS_BADGE[reservation.status] || 'neutral'} dot>
                    {reservation.status}
                  </Badge>
                </div>

                <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
                      <CalendarDays className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                      Date
                    </dt>
                    <dd className="mt-1 font-semibold text-ink">
                      {String(reservation.date || '').slice(0, 10)}
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
                      <Clock className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                      Seating
                    </dt>
                    <dd className="mt-1 font-semibold text-ink">{reservation.timeSlot}</dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
                      <Users className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                      Party
                    </dt>
                    <dd className="mt-1 font-semibold text-ink">
                      {reservation.partySize} {reservation.partySize === 1 ? 'Guest' : 'Guests'}
                    </dd>
                  </div>
                </dl>

                {isMutable && (
                  <div className="mt-6 flex flex-wrap gap-3 border-t border-hairline pt-5">
                    <button
                      type="button"
                      onClick={() => setRescheduleOpen((prev) => !prev)}
                      className="rounded-full border border-hairline bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-ink transition hover:border-burgundy hover:text-burgundy"
                    >
                      {rescheduleOpen ? 'Close Reschedule' : 'Reschedule Date / Time'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCancelModalOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-burgundy/30 bg-burgundy-soft/50 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-burgundy transition hover:bg-burgundy hover:text-cream"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Cancel Reservation
                    </button>
                  </div>
                )}

                {rescheduleOpen && isMutable && (
                  <form
                    onSubmit={handleReschedule}
                    className="mt-6 space-y-4 rounded-2xl border border-hairline bg-cream-deep/45 p-5"
                  >
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-burgundy">
                      Choose New Seating
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="resched-date" className="ambra-label">
                          New Date
                        </label>
                        <input
                          id="resched-date"
                          type="date"
                          min={getTodayIso()}
                          value={newDate}
                          onChange={(e) => {
                            setNewDate(e.target.value);
                            setNewTimeSlot('');
                            setNewTableId('');
                          }}
                          className="ambra-input"
                          required
                        />
                      </div>

                      <div>
                        <label htmlFor="resched-slot" className="ambra-label">
                          New Time Slot
                        </label>
                        <select
                          id="resched-slot"
                          value={selectedSlotObj?.timeSlot || ''}
                          onChange={(e) => {
                            setNewTimeSlot(e.target.value);
                            setNewTableId('');
                          }}
                          disabled={loadingAvailability || openSlots.length === 0}
                          className="ambra-input"
                        >
                          {openSlots.length === 0 ? (
                            <option value="">No open slots</option>
                          ) : (
                            openSlots.map((slot) => (
                              <option key={slot.timeSlot} value={slot.timeSlot}>
                                {slot.label} ({slot.availableTableCount} open)
                              </option>
                            ))
                          )}
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={savingReschedule || !selectedSlotObj}
                      className="rounded-full bg-burgundy px-6 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-burgundy-dark disabled:opacity-50"
                    >
                      {savingReschedule ? 'Saving…' : 'Save New Seating'}
                    </button>
                  </form>
                )}
              </div>

              {isMutable && (
                <QrCheckInPass
                  confirmationCode={reservation.confirmationCode}
                  date={reservation.date}
                  timeSlot={reservation.timeSlot}
                  partySize={reservation.partySize}
                  guestName={reservation.guestName}
                />
              )}
            </div>
          )}
        </div>
      </main>

      <Modal
        isOpen={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Reservation?"
        description={`This will release ${reservation?.confirmationCode} and free the table for other guests.`}
      >
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setCancelModalOpen(false)}
            className="rounded-full border border-hairline px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-ink"
          >
            Keep Booking
          </button>
          <button
            type="button"
            disabled={cancelling}
            onClick={handleCancelReservation}
            className="rounded-full bg-burgundy px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-cream hover:bg-burgundy-dark disabled:opacity-50"
          >
            {cancelling ? 'Cancelling…' : 'Confirm Cancellation'}
          </button>
        </div>
      </Modal>

      <Footer />
    </div>
  );
}
