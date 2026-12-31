import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { handleImageError, media } from '../../data/media.js';
import { cn } from '../../utils/cn.js';

const ZONES = [
  {
    slug: 'intimate-dining',
    name: 'Intimate Dining',
    meta: 'Seats 2 – 4',
    copy: 'Velvet booths and candlelit corners composed for slow conversations and long evenings.',
  },
  {
    slug: 'private-events',
    name: 'Private Events',
    meta: 'Up to 24 guests',
    copy: 'A walnut-lined salon with grand tables for milestone birthdays, rehearsals and toasts.',
  },
  {
    slug: 'curated-wine-cellar',
    name: 'Curated Wine Cellar',
    meta: 'Seats 2 – 8',
    copy: 'Reserve vintages, sommelier pairings and oak-wrapped alcoves kept at cellar temperature.',
  },
  {
    slug: 'seasonal-outdoor-terrace',
    name: 'Seasonal Outdoor Terrace',
    meta: 'Seats 4 – 10',
    copy: 'Olive trees, a retractable awning and long dusky dinners beneath the Florentine sky.',
  },
].map((zone) => ({ ...zone, image: media.environment.zones[zone.slug] }));

const zoneBookingHref = (zone) => `/account?zone=${encodeURIComponent(zone.slug)}`;

const EASE = [0.22, 1, 0.36, 1];

/**
 * "OUR ENVIRONMENT" — an interactive list of the four AMBRA rooms paired with
 * an asymmetric bento photo grid. Selecting a zone (list row, grid tile or
 * arrow keys) promotes its photograph to the large bento tile and refreshes
 * the editorial highlight; each highlight links into booking for that zone.
 */
