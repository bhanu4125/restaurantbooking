import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Sparkles, Star } from 'lucide-react';
import Modal from '../ui/Modal.jsx';
import { useToast } from '../../hooks/useToast.js';
import api from '../../services/api.js';
import { queryKeys } from '../../services/queryKeys.js';
import { cn } from '../../utils/cn.js';

/**
 * Verified Review Submission Modal — attached to completed reservations in
 * /account, posting to POST /api/reviews and invalidating homepage review stats.
 */
export default function VerifiedReviewModal({ reservation, onClose }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!reservation) return;
    if (quote.trim().length < 10) {
      setErrorMsg('Please share at least 10 characters about your evening.');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    try {
      await api.post('/reviews', {
        reservationId: reservation._id,
        rating,
        quote: quote.trim(),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.reviews });
      toast({
        variant: 'success',
        title: 'Thank you for your review',
        description: 'Your verified guest story has been published.',
      });
      setQuote('');
      onClose();
    } catch (err) {
      const msg = err?.message || 'Unable to submit review.';
      setErrorMsg(msg);
      toast({
        variant: 'error',
        title: 'Review failed',
        description: msg,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(reservation)}
      onClose={onClose}
      size="md"
      title="Share Your Evening"
      description={
        reservation
          ? `Verified review for reservation ${reservation.confirmationCode}`
          : ''
      }
    >
      {reservation && (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <span className="ambra-label">Your Rating</span>
            <div className="mt-2 flex items-center gap-2" role="radiogroup" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((value) => {
                const active = value <= rating;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                    onClick={() => setRating(value)}
                    className={cn(
                      'inline-flex h-10 w-10 items-center justify-center rounded-full border transition',
                      active
                        ? 'border-burgundy bg-burgundy-soft text-burgundy'
                        : 'border-hairline bg-white text-ink-soft hover:border-burgundy/40',
                    )}
                  >
                    <Star
                      className={cn('h-5 w-5', active && 'fill-current')}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="review-quote" className="ambra-label">
              Your Experience
            </label>
            <textarea
              id="review-quote"
              rows={4}
              minLength={10}
              maxLength={1000}
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              placeholder="How was the pacing, the cellar pairing, and your table?"
              className="ambra-input resize-none"
              required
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
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-burgundy-dark disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Publishing…' : 'Publish Verified Review'}
          </button>
        </form>
      )}
    </Modal>
  );
}
