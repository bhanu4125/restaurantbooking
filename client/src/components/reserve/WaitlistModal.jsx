import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Clock, Sparkles, Users } from 'lucide-react';
import Modal from '../ui/Modal.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import api from '../../services/api.js';
import { queryKeys } from '../../services/queryKeys.js';

const WAITLIST_ZONES = [
  'Intimate Dining',
  'Private Events',
  'Curated Wine Cellar',
  'Seasonal Outdoor Terrace',
];

/**
 * Smart Waitlist Modal — surfaces when a slot or room is full, lets guests
 * join POST /api/waitlist, and displays live queue position via Socket.IO +
 * TanStack Query.
 */
export default function WaitlistModal({
  isOpen,
  onClose,
  date,
  timeSlot,
  timeSlotLabel,
  partySize = 2,
  initialZone = 'Intimate Dining',
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const resolvedInitialZone = WAITLIST_ZONES.includes(initialZone)
    ? initialZone
    : 'Intimate Dining';

  const [zone, setZone] = useState(resolvedInitialZone);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [joinedEntry, setJoinedEntry] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setZone(resolvedInitialZone);
      setJoinedEntry(null);
      setErrorMsg('');
    }
  }, [isOpen, resolvedInitialZone]);

  useEffect(() => {
    if (user) {
      setGuestName((prev) => prev || user.name || '');
      setGuestEmail((prev) => prev || user.email || '');
      setGuestPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  const { data: livePosition } = useQuery({
    queryKey: [...queryKeys.waitlist, joinedEntry?._id],
    queryFn: async () => {
      const response = await api.get(`/waitlist/${joinedEntry._id}/position`);
      return response.data?.data ?? null;
    },
    enabled: Boolean(isOpen && joinedEntry?._id),
    refetchInterval: 30_000,
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMsg('');

    if (!guestName.trim() || !guestEmail.trim()) {
      setErrorMsg('Please enter your name and email address.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post('/waitlist', {
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim(),
        guestPhone: guestPhone.trim(),
        date,
        timeSlot,
        partySize: Number(partySize),
        zone,
        notes: notes.trim(),
      });

      const entry = response.data?.data?.entry;
      const position = response.data?.data?.position;
      setJoinedEntry({ ...entry, position });
      queryClient.invalidateQueries({ queryKey: queryKeys.waitlist });

      toast({
        variant: 'success',
        title: 'Added to live waitlist',
        description: position
          ? `You are #${position} in the queue for ${timeSlotLabel || timeSlot}.`
          : 'We will notify you the moment a table opens.',
      });
    } catch (err) {
      const message = err?.message || 'Unable to join waitlist. Please try again.';
      setErrorMsg(message);
      toast({
        variant: 'error',
        title: 'Waitlist request failed',
        description: message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const displayPosition = livePosition?.position ?? joinedEntry?.position ?? 1;
  const displayStatus = livePosition?.entry?.status ?? joinedEntry?.status ?? 'waiting';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      title={joinedEntry ? 'On the Waitlist' : 'Join the Live Waitlist'}
      description={
        joinedEntry
          ? 'Your queue position updates automatically as tables open.'
          : `${date} · ${timeSlotLabel || timeSlot} · ${partySize} ${partySize === 1 ? 'Guest' : 'Guests'}`
      }
    >
      {joinedEntry ? (
        <div className="space-y-5">
          <div className="rounded-2xl border border-burgundy/20 bg-burgundy-soft/50 p-6 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-burgundy" aria-hidden="true" />
            <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.2em] text-burgundy">
              Live Queue Position
            </p>
            <p className="mt-1 font-display text-5xl text-ink">#{displayPosition}</p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Status: {displayStatus}
            </p>
          </div>

          <p className="text-center text-xs leading-relaxed text-ink-muted">
            If a table in <span className="font-semibold text-ink">{zone}</span> opens for{' '}
            <span className="font-semibold text-ink">{timeSlotLabel || timeSlot}</span>, our host
            team will notify <span className="font-semibold text-ink">{joinedEntry.guestEmail}</span>.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-full bg-burgundy px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-burgundy-dark"
          >
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 rounded-xl bg-cream-deep/70 px-4 py-3 text-xs font-semibold text-ink">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
              {timeSlotLabel || timeSlot}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
              {partySize} {partySize === 1 ? 'Guest' : 'Guests'}
            </span>
          </div>

          <div>
            <label htmlFor="wl-zone" className="ambra-label">
              Preferred Room
            </label>
            <select
              id="wl-zone"
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              className="ambra-input"
            >
              {WAITLIST_ZONES.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="wl-name" className="ambra-label">
                Full Name
              </label>
              <input
                id="wl-name"
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Elena Rossi"
                className="ambra-input"
                required
              />
            </div>
            <div>
              <label htmlFor="wl-email" className="ambra-label">
                Email
              </label>
              <input
                id="wl-email"
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="elena@example.com"
                className="ambra-input"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="wl-phone" className="ambra-label">
              Phone (Optional)
            </label>
            <input
              id="wl-phone"
              type="tel"
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
              placeholder="+39 055 ..."
              className="ambra-input"
            />
          </div>

          <div>
            <label htmlFor="wl-notes" className="ambra-label">
              Notes (Optional)
            </label>
            <input
              id="wl-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Flexible by +/- 30 mins..."
              className="ambra-input"
            />
          </div>

          {errorMsg && (
            <p role="alert" className="rounded-xl bg-burgundy-soft px-4 py-2.5 text-xs font-semibold text-burgundy">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-burgundy-dark disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Joining Queue…' : 'Join Live Waitlist'}
          </button>
        </form>
      )}
    </Modal>
  );
}