export default function EnvironmentSection({ onReserveZone }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef([]);
  const activeZone = ZONES[activeIndex];
  const secondaryZones = ZONES.map((zone, index) => ({ zone, index })).filter(
    ({ index }) => index !== activeIndex,
  );

  const selectZone = useCallback((index) => {
    setActiveIndex(index);
  }, []);

  const handleTabKeyDown = (event, index) => {
    let nextIndex = null;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      nextIndex = (index + 1) % ZONES.length;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + ZONES.length) % ZONES.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = ZONES.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      selectZone(nextIndex);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <section id="gallery" className="scroll-mt-20 border-t border-hairline bg-cream-deep/55">
      <div className="ambra-shell py-16 sm:py-20 lg:py-24">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end lg:gap-12">
          <div>
            <p className="ambra-eyebrow">The Rooms</p>
            <h2 className="mt-4 font-display text-[clamp(2.6rem,5.6vw,5.2rem)] uppercase leading-[0.9] tracking-[0.005em] text-ink">
              Our Environment
            </h2>
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-ink-muted lg:pb-1.5">
            Four distinct rooms, each with its own light, pour and rhythm. Choose the atmosphere
            that suits your evening &mdash; our hosts will take care of the rest.
          </p>
        </div>

        <div className="mt-10 grid gap-10 sm:mt-12 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* Interactive zone list */}
          <div className="lg:col-span-5">
            <div
              role="tablist"
              aria-label="AMBRA dining zones"
              aria-orientation="vertical"
              className="border-b border-hairline"
            >
              {ZONES.map((zone, index) => {
                const selected = index === activeIndex;
                return (
                  <button
                    key={zone.slug}
                    ref={(node) => {
                      tabRefs.current[index] = node;
                    }}
                    type="button"
                    role="tab"
                    id={`zone-tab-${zone.slug}`}
                    aria-selected={selected}
                    aria-controls="zone-bento-panel"
                    tabIndex={selected ? 0 : -1}
                    onClick={() => selectZone(index)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                    className="group relative flex w-full items-start gap-4 border-t border-hairline px-1 py-5 text-left sm:gap-5 sm:py-6 sm:pl-4"
                  >
                    {selected && (
                      <motion.span
                        layoutId="zone-active-bar"
                        transition={{ duration: 0.35, ease: EASE }}
                        className="absolute left-0 top-0 hidden h-full w-[3px] bg-burgundy sm:block"
                        aria-hidden="true"
                      />
                    )}

                    <span
                      className={cn(
                        'mt-1 font-display text-lg leading-none transition-colors duration-200',
                        selected ? 'text-burgundy' : 'text-ink-soft',
                      )}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <span
                          className={cn(
                            'font-display text-2xl leading-tight tracking-[0.01em] transition-colors duration-200 sm:text-[1.75rem]',
                            selected ? 'text-burgundy' : 'text-ink group-hover:text-burgundy',
                          )}
                        >
                          {zone.name}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
                          {zone.meta}
                        </span>
                      </span>
                      <span
                        className={cn(
                          'mt-1.5 block text-sm leading-relaxed transition-colors duration-200',
                          selected ? 'text-ink-muted' : 'text-ink-soft group-hover:text-ink-muted',
                        )}
                      >
                        {zone.copy}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="mt-5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-ink-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-burgundy" aria-hidden="true" />
              Select a room to preview its atmosphere
            </p>
          </div>

          {/* Asymmetric bento photo grid */}
          <div
            id="zone-bento-panel"
            role="tabpanel"
            aria-labelledby={`zone-tab-${activeZone.slug}`}
            className="grid auto-rows-[136px] grid-cols-2 gap-3 sm:auto-rows-[164px] sm:gap-4 md:grid-cols-4 lg:col-span-7 lg:auto-rows-[200px] xl:auto-rows-[212px]"
          >
            {/* Active zone — large bento tile */}
            <article className="relative col-span-2 row-span-2 overflow-hidden rounded-[1.5rem] bg-ink shadow-card sm:rounded-[2rem]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={activeZone.slug}
                  src={activeZone.image.src}
                  alt={activeZone.image.alt}
                  loading="lazy"
                  decoding="async"
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  onError={handleImageError}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </AnimatePresence>

              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/25 to-ink/5"
                aria-hidden="true"
              />

              <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-3 sm:inset-x-6 sm:top-6">
                <span className="rounded-full bg-cream/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-ink backdrop-blur">
                  Zone {String(activeIndex + 1).padStart(2, '0')}
                </span>
                <span className="rounded-full bg-burgundy/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-cream backdrop-blur">
                  {activeZone.meta}
                </span>
              </div>

              <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeZone.slug}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: EASE }}
                  >
                    <h3 className="font-display text-[clamp(1.7rem,3vw,2.6rem)] leading-[0.95] text-cream">
                      {activeZone.name}
                    </h3>
                    <p className="mt-2 max-w-md text-xs leading-relaxed text-cream/80 sm:text-sm">
                      {activeZone.copy}
                    </p>
                    {onReserveZone ? (
                      <button
                        type="button"
                        onClick={() => onReserveZone(activeZone.name)}
                        className="group mt-4 inline-flex items-center gap-2 rounded-full bg-cream px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink transition-colors duration-200 hover:bg-burgundy hover:text-cream"
                      >
                        Reserve this room
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    ) : (
                      <Link
                        to={zoneBookingHref(activeZone)}
                        className="group mt-4 inline-flex items-center gap-2 rounded-full bg-cream px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ink transition-colors duration-200 hover:bg-burgundy hover:text-cream"
                      >
                        Reserve this room
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </article>

            {/* Secondary zones — compact bento tiles */}
            {secondaryZones.map(({ zone, index }) => (
              <motion.button
                key={zone.slug}
                layout
                type="button"
                onClick={() => selectZone(index)}
                transition={{ duration: 0.4, ease: EASE }}
                aria-label={`Preview ${zone.name}`}
                className="group relative col-span-1 row-span-1 overflow-hidden rounded-[1.25rem] text-left shadow-card sm:rounded-[1.5rem]"
              >
                <img
                  src={zone.image.src}
                  alt={zone.image.alt}
                  loading="lazy"
                  decoding="async"
                  onError={handleImageError}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 bg-ink/50 transition-colors duration-300 group-hover:bg-ink/25"
                  aria-hidden="true"
                />
                <span className="absolute left-3 top-3 text-[10px] font-bold tracking-[0.2em] text-cream/85">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="absolute inset-x-3 bottom-3 font-display text-base leading-tight text-cream sm:text-lg">
                  {zone.name}
                </span>
              </motion.button>
            ))}

            {/* Editorial CTA tile completing the bento */}
            <motion.div
              layout
              transition={{ duration: 0.4, ease: EASE }}
              className="relative col-span-1 row-span-1 overflow-hidden rounded-[1.25rem] border border-hairline bg-cream sm:rounded-[1.5rem]"
            >
              <div className="flex h-full flex-col justify-between p-3.5 sm:p-4">
                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-burgundy sm:text-[10px]">
                  Reservations
                </p>
                <div>
                  <p className="font-display text-lg leading-[1.02] text-ink sm:text-xl">
                    Your table awaits.
                  </p>
                  <Link
                    to="/account"
                    className="group mt-2 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink transition-colors hover:text-burgundy"
                  >
                    Book now
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
