import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, Clock, QrCode, RotateCcw, Trash2, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import QrCheckInPass from '../reserve/QrCheckInPass.jsx';
import Badge from '../ui/Badge.jsx';
import Modal from '../ui/Modal.jsx';
import RecoveryBanner from '../ui/RecoveryBanner.jsx';
import { useToast } from '../../hooks/useToast.js';
import api from '../../services/api.js';
import { queryKeys } from '../../services/queryKeys.js';

const STATUS_BADGE = {
  confirmed: 'success',
  pending: 'warning',
  seated: 'burgundy',
  completed: 'neutral',
  cancelled: 'danger',
  'no-show': 'danger',
};

/**
 * My Reservations tab inside Customer Portal (/account) — upcoming bookings
 * with QR pass modal, past bookings, and one-click "Re-book Favorite Table".
 */
export default function MyReservationsTab({ onLeaveReview }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [qrReservation, setQrReservation] = useState(null);
  const [mutationError, setMutationError] = useState('');

  const myQueryKey = useMemo(() => [...queryKeys.reservations, 'my'], []);

  const { data: reservations = [], isLoading, isError, refetch } = useQuery({
    queryKey: myQueryKey,
    queryFn: async () => {
      const response = await api.get('/reservations/my');
      return response.data?.data?.reservations ?? [];
    },
    staleTime: 30_000,
  });

  const cancelMutation = useMutation({
    mutationFn: (reservation) => api.delete(`/reservations/${reservation._id}`),
    onMutate: async (reservation) => {
      setMutationError('');
      await queryClient.cancelQueries({ queryKey: myQueryKey });
      const previous = queryClient.getQueryData(myQueryKey);
      queryClient.setQueryData(myQueryKey, (old = []) =>
        old.map((item) =>
          item._id === reservation._id ? { ...item, status: 'cancelled' } : item,
        ),
      );
      return { previous };
    },
    onError: (err, _reservation, context) => {
      if (context?.previous) {
        queryClient.setQueryData(myQueryKey, context.previous);
      }
      const message = err?.message || 'Unable to cancel this reservation.';
      setMutationError(message);
      toast({
        variant: 'error',
        title: 'Cancellation failed',
        description: message,
      });
    },
    onSuccess: (_data, reservation) => {
      toast({
        variant: 'success',
        title: 'Reservation cancelled',
        description: `${reservation.confirmationCode} has been released.`,
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reservations });
      queryClient.invalidateQueries({ queryKey: queryKeys.availability });
    },
  });

  const { upcoming, past } = useMemo(() => {
    const up = [];
    const pa = [];
    reservations.forEach((res) => {
      if (['pending', 'confirmed', 'seated'].includes(res.status)) {
        up.push(res);
      } else {
        pa.push(res);
      }
    });
    return { upcoming: up, past: pa };
  }, [reservations]);

  const handleCancel = (reservation) => {
    cancelMutation.mutate(reservation);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="h-32 animate-pulse rounded-2xl bg-cream-deep" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="ambra-card p-8 text-center">
        <p className="text-sm text-ink-muted">Unable to load your reservations.</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-full bg-burgundy px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-cream"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <RecoveryBanner
        title="Cancellation Interrupted"
        message={mutationError}
        onDismiss={() => setMutationError('')}
      />

      {/* Upcoming */}
      <section>
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-3xl uppercase text-ink">Upcoming Seatings</h2>
          <Link
            to="/reserve"
            className="rounded-full bg-burgundy px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-cream transition hover:bg-burgundy-dark"
          >
            New Reservation
          </Link>
        </div>

        {upcoming.length === 0 ? (
          <div className="ambra-card mt-4 p-8 text-center">
            <p className="text-sm text-ink-muted">You have no upcoming reservations.</p>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {upcoming.map((res) => {
              const table = res.tableId && typeof res.tableId === 'object' ? res.tableId : null;
              return (
                <article key={res._id} className="ambra-card flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-display text-2xl tracking-[0.04em] text-burgundy">
                        {res.confirmationCode}
                      </span>
                      <Badge variant={STATUS_BADGE[res.status] || 'neutral'} dot>
                        {res.status}
                      </Badge>
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-3 text-xs text-ink-muted">
                      <div className="flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                        <span className="font-semibold text-ink">
                          {String(res.date || '').slice(0, 10)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                        <span className="font-semibold text-ink">{res.timeSlot}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                        <span>
                          {res.partySize} {res.partySize === 1 ? 'Guest' : 'Guests'}
                        </span>
                      </div>
                      {table && (
                        <div className="truncate font-semibold text-ink">
                          {table.tableNumber} &middot; {table.zone}
                        </div>
                      )}
                    </dl>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2.5 border-t border-hairline pt-4">
                    <button
                      type="button"
                      onClick={() => setQrReservation(res)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-cream transition hover:bg-burgundy-dark"
                    >
                      <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                      QR Pass
                    </button>

                    <button
                      type="button"
                      disabled={cancelMutation.isPending && cancelMutation.variables?._id === res._id}
                      onClick={() => handleCancel(res)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted transition hover:border-burgundy hover:text-burgundy disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {cancelMutation.isPending && cancelMutation.variables?._id === res._id
                        ? 'Cancelling…'
                        : 'Cancel'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Past */}
      <section className="border-t border-hairline pt-8">
        <h2 className="font-display text-3xl uppercase text-ink">Past Evenings</h2>

        {past.length === 0 ? (
          <p className="mt-3 text-sm text-ink-muted">No past reservations recorded yet.</p>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {past.map((res) => {
              const table = res.tableId && typeof res.tableId === 'object' ? res.tableId : null;
              const rebookHref = table?.zone
                ? `/reserve?zone=${encodeURIComponent(table.zone)}`
                : '/reserve';
              return (
                <article key={res._id} className="ambra-card flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-display text-xl text-ink">{res.confirmationCode}</span>
                      <Badge variant={STATUS_BADGE[res.status] || 'neutral'}>
                        {res.status}
                      </Badge>
                    </div>
                    <p className="mt-2 text-xs text-ink-muted">
                      {String(res.date || '').slice(0, 10)} &middot; {res.timeSlot} &middot;{' '}
                      {res.partySize} {res.partySize === 1 ? 'Guest' : 'Guests'}
                      {table ? ` · ${table.tableNumber} (${table.zone})` : ''}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2.5 border-t border-hairline pt-4">
                    <Link
                      to={rebookHref}
                      className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-ink transition hover:border-burgundy hover:text-burgundy"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Re-book Favorite Table
                    </Link>

                    {res.status === 'completed' && onLeaveReview && (
                      <button
                        type="button"
                        onClick={() => onLeaveReview(res)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-burgundy-soft px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-burgundy transition hover:bg-burgundy hover:text-cream"
                      >
                        Leave Verified Review
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <Modal
        isOpen={Boolean(qrReservation)}
        onClose={() => setQrReservation(null)}
        size="md"
        title="Your Check-In Pass"
        description={qrReservation ? `Reservation ${qrReservation.confirmationCode}` : ''}
      >
        {qrReservation && (
          <QrCheckInPass
            confirmationCode={qrReservation.confirmationCode}
            date={qrReservation.date}
            timeSlot={qrReservation.timeSlot}
            partySize={qrReservation.partySize}
            guestName={qrReservation.guestName}
          />
        )}
      </Modal>
    </div>
  );
}
