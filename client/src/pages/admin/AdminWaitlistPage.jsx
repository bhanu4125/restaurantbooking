import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCircle2, Clock, Users } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import { useToast } from '../../hooks/useToast.js';
import api from '../../services/api.js';
import { queryKeys } from '../../services/queryKeys.js';

const STATUS_BADGE = {
  waiting: 'warning',
  notified: 'burgundy',
  seated: 'success',
  expired: 'neutral',
  cancelled: 'danger',
};

/**
 * Waitlist Queue Manager (/admin/waitlist) — live queue with one-click
 * "Notify Guest" and "Promote to Table" actions.
 */
export default function AdminWaitlistPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: entries = [], isLoading } = useQuery({
    queryKey: [...queryKeys.waitlist, 'admin'],
    queryFn: async () => {
      const response = await api.get('/waitlist', { params: { limit: 100 } });
      return response.data?.data?.entries ?? [];
    },
    staleTime: 15_000,
  });

  const notifyMutation = useMutation({
    mutationFn: (id) => api.patch(`/waitlist/${id}/status`, { status: 'notified' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.waitlist });
      toast({
        variant: 'info',
        title: 'Guest notified',
        description: 'Waitlist party has been alerted of an opening.',
      });
    },
    onError: (err) => {
      toast({
        variant: 'error',
        title: 'Notification failed',
        description: err?.message || 'Unable to notify waitlist guest.',
      });
    },
  });

  const promoteMutation = useMutation({
    mutationFn: (id) => api.post(`/waitlist/${id}/promote`, {}),
    onSuccess: (response) => {
      const code = response.data?.data?.reservation?.confirmationCode;
      queryClient.invalidateQueries({ queryKey: queryKeys.waitlist });
      queryClient.invalidateQueries({ queryKey: queryKeys.reservations });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables });
      queryClient.invalidateQueries({ queryKey: queryKeys.availability });
      toast({
        variant: 'success',
        title: 'Promoted to reservation',
        description: code ? `Reservation ${code} created.` : 'Guest promoted to table.',
      });
    },
    onError: (err) => {
      toast({
        variant: 'error',
        title: 'Promotion failed',
        description: err?.message || 'No matching table is available for this slot.',
      });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="ambra-eyebrow">Live Queue</p>
        <h1 className="mt-1 font-display text-4xl uppercase text-ink">Waitlist Manager</h1>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-cream-deep" />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <div className="ambra-card p-10 text-center text-sm text-ink-muted">
          The waitlist queue is currently empty.
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry, idx) => {
            const canAct = ['waiting', 'notified'].includes(entry.status);
            return (
              <article
                key={entry._id}
                className="ambra-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-4">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream-deep font-display text-xl text-burgundy">
                    #{idx + 1}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-display text-2xl text-ink">{entry.guestName}</h2>
                      <Badge variant={STATUS_BADGE[entry.status] || 'neutral'} dot>
                        {entry.status}
                      </Badge>
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                        {entry.partySize} guests
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                        {String(entry.date || '').slice(0, 10)} &middot; {entry.timeSlot}
                      </span>
                      <span>{entry.zone}</span>
                      <span>{entry.guestEmail}</span>
                    </p>
                  </div>
                </div>

                {canAct && (
                  <div className="flex flex-wrap gap-2">
                    {entry.status === 'waiting' && (
                      <button
                        type="button"
                        disabled={notifyMutation.isPending}
                        onClick={() => notifyMutation.mutate(entry._id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-ink transition hover:border-burgundy hover:text-burgundy disabled:opacity-50"
                      >
                        <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                        Notify Guest
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={promoteMutation.isPending}
                      onClick={() => promoteMutation.mutate(entry._id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-cream transition hover:bg-burgundy-dark disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Promote to Table
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
