import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { BadgeCheck, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import api from '../../services/api.js';
import { queryKeys } from '../../services/queryKeys.js';
import EditorialImage from '../ui/EditorialImage.jsx';
import { media } from '../../data/media.js';

const STAR_INDEXES = Array.from({ length: 5 });
const EASE = [0.22, 1, 0.36, 1];

/**
 * Static mirror of the seeded guest reviews so the card is never empty while
 * the live request resolves (or if the API is offline).
 */
const FALLBACK_REVIEWS = [
  {
    _id: 'fallback-1',
    guestName: 'Elena Rossi',
    rating: 5,
    quote:
      'From the first pour of champagne to the final soufflé, AMBRA felt like a private atelier of flavour. The rack of lamb was flawless.',
    isVerified: true,
  },
  {
    _id: 'fallback-2',
    guestName: 'Marcus Chen',
    rating: 5,
    quote:
      'We hosted eight clients in the Private Events salon and every detail — pacing, pairings, service — was handled with quiet precision.',
    isVerified: true,
  },
  {
    _id: 'fallback-3',
    guestName: 'Priya Nair',
    rating: 5,
    quote:
      'He proposed in the Wine Cellar and the team choreographed the entire evening around us. The scallops and Barolo are still all we talk about.',
    isVerified: true,
  },
];

const FALLBACK_STATS = { averageRating: 4.8, totalReviews: 5 };

const fetchReviews = async () => {
  const response = await api.get('/reviews', { params: { limit: 12 } });
  const payload = response.data?.data ?? {};
  return {
    reviews: Array.isArray(payload.reviews) ? payload.reviews : [],
    stats: payload.stats || null,
  };
};

const getInitials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'A';

function StarRating({ rating = 5, size = 'h-4 w-4' }) {
  const rounded = Math.round(Number(rating) || 0);
  return (
    <span
      className="inline-flex items-center gap-0.5 text-burgundy"
      role="img"
      aria-label={`Rated ${rating} out of 5 stars`}
    >
      {STAR_INDEXES.map((index) => (
        <Star
          key={index}
          className={`${size} ${index < rounded ? 'fill-current' : 'text-hairline'}`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

/**
 * "LOVED BY THOSE WHO DINE WITH US." — full-bleed rounded dining photograph
 * with a floating cream 5-star quote card. Quotes are backed live by
 * /api/reviews and rotate through a manual carousel (arrows, dots).
 */
export default function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.reviews,
    queryFn: fetchReviews,
    staleTime: 2 * 60_000,
  });

  const reviews = data?.reviews?.length ? data.reviews : FALLBACK_REVIEWS;
  const stats = data?.stats || FALLBACK_STATS;
  const safeIndex = activeIndex % reviews.length;
  const activeReview = reviews[safeIndex];

  const goTo = (index) => setActiveIndex((index + reviews.length) % reviews.length);
  const goPrev = () => goTo(safeIndex - 1);
  const goNext = () => goTo(safeIndex + 1);

  const averageRating = Number(stats.averageRating) || 0;
  const totalReviews = stats.totalReviews ?? reviews.length;

  const arrowClasses =
    'inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-cream text-ink transition duration-200 hover:border-burgundy hover:bg-burgundy hover:text-cream';

  return (
    <section id="testimonials" className="scroll-mt-20 border-t border-hairline bg-cream-deep/55">
      <div className="ambra-shell py-16 sm:py-20 lg:py-24">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end lg:gap-12">
          <div className="max-w-3xl">
            <p className="ambra-eyebrow">Guest Stories</p>
            <h2 className="mt-4 font-display text-[clamp(2.6rem,5.6vw,5.2rem)] uppercase leading-[0.9] tracking-[0.005em] text-ink">
              Loved by those who dine with us.
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-3 rounded-full border border-hairline bg-cream px-4 py-2.5 shadow-card lg:mb-1.5">
            <StarRating rating={averageRating} />
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink">
              {averageRating.toFixed(1)}/5
              <span className="ml-1.5 font-semibold normal-case tracking-normal text-ink-muted">
                from {totalReviews} guest{totalReviews === 1 ? '' : 's'}
              </span>
            </p>
          </div>
        </div>

        <div className="relative mt-10 sm:mt-12">
          {/* Full-bleed rounded dining photograph */}
          <div className="relative h-[420px] w-full overflow-hidden rounded-[1.75rem] shadow-card sm:h-[520px] sm:rounded-[2.5rem] lg:h-[620px]">
            <EditorialImage
              src={media.testimonials.dining.src}
              alt={media.testimonials.dining.alt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-ink/45 via-transparent to-transparent"
              aria-hidden="true"
            />

            <div className="absolute left-6 top-6 hidden items-center gap-2 rounded-full bg-cream/90 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-ink backdrop-blur lg:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-burgundy" aria-hidden="true" />
              Evenings at AMBRA
            </div>
          </div>

          {/* Floating cream 5-star quote card */}
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Guest testimonials"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === 'ArrowLeft') {
                event.preventDefault();
                goPrev();
              } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                goNext();
              }
            }}
            className="relative z-10 mx-4 -mt-20 rounded-[1.75rem] border border-white/70 bg-cream p-6 shadow-editorial outline-none sm:mx-8 sm:-mt-24 sm:p-8 lg:absolute lg:right-8 lg:top-1/2 lg:mx-0 lg:mt-0 lg:w-[430px] lg:-translate-y-1/2 lg:p-9 xl:right-10 xl:w-[460px]"
          >
            <div className="flex items-center justify-between gap-3">
              <StarRating rating={activeReview.rating} size="h-[18px] w-[18px]" />
              <span className="inline-flex items-center gap-1.5 rounded-full bg-burgundy-soft px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-burgundy">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Verified diner
              </span>
            </div>

            <div className="mt-5 min-h-[176px] sm:min-h-[168px] lg:min-h-[196px]">
              {isLoading && !data ? (
                <div className="space-y-4 pt-2" aria-hidden="true">
                  <div className="h-5 w-full animate-pulse rounded bg-cream-deep" />
                  <div className="h-5 w-11/12 animate-pulse rounded bg-cream-deep" />
                  <div className="h-5 w-3/4 animate-pulse rounded bg-cream-deep" />
                  <div className="mt-6 flex items-center gap-3 pt-2">
                    <div className="h-11 w-11 animate-pulse rounded-full bg-cream-deep" />
                    <div className="space-y-1.5">
                      <div className="h-3.5 w-28 animate-pulse rounded bg-cream-deep" />
                      <div className="h-2.5 w-20 animate-pulse rounded bg-cream-deep" />
                    </div>
                  </div>
                </div>
              ) : (
                <AnimatePresence mode="wait" initial={false}>
                <motion.figure
                  key={activeReview._id || activeReview.guestName}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.32, ease: EASE }}
                >
                  <span
                    className="block font-display text-5xl leading-[0.6] text-burgundy/35"
                    aria-hidden="true"
                  >
                    &ldquo;
                  </span>
                  <blockquote className="mt-3 font-display text-[1.35rem] leading-snug tracking-[0.01em] text-ink sm:text-[1.5rem]">
                    {activeReview.quote}
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-burgundy text-xs font-bold tracking-[0.06em] text-cream">
                      {getInitials(activeReview.guestName)}
                    </span>
                    <span>
                      <span className="block text-sm font-extrabold text-ink">
                        {activeReview.guestName}
                      </span>
                      <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
                        Dined at AMBRA
                      </span>
                    </span>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between gap-4 border-t border-hairline pt-5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous testimonial"
                  className={arrowClasses}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next testimonial"
                  className={arrowClasses}
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center gap-1.5" role="group" aria-label="Choose testimonial">
                {reviews.map((review, index) => (
                  <button
                    key={review._id || review.guestName}
                    type="button"
                    aria-pressed={index === safeIndex}
                    aria-label={`Show review from ${review.guestName}`}
                    onClick={() => goTo(index)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      index === safeIndex ? 'w-6 bg-burgundy' : 'w-1.5 bg-ink/20 hover:bg-ink/40'
                    }`}
                  />
                ))}
              </div>

              <p className="font-display text-lg leading-none text-ink-muted">
                {String(safeIndex + 1).padStart(2, '0')}
                <span className="text-ink-soft"> / {String(reviews.length).padStart(2, '0')}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
