import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { UserPlus } from 'lucide-react';
import Modal from '../ui/Modal.jsx';
import { useToast } from '../../hooks/useToast.js';
import api from '../../services/api.js';
import { queryKeys } from '../../services/queryKeys.js';

const getNearestSlot = () => {
  const now = new Date();
  const hour = Math.max(9, Math.min(22, now.getHours()));
  const min = now.getMinutes() >= 30 ? '30' : '00';
  return `${String(hour).padStart(2, '0')}:${min}`;
};

/**
 * Walk-In Quick Booking Modal for hosts to immediately assign an available
 * table and seat walk-in guests.
 */
export default function WalkInModal({ isOpen, onClose }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('walkin@ambra.restaurant');
  const [partySize, setPartySize] = useState(2);
  const [tableId, setTableId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { data: tables = [] } = useQuery({
    queryKey: queryKeys.tables,
    queryFn: async () => {
      const response = await api.get('/tables');
      return response.data?.data?.tables ?? [];
    },
    enabled: isOpen,
    staleTime: 15_000,
  });

  const availableTables = useMemo(
    () =>
      tables.filter(
        (t) => t.status === 'available' && t.capacity >= Number(partySize),
      ),
    [tables, partySize],
  );

  const resolvedTableId =
    availableTables.some((t) => t._id === tableId)
      ? tableId
      : availableTables[0]?._id || '';

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!resolvedTableId) {
      setErrorMsg('No available tables match this party size.');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      const createRes = await api.post('/reservations', {
        tableId: resolvedTableId,
        date: today,
        timeSlot: getNearestSlot(),
        partySize: Number(partySize),
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim() || 'walkin@ambra.restaurant',
        occasion: 'Walk-In',
      });

      const reservation = createRes.data?.data?.reservation;
      if (reservation?._id) {
        await api.patch(`/reservations/${reservation._id}/status`, { status: 'seated' });
      }

      queryClient.invalidateQueries({ queryKey: queryKeys.reservations });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables });
      queryClient.invalidateQueries({ queryKey: queryKeys.availability });

      toast({
        variant: 'success',
        title: 'Walk-in seated',
        description: `${guestName.trim()} (${reservation?.confirmationCode || 'Walk-In'}) assigned and seated.`,
      });

      setGuestName('');
      onClose();
    } catch (err) {
      const msg = err?.message || 'Unable to seat walk-in party.';
      setErrorMsg(msg);
      toast({ variant: 'error', title: 'Walk-in failed', description: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      title="Seat Walk-In Guest"
      description="Assign an available table immediately for today's service."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="wi-name" className="ambra-label">
              Guest Name
            </label>
            <input
              id="wi-name"
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Walk-in party name"
              className="ambra-input"
              required
            />
          </div>
          <div>
            <label htmlFor="wi-party" className="ambra-label">
              Party Size
            </label>
            <input
              id="wi-party"
              type="number"
              min={1}
              max={12}
              value={partySize}
              onChange={(e) => setPartySize(Number(e.target.value))}
              className="ambra-input"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="wi-email" className="ambra-label">
            Contact Email (Optional)
          </label>
          <input
            id="wi-email"
            type="email"
            value={guestEmail}
            onChange={(e) => setGuestEmail(e.target.value)}
            className="ambra-input"
          />
        </div>

        <div>
          <label htmlFor="wi-table" className="ambra-label">
            Assign Available Table
          </label>
          <select
            id="wi-table"
            value={resolvedTableId}
            onChange={(e) => setTableId(e.target.value)}
            className="ambra-input"
            disabled={availableTables.length === 0}
          >
            {availableTables.length === 0 ? (
              <option value="">No available tables for {partySize} guests</option>
            ) : (
              availableTables.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.tableNumber} · {t.zone} (seats {t.capacity})
                </option>
              ))
            )}
          </select>
        </div>

        {errorMsg && (
          <p role="alert" className="rounded-xl bg-burgundy-soft px-4 py-2.5 text-xs font-semibold text-burgundy">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || !resolvedTableId}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-burgundy-dark disabled:opacity-50"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          {submitting ? 'Seating…' : 'Assign & Seat Walk-In'}
        </button>
      </form>
    </Modal>
  );
}
