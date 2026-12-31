import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';
import EditorialImage from '../ui/EditorialImage.jsx';
import { media } from '../../data/media.js';

const CARD_CLASSES =
  'group absolute inset-x-4 bottom-4 flex items-center gap-3.5 rounded-2xl bg-white/95 p-4 text-left shadow-editorial backdrop-blur transition duration-200 hover:bg-white sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[336px] sm:gap-4 sm:p-5 lg:bottom-8 lg:left-8';

/**
 * Hero media — full-width rounded photograph of the sunlit dining room with a
 * white reservation card anchored bottom-left. Clicking the card (or the hero
 * CTA above) opens the booking flow.
 */
export default function HeroMedia({ onReserve }) {
  const cardContent = (
    <>
      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-burgundy text-cream sm:h-12 sm:w-12">
        <CalendarDays className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-sans text-sm font-extrabold tracking-[0.01em] text-ink sm:text-base">
          Make a Reservation
        </span>
        <span className="mt-0.5 block text-[11px] font-semibold tracking-[0.04em] text-ink-muted sm:text-xs">
          Mon - Sun &middot; 09:00 AM - 11:00 PM
        </span>
      </span>
      <ArrowUpRight
        className="h-4 w-4 shrink-0 text-ink-soft transition duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-burgundy"
        aria-hidden="true"
      />
    </>
  );

  return (
    <section className="bg-cream" aria-label="AMBRA dining room">
      <div className="ambra-shell pb-16 sm:pb-20 lg:pb-24">
        <div className="relative">
          <div className="relative h-[52vh] min-h-[320px] w-full overflow-hidden rounded-[1.75rem] sm:h-[58vh] sm:min-h-[420px] sm:rounded-[2.5rem] lg:h-[62vh] lg:max-h-[640px]">
            <EditorialImage
              src={media.hero.diningRoom.src}
              alt={media.hero.diningRoom.alt}
              className="h-full w-full object-cover"
              loading="eager"
              decoding="async"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-ink/35 via-ink/0 to-ink/5"
              aria-hidden="true"
            />
          </div>

          {onReserve ? (
            <button type="button" onClick={onReserve} className={CARD_CLASSES}>
              {cardContent}
            </button>
          ) : (
            <Link to="/account" className={CARD_CLASSES}>
              {cardContent}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
