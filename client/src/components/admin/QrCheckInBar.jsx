import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, QrCode, Search, Users } from 'lucide-react';
import Badge from '../ui/Badge.jsx';
import { useToast } from '../../hooks/useToast.js';
import api from '../../services/api.js';
import { queryKeys } from '../../services/queryKeys.js';

const parseCodeInput = (raw) => {
  const trimmed = raw.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed?.code) return String(parsed.code).toUpperCase();
    } catch {
      // Fall through to raw string
    }
  }
  return trimmed.toUpperCase();
};

/**
 * QR & Confirmation Code Check-In Bar for /admin/floor — searches by
 * AMB-XXXX code (or pasted QR JSON payload) and seats the guest in one click.
 */
export default function QrCheckInBar({ onCheckedIn }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [seating, setSeating] = useState(false);
  const [foundReservation, setFoundReservation] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSearch = async (event) => {
    event.preventDefault();
    const code = parseCodeInput(query);
    if (!code) return;

    setSearching(true);
    setErrorMsg('');
    setFoundReservation(null);

    try {
      const response = await api.get('/reservations', { params: { search: code, limit: 5 } });
      const list = response.data?.data?.reservations ?? [];
      const match =
        list.find((r) => r.confirmationCode?.toUpperCase() === code) || list[0] || null;

      if (!match) {
        setErrorMsg(`No reservation found matching "${code}".`);
      } else {
        setFoundReservation(match);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to search reservations.');
    } finally {
      setSearching(false);
    }
  };

  const handleCheckIn = async () => {
    if (!foundReservation) return;
    setSeating(true);
    try {
      const response = await api.patch(`/reservations/${foundReservation._id}/status`, {
        status: 'seated',
      });
      const updated = response.data?.data?.reservation ?? { ...foundReservation, status: 'seated' };
      setFoundReservation(updated);
      queryClient.invalidateQueries({ queryKey: queryKeys.reservations });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables });
      queryClient.invalidateQueries({ queryKey: queryKeys.availability });

      const tableId =
        typeof updated.tableId === 'object' ? updated.tableId?._id : updated.tableId;
      if (tableId) onCheckedIn?.(tableId);

      toast({
        variant: 'success',
        title: 'Guest checked in',
        description: `${updated.guestName} (${updated.confirmationCode}) is now seated.`,
      });
    } catch (err) {
      toast({
        variant: 'error',
        title: 'Check-in failed',
        description: err?.message || 'Could not update reservation status.',
      });
    } finally {
      setSeating(false);
    }
  };

  const tableObj =
    foundReservation?.tableId && typeof foundReservation.tableId === 'object'
      ? foundReservation.tableId
      : null;

  return (
    <div className="ambra-card p-5">
      <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <QrCode
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-burgundy"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Scan QR payload or enter confirmation code (e.g. AMB-2001)…"
            aria-label="Confirmation code or QR check-in search"
            className="ambra-input pl-11"
          />
        </div>
        <button
          type="submit"
          disabled={searching || !query.trim()}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-burgundy px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-cream transition hover:bg-burgundy-dark disabled:opacity-50"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          {searching ? 'Finding…' : 'Find Booking'}
        </button>
      </form>

      {errorMsg && (
        <p role="alert" className="mt-3 text-xs font-semibold text-burgundy">
          {errorMsg}
        </p>
      )}

      {foundReservation && (
        <div className="mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-hairline bg-cream-deep/55 p-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-display text-2xl text-burgundy">
                {foundReservation.confirmationCode}
              </span>
              <Badge variant={foundReservation.status === 'seated' ? 'burgundy' : 'success'} dot>
                {foundReservation.status}
              </Badge>
            </div>
            <p className="mt-1 text-sm font-semibold text-ink">
              {foundReservation.guestName} &middot;{' '}
              <span className="inline-flex items-center gap-1 font-normal text-ink-muted">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                {foundReservation.partySize}
              </span>{' '}
              &middot; {String(foundReservation.date || '').slice(0, 10)} at{' '}
              {foundReservation.timeSlot}
              {tableObj ? ` · ${tableObj.tableNumber} (${tableObj.zone})` : ''}
            </p>
          </div>

          {['pending', 'confirmed'].includes(foundReservation.status) && (
            <button
              type="button"
              disabled={seating}
              onClick={handleCheckIn}
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-burgundy px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-cream transition hover:bg-burgundy-dark disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {seating ? 'Seating…' : 'Check In & Seat'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
