import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Drawer from '../ui/Drawer.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import api from '../../services/api.js';
import { queryKeys } from '../../services/queryKeys.js';
import { cn } from '../../utils/cn.js';

const ZONES = [
  'All Rooms',
  'Intimate Dining',
  'Private Events',
  'Curated Wine Cellar',
  'Seasonal Outdoor Terrace',
];

const getTodayIso = () => new Date().toISOString().slice(0, 10);

/**
 * Quick-book slide-over drawer triggered from the landing page Hero CTA,
 * floating reservation card, or Environment zone highlights.
 */
export default function QuickBookDrawer({ isOpen, onClose, initialZone = 'All Rooms' }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [date, setDate] = useState(getTodayIso);
  const [partySize, setPartySize] = useState(2);
  const [zone, setZone] = useState(initialZone || 'All Rooms');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [selectedTableId, setSelectedTableId] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [occasion, setOccasion] = useState('');
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setZone(initialZone || 'All Rooms');
      setConfirmed(null);
      setErrorMessage('');
    }
  }, [isOpen, initialZone]);

  useEffect(() => {
    if (user) {
      setGuestName((prev) => prev || user.name || '');
      setGuestEmail((prev) => prev || user.email || '');
      setGuestPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  const queryParams = useMemo(() => {
    const params = { date, partySize };
    if (zone && zone !== 'All Rooms') {
      params.zone = zone;
    }
    return params;
  }, [date, partySize, zone]);

  const { data: availability, isLoading: isCheckingAvailability } = useQuery({
    queryKey: [...queryKeys.availability, queryParams],
    queryFn: async () => {
      const response = await api.get('/availability', { params: queryParams });
      return response.data?.data?.availability ?? null;
    },
    enabled: isOpen,
    staleTime: 30_000,
  });

  const availableSlots = useMemo(
    () => (availability?.slots || []).filter((slot) => slot.available),
    [availability],
  );

  // Keep selectedSlot / selectedTableId valid as availability updates
  useEffect(() => {
    if (!availableSlots.length) {
      setSelectedSlot('');
      setSelectedTableId('');
      return;
    }
    const current = availableSlots.find((slot) => slot.timeSlot === selectedSlot);
    const activeSlot = current || availableSlots[0];
    if (!current) {
      setSelectedSlot(activeSlot.timeSlot);
    }
    const tables = activeSlot.availableTables || [];
    if (!tables.some((table) => table._id === selectedTableId)) {
      setSelectedTableId(tables[0]?._id || '');
    }
  }, [availableSlots, selectedSlot, selectedTableId]);

  const activeSlotObj = useMemo(
    () => availableSlots.find((slot) => slot.timeSlot === selectedSlot) || null,
    [availableSlots, selectedSlot],
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!selectedSlot || !selectedTableId) {
      setErrorMessage('Please choose an available seating time and table.');
      return;
    }
    if (!guestName.trim() || !guestEmail.trim()) {
      setErrorMessage('Please enter your name and email address.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post('/reservations', {
        tableId: selectedTableId,
        date,
        timeSlot: selectedSlot,
        partySize: Number(partySize),
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim(),
        guestPhone: guestPhone.trim(),
        occasion: occasion.trim(),
        dietaryNotes: dietaryNotes.trim(),
      });

      const reservation = response.data?.data?.reservation;
      setConfirmed(reservation);

      queryClient.invalidateQueries({ queryKey: queryKeys.availability });
      queryClient.invalidateQueries({ queryKey: queryKeys.reservations });

      toast({
        variant: 'success',
        title: 'Table reserved',
        description: reservation?.confirmationCode
          ? `Confirmation code ${reservation.confirmationCode}`
          : 'Your table at AMBRA is confirmed.',
      });
    } catch (err) {
      const message = err?.message || 'Could not complete reservation. Please try again.';
      setErrorMessage(message);
      toast({
        variant: 'error',
        title: 'Reservation unsuccessful',
        description: message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      side="right"
      size="lg"
      title={confirmed ? 'Reservation Confirmed' : 'Reserve a Table'}
      description={
        confirmed
          ? 'We look forward to welcoming you at AMBRA.'
          : 'Live seating availability · Mon – Sun, 09:00 AM – 11:00 PM'
      }
    >
      {confirmed ? (
        <div className="space-y-6 py-2">
          <div className="rounded-2xl border border-burgundy/20 bg-burgundy-soft/50 p-6">
            <div className="flex items-center gap-3 text-burgundy">
              <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
              <span className="text-xs font-bold uppercase tracking-[0.2em]">
                Confirmed Seating
              </span>
            </div>

            <p className="mt-4 font-display text-4xl tracking-[0.06em] text-ink">
              {confirmed.confirmationCode}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Present this code upon arrival or use it to manage your booking.
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-hairline pt-5 text-sm">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
                  Date
                </dt>
                <dd className="mt-1 font-semibold text-ink">
                  {confirmed.date ? String(confirmed.date).slice(0, 10) : date}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
                  Time
                </dt>
                <dd className="mt-1 font-semibold text-ink">
                  {activeSlotObj?.label || confirmed.timeSlot}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
                  Party Size
                </dt>
                <dd className="mt-1 font-semibold text-ink">
                  {confirmed.partySize} {confirmed.partySize === 1 ? 'Guest' : 'Guests'}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
                  Guest
                </dt>
                <dd className="mt-1 font-semibold text-ink">{confirmed.guestName}</dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to="/menu"
              onClick={onClose}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-hairline bg-white px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-ink transition hover:border-burgundy hover:text-burgundy"
            >
              Browse Menu
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/account"
              onClick={onClose}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-burgundy px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-burgundy-dark"
            >
              My Bookings
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Step 1: Date, Party, Zone */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="qb-date" className="ambra-label flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                Date
              </label>
              <input
                id="qb-date"
                type="date"
                min={getTodayIso()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="ambra-input"
                required
              />
            </div>

            <div>
              <label htmlFor="qb-party" className="ambra-label flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                Guests
              </label>
              <select
                id="qb-party"
                value={partySize}
                onChange={(e) => setPartySize(Number(e.target.value))}
                className="ambra-input"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((count) => (
                  <option key={count} value={count}>
                    {count} {count === 1 ? 'Guest' : 'Guests'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="qb-zone" className="ambra-label flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
              Dining Room
            </label>
            <select
              id="qb-zone"
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              className="ambra-input"
            >
              {ZONES.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>

          {/* Step 2: Live time slots */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="ambra-label mb-0 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                Available Seatings
              </span>
              {!isCheckingAvailability && availability && (
                <span className="text-[11px] font-semibold text-ink-muted">
                  {availableSlots.length} {availableSlots.length === 1 ? 'slot' : 'slots'} open
                </span>
              )}
            </div>

            {isCheckingAvailability ? (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-10 animate-pulse rounded-xl bg-cream-deep"
                    aria-hidden="true"
                  />
                ))}
              </div>
            ) : availableSlots.length === 0 ? (
              <div className="rounded-2xl border border-hairline bg-cream-deep/60 p-4 text-sm text-ink-muted">
                No tables match this combination. Try another room, party size, or date.
              </div>
            ) : (
              <div className="grid max-h-44 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
                {availableSlots.map((slot) => {
                  const isSelected = slot.timeSlot === selectedSlot;
                  return (
                    <button
                      key={slot.timeSlot}
                      type="button"
                      onClick={() => setSelectedSlot(slot.timeSlot)}
                      className={cn(
                        'rounded-xl border px-2.5 py-2 text-xs font-bold transition',
                        isSelected
                          ? 'border-burgundy bg-burgundy text-cream shadow-sm'
                          : 'border-hairline bg-white/80 text-ink hover:border-burgundy/60 hover:text-burgundy',
                      )}
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Step 3: Table selection */}
          {activeSlotObj?.availableTables?.length > 0 && (
            <div>
              <label htmlFor="qb-table" className="ambra-label">
                Preferred Table
              </label>
              <select
                id="qb-table"
                value={selectedTableId}
                onChange={(e) => setSelectedTableId(e.target.value)}
                className="ambra-input"
              >
                {activeSlotObj.availableTables.map((table) => (
                  <option key={table._id} value={table._id}>
                    {table.tableNumber} · {table.zone} (up to {table.capacity})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Step 4: Guest details */}
          <div className="space-y-4 border-t border-hairline pt-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-burgundy">
              Guest Details
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="qb-name" className="ambra-label">
                  Full Name
                </label>
                <input
                  id="qb-name"
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Elena Rossi"
                  className="ambra-input"
                  required
                />
              </div>
              <div>
                <label htmlFor="qb-email" className="ambra-label">
                  Email
                </label>
                <input
                  id="qb-email"
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="elena@example.com"
                  className="ambra-input"
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="qb-phone" className="ambra-label">
                  Phone (Optional)
                </label>
                <input
                  id="qb-phone"
                  type="tel"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+39 055 ..."
                  className="ambra-input"
                />
              </div>
              <div>
                <label htmlFor="qb-occasion" className="ambra-label flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                  Occasion (Optional)
                </label>
                <input
                  id="qb-occasion"
                  type="text"
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  placeholder="Anniversary, Birthday..."
                  className="ambra-input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="qb-dietary" className="ambra-label">
                Dietary Notes (Optional)
              </label>
              <textarea
                id="qb-dietary"
                rows={2}
                value={dietaryNotes}
                onChange={(e) => setDietaryNotes(e.target.value)}
                placeholder="Allergies, wine pairing preferences, quiet corner..."
                className="ambra-input resize-none"
              />
            </div>
          </div>

          {errorMessage && (
            <p role="alert" className="rounded-xl bg-burgundy-soft px-4 py-3 text-xs font-semibold text-burgundy">
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !selectedSlot || !selectedTableId}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-cream shadow-lift transition hover:bg-burgundy-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Confirming Table…' : 'Confirm Reservation'}
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        </form>
      )}
    </Drawer>
  );
}
