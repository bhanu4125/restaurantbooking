import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import EditorialImage from '../ui/EditorialImage.jsx';
import { media } from '../../data/media.js';

/**
 * Hand-drawn basil leaf accent tucked beside the inline dining pill.
 */
function BasilLeaf({ className = '' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M7 55C6.5 35 20 13 57 7c2.5 33-12 51-41 51-3.5 0-6.8-1-9-3Z"
        fill="#4E7A46"
      />
      <path
        d="M7 55C19 41 33 27 54 10"
        fill="none"
        stroke="#E4EDD6"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M22 41c2.4-8.5 8.8-15 17.6-19.4M31.5 33.2c6.2.2 10.6 2.3 14 6.4M20.6 45.4c-4.2-1.8-7.4-4.8-9.6-8.8"
        fill="none"
        stroke="#E4EDD6"
        strokeWidth="1.7"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
}

/**
 * Hero top row — massive condensed uppercase headline on the left with an
 * inline rounded dining photo + basil leaf accent, and the editorial tagline
 * with the burgundy "Reserve a Table" pill on the right.
 */
export default function HeroTop({ onReserve }) {
  const ctaClasses =
    'group inline-flex w-full items-center justify-center gap-3 rounded-full bg-burgundy px-7 py-3.5 text-sm font-bold tracking-[0.02em] text-cream shadow-lift transition-colors duration-200 hover:bg-burgundy-dark sm:w-auto';

  return (
    <section className="relative overflow-hidden bg-cream">
      <div className="ambra-shell pb-9 pt-8 sm:pb-11 sm:pt-12 lg:pb-12 lg:pt-14">
        <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_340px]">
          <h1 className="font-display text-[clamp(2.85rem,11vw,8.4rem)] uppercase leading-[0.86] tracking-[0.005em] text-ink">
            <span className="block">Where every</span>
            <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-x-4">
              <span>Bite</span>
              <span className="relative inline-flex h-[0.64em] w-[1.62em] shrink-0 overflow-hidden rounded-full border-[0.065em] border-cream shadow-card ring-1 ring-ink/10">
                <EditorialImage
                  src={media.hero.pill.src}
                  alt={media.hero.pill.alt}
                  className="h-full w-full object-cover"
                  loading="eager"
                  decoding="async"
                />
              </span>
              <BasilLeaf className="h-[0.56em] w-[0.56em] shrink-0 -rotate-[18deg] drop-shadow-sm" />
            </span>
            <span className="mt-1 block">Becomes a</span>
            <span className="block">Memory.</span>
          </h1>

          <div className="max-w-md lg:pb-2">
            <p className="ambra-eyebrow">Florence &middot; Est. 2026</p>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-muted sm:text-base">
              A warm Italian dining room where seasonal produce, slow evenings and quiet
              theatre meet at the table.
            </p>

            <div className="mt-7">
              {onReserve ? (
                <button type="button" onClick={onReserve} className={ctaClasses}>
                  Reserve a Table
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              ) : (
                <Link to="/account" className={ctaClasses}>
                  Reserve a Table
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              )}
            </div>

            <p className="mt-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-ink-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-burgundy" aria-hidden="true" />
              Open daily &middot; 09:00 AM &ndash; 11:00 PM
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
