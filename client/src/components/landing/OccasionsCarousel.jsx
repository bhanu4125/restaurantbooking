import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import EditorialImage from '../ui/EditorialImage.jsx';
import { media } from '../../data/media.js';

const OCCASIONS = [
  {
    index: '01',
    label: 'Starters',
    caption: 'Small plates, bright beginnings',
    href: '/menu?category=Starters',
    image: media.occasions.categories.starters,
  },
  {
    index: '02',
    label: 'Main Course',
    caption: 'Fire-kissed centrepieces',
    href: '/menu?category=Mains',
    image: media.occasions.categories.mains,
  },
  {
    index: '03',
    label: 'Seafood',
    caption: 'From the morning catch',
    href: '/menu?focus=seafood',
    image: media.occasions.categories.seafood,
  },
  {
    index: '04',
    label: 'Desserts',
    caption: 'Sweet finales, made to order',
    href: '/menu?category=Desserts',
    image: media.occasions.categories.desserts,
  },
  {
    index: '05',
    label: 'Drinks',
    caption: 'Cellar pours & house cocktails',
    href: '/menu?category=Cellar%20%26%20Cocktails',
    image: media.occasions.categories.drinks,
  },
];

const ARROW_BUTTON_CLASSES =
  'inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-cream text-ink transition duration-200 hover:border-burgundy hover:bg-burgundy hover:text-cream disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-ink/15 disabled:hover:bg-cream disabled:hover:text-ink sm:h-12 sm:w-12';

/**
 * "SOMETHING FOR EVERY OCCASION." — horizontal snap carousel of menu
 * categories with circular prev/next arrows. Each rounded-square card deep
 * links into the filtered /menu page.
 */
export default function OccasionsCarousel() {
  const trackRef = useRef(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  const updateArrows = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setCanScrollPrev(track.scrollLeft > 4);
    setCanScrollNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    updateArrows();
    track.addEventListener('scroll', updateArrows, { passive: true });

    const observer = new ResizeObserver(updateArrows);
    observer.observe(track);

    return () => {
      track.removeEventListener('scroll', updateArrows);
      observer.disconnect();
    };
  }, [updateArrows]);

  const scrollByCard = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector('[data-occasion-card]');
    const gap = 20;
    const step = card ? card.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
    track.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <section className="bg-cream">
      <div className="ambra-shell py-16 sm:py-20 lg:py-24">
        <div className="flex items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="ambra-eyebrow">Explore the Menu</p>
            <h2 className="mt-4 font-display text-[clamp(2.6rem,5.6vw,5.2rem)] uppercase leading-[0.9] tracking-[0.005em] text-ink">
              Something for every occasion.
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              disabled={!canScrollPrev}
              aria-label="Previous menu categories"
              className={ARROW_BUTTON_CLASSES}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              disabled={!canScrollNext}
              aria-label="Next menu categories"
              className={ARROW_BUTTON_CLASSES}
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          role="group"
          aria-label="Menu categories carousel"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft') {
              event.preventDefault();
              scrollByCard(-1);
            } else if (event.key === 'ArrowRight') {
              event.preventDefault();
              scrollByCard(1);
            }
          }}
          className="no-scrollbar -mx-5 mt-9 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 outline-none sm:-mx-8 sm:gap-5 sm:px-8 lg:mx-0 lg:px-0"
        >
          {OCCASIONS.map((occasion) => (
            <Link
              key={occasion.label}
              to={occasion.href}
              data-occasion-card
              aria-label={`${occasion.label} — view dishes`}
              className="group relative aspect-square w-[74vw] max-w-[272px] shrink-0 snap-start overflow-hidden rounded-[1.75rem] bg-ink shadow-card sm:w-[280px] sm:max-w-none sm:rounded-[2rem] lg:w-[304px]"
            >
              <EditorialImage
                src={occasion.image.src}
                alt={occasion.image.alt}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent"
                aria-hidden="true"
              />

              <span className="absolute left-5 top-5 rounded-full bg-cream/90 px-3 py-1 text-[10px] font-bold tracking-[0.2em] text-ink backdrop-blur">
                {occasion.index}
              </span>
              <span className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-cream/15 text-cream backdrop-blur transition-colors duration-200 group-hover:bg-burgundy">
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>

              <div className="absolute inset-x-5 bottom-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cream/75">
                  {occasion.caption}
                </p>
                <h3 className="mt-1.5 font-display text-[1.9rem] leading-none text-cream">
                  {occasion.label}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
