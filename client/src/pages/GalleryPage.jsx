import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import Footer from '../components/landing/Footer.jsx';
import Navbar from '../components/landing/Navbar.jsx';
import EditorialImage from '../components/ui/EditorialImage.jsx';
import Modal from '../components/ui/Modal.jsx';
import { media } from '../data/media.js';
import { cn } from '../utils/cn.js';

const GALLERY_CATEGORIES = ['All', 'Dining Room', 'Culinary Art', 'Wine Cellar', 'Terrace'];

const GALLERY_ITEMS = [
  {
    id: 'dining-1',
    category: 'Dining Room',
    title: 'The Sunlit Oak Room',
    caption: 'Morning light across warm oak tables set for lunch service.',
    aspect: 'aspect-[4/3]',
    ...media.hero.diningRoom,
  },
  {
    id: 'culinary-1',
    category: 'Culinary Art',
    title: 'Truffle Tagliolini',
    caption: 'Hand-rolled pasta finished tableside with black truffle and aged parmesan.',
    aspect: 'aspect-[3/4]',
    src: media.signature.dishes[0].src,
    alt: media.signature.dishes[0].alt,
  },
  {
    id: 'cellar-1',
    category: 'Wine Cellar',
    title: 'The Oak Reserve Cellar',
    caption: '420+ biodynamic and reserve vintages kept at cellar temperature.',
    aspect: 'aspect-[4/5]',
    ...media.environment.zones['curated-wine-cellar'],
  },
  {
    id: 'terrace-1',
    category: 'Terrace',
    title: 'Dusk Beneath the Olive Trees',
    caption: 'Seasonal outdoor seating under a retractable canvas awning.',
    aspect: 'aspect-[4/3]',
    ...media.environment.zones['seasonal-outdoor-terrace'],
  },
  {
    id: 'dining-2',
    category: 'Dining Room',
    title: 'Velvet Intimate Corners',
    caption: 'Candlelit booths designed for slow conversations.',
    aspect: 'aspect-[4/5]',
    ...media.environment.zones['intimate-dining'],
  },
  {
    id: 'culinary-2',
    category: 'Culinary Art',
    title: 'Wagyu Tenderloin',
    caption: 'A5 tenderloin over open-hearth embers with red wine jus.',
    aspect: 'aspect-[4/3]',
    src: media.signature.dishes[1].src,
    alt: media.signature.dishes[1].alt,
  },
  {
    id: 'dining-3',
    category: 'Dining Room',
    title: 'Private Events Salon',
    caption: 'Walnut-lined salon hosting up to twenty-four guests.',
    aspect: 'aspect-[4/3]',
    ...media.environment.zones['private-events'],
  },
  {
    id: 'culinary-3',
    category: 'Culinary Art',
    title: 'Evening Table Service',
    caption: 'Plated to order and finished with quiet theatre.',
    aspect: 'aspect-[3/4]',
    ...media.signature.tableService,
  },
  {
    id: 'terrace-2',
    category: 'Terrace',
    title: 'Long Candlelit Evenings',
    caption: 'Friends gathering for late-evening aperitivi and dessert.',
    aspect: 'aspect-[4/3]',
    ...media.testimonials.dining,
  },
];

/**
 * Gallery Page (/gallery) — filterable masonry photography grid with lightbox
 * modal viewer.
 */
export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const visibleItems = useMemo(
    () =>
      activeCategory === 'All'
        ? GALLERY_ITEMS
        : GALLERY_ITEMS.filter((item) => item.category === activeCategory),
    [activeCategory],
  );

  const activePhoto = lightboxIndex !== null ? visibleItems[lightboxIndex] : null;

  const stepLightbox = useCallback(
    (delta) => {
      if (lightboxIndex === null || visibleItems.length === 0) return;
      setLightboxIndex((lightboxIndex + delta + visibleItems.length) % visibleItems.length);
    },
    [lightboxIndex, visibleItems.length],
  );

  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepLightbox(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepLightbox(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, stepLightbox]);

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      <main className="ambra-shell py-12 sm:py-16">
        <div className="border-b border-hairline pb-8">
          <p className="ambra-eyebrow">Visual Archive</p>
          <div className="mt-3 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <h1 className="font-display text-[clamp(2.6rem,5.5vw,5rem)] uppercase leading-[0.9] text-ink">
              The AMBRA Gallery
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-ink-muted">
              A study in warm light, hand-finished plates and the four rooms that hold the evening.
            </p>
          </div>

          <div
            className="mt-8 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter gallery by category"
          >
            {GALLERY_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setActiveCategory(category);
                    setLightboxIndex(null);
                  }}
                  className={cn(
                    'rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] transition',
                    active
                      ? 'border-burgundy bg-burgundy text-cream'
                      : 'border-hairline bg-white/80 text-ink-muted hover:border-burgundy hover:text-burgundy',
                  )}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Masonry columns */}
        <div className="mt-10 columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
          {visibleItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group relative block w-full break-inside-avoid overflow-hidden rounded-[1.5rem] bg-ink text-left shadow-card"
              aria-label={`Open ${item.title} in lightbox`}
            >
              <EditorialImage
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className={cn(
                  'w-full object-cover transition-transform duration-700 group-hover:scale-105',
                  item.aspect,
                )}
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/15 to-transparent opacity-85 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />
              <span className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-cream/20 text-cream backdrop-blur transition group-hover:bg-burgundy">
                <Expand className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="absolute inset-x-5 bottom-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cream/75">
                  {item.category}
                </p>
                <p className="mt-1 font-display text-2xl text-cream">{item.title}</p>
              </div>
            </button>
          ))}
        </div>
      </main>

      <Modal
        isOpen={Boolean(activePhoto)}
        onClose={() => setLightboxIndex(null)}
        size="lg"
        title={activePhoto?.title || ''}
        description={activePhoto?.category || ''}
      >
        {activePhoto && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl bg-ink">
              <EditorialImage
                src={activePhoto.src}
                alt={activePhoto.alt}
                className="max-h-[60vh] w-full object-cover"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-ink-muted">{activePhoto.caption}</p>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => stepLightbox(-1)}
                  aria-label="Previous photo"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-ink hover:border-burgundy hover:text-burgundy"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => stepLightbox(1)}
                  aria-label="Next photo"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-ink hover:border-burgundy hover:text-burgundy"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Footer />
    </div>
  );
}
