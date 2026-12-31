import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Star, Trash2 } from 'lucide-react';
import Badge from '../../components/ui/Badge.jsx';
import { useToast } from '../../hooks/useToast.js';
import api from '../../services/api.js';
import { queryKeys } from '../../services/queryKeys.js';
import { cn } from '../../utils/cn.js';

const EVENT_STATUSES = ['new', 'contacted', 'touring', 'confirmed', 'closed'];

const EVENT_BADGE = {
  new: 'warning',
  contacted: 'neutral',
  touring: 'burgundy',
  confirmed: 'success',
  closed: 'neutral',
};

/**
 * Private Events & Reviews Moderation Panel (/admin/inquiries).
 */
export default function AdminInquiriesPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('events');

  const { data: inquiries = [], isLoading: loadingEvents } = useQuery({
    queryKey: [...queryKeys.events, 'admin'],
    queryFn: async () => {
      const response = await api.get('/events', { params: { limit: 100 } });
      return response.data?.data?.inquiries ?? [];
    },
    staleTime: 30_000,
  });

  const { data: reviews = [], isLoading: loadingReviews } = useQuery({
    queryKey: [...queryKeys.reviews, 'admin'],
    queryFn: async () => {
      const response = await api.get('/reviews', { params: { limit: 50 } });
      return response.data?.data?.reviews ?? [];
    },
    staleTime: 30_000,
  });

  const eventStatusMutation = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/events/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.events });
      toast({ variant: 'success', title: 'Inquiry status updated' });
    },
    onError: (err) => {
      toast({ variant: 'error', title: 'Update failed', description: err?.message });
    },
  });

  const toggleFeaturedMutation = useMutation({
    mutationFn: ({ id, isFeatured }) => api.patch(`/reviews/${id}`, { isFeatured }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reviews });
      toast({ variant: 'success', title: 'Review moderation updated' });
    },
    onError: (err) => {
      toast({ variant: 'error', title: 'Update failed', description: err?.message });
    },
  });

  const deleteReviewMutation = useMutation({
    mutationFn: (id) => api.delete(`/reviews/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reviews });
      toast({ variant: 'success', title: 'Review removed' });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="ambra-eyebrow">Hospitality Pipeline</p>
        <h1 className="mt-1 font-display text-4xl uppercase text-ink">
          Events &amp; Reviews Moderation
        </h1>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-hairline pb-4" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'events'}
          onClick={() => setTab('events')}
          className={cn(
            'rounded-full px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] transition',
            tab === 'events'
              ? 'bg-burgundy text-cream'
              : 'border border-hairline bg-white text-ink-muted hover:border-burgundy',
          )}
        >
          Private Events ({inquiries.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'reviews'}
          onClick={() => setTab('reviews')}
          className={cn(
            'rounded-full px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] transition',
            tab === 'reviews'
              ? 'bg-burgundy text-cream'
              : 'border border-hairline bg-white text-ink-muted hover:border-burgundy',
          )}
        >
          Testimonials ({reviews.length})
        </button>
      </div>

      {tab === 'events' ? (
        loadingEvents ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl bg-cream-deep" />
            ))}
          </div>
        ) : inquiries.length === 0 ? (
          <div className="ambra-card p-10 text-center text-sm text-ink-muted">
            No private event inquiries yet.
          </div>
        ) : (
          <div className="space-y-4">
            {inquiries.map((inq) => (
              <article key={inq._id} className="ambra-card p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-display text-2xl text-ink">{inq.name}</h2>
                      <Badge variant={EVENT_BADGE[inq.status] || 'neutral'} dot>
                        {inq.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-ink-muted">
                      {inq.eventType} &middot; {String(inq.eventDate || '').slice(0, 10)} &middot;{' '}
                      {inq.guestCount} guests &middot; {inq.email}
                    </p>
                  </div>

                  <select
                    aria-label={`Status for ${inq.name}`}
                    value={inq.status}
                    onChange={(e) =>
                      eventStatusMutation.mutate({ id: inq._id, status: e.target.value })
                    }
                    className="ambra-input w-40 py-2 text-xs font-bold uppercase"
                  >
                    {EVENT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-ink-muted">{inq.message}</p>
              </article>
            ))}
          </div>
        )
      ) : loadingReviews ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-cream-deep" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((rev) => (
            <article key={rev._id} className="ambra-card flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display text-2xl text-ink">{rev.guestName}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-burgundy">
                    <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    {rev.rating}/5
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">&ldquo;{rev.quote}&rdquo;</p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-hairline pt-4">
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(rev.isFeatured)}
                  onClick={() =>
                    toggleFeaturedMutation.mutate({
                      id: rev._id,
                      isFeatured: !rev.isFeatured,
                    })
                  }
                  className={cn(
                    'rounded-full border px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] transition',
                    rev.isFeatured
                      ? 'border-burgundy bg-burgundy text-cream'
                      : 'border-hairline bg-white text-ink-muted hover:border-burgundy',
                  )}
                >
                  {rev.isFeatured ? 'Featured on Home' : 'Feature on Home'}
                </button>

                <button
                  type="button"
                  onClick={() => deleteReviewMutation.mutate(rev._id)}
                  aria-label={`Delete review by ${rev.guestName}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-white text-ink-muted hover:border-burgundy hover:text-burgundy"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
