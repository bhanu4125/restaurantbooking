import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api.js';
import { queryKeys } from '../../services/queryKeys.js';
import EditorialImage from '../ui/EditorialImage.jsx';
import { media } from '../../data/media.js';

const PRIORITY_DISHES = [
  'Truffle Tagliolini',
  'Wagyu Tenderloin',
  'Seared Sea Bass',
  'Golden Soufflé',
];

const dishImage = (name) =>
  media.signature.dishes.find((dish) => dish.name === name)?.src ||
  media.signature.dishes[0].src;

/**
 * Static mirror of the four signature dishes so the preview renders instantly
 * and stays graceful if the API is unreachable. Live data from
 * /api/menu?signature=true always takes precedence.
 */
const FALLBACK_DISHES = [
  {
    name: 'Truffle Tagliolini',
    description: 'Hand-rolled tagliolini, black truffle, parmesan and cultured butter.',
    price: 48,
    imageUrl: dishImage('Truffle Tagliolini'),
  },
  {
    name: 'Wagyu Tenderloin',
    description: 'A5 wagyu tenderloin, bone marrow crust, pommes purée and red wine jus.',
    price: 88,
    imageUrl: dishImage('Wagyu Tenderloin'),
  },
  {
    name: 'Seared Sea Bass',
    description: 'Chilean sea bass, white miso glaze, charred broccolini and ginger sesame.',
    price: 64,
    imageUrl: dishImage('Seared Sea Bass'),
  },
  {
    name: 'Golden Soufflé',
    description: 'Warm vanilla-bean soufflé, honey-thyme ice cream and caramelized peach.',
    price: 23,
    imageUrl: dishImage('Golden Soufflé'),
  },
];

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const fetchSignatureDishes = async () => {
  const response = await api.get('/menu', {
    params: { signature: true, available: true },
  });
  return response.data?.data?.items ?? [];
};

/**
 * Orders live signature dishes by the curated priority list, then fills with
 * any remaining signature items so the preview always shows four plates.
 */
const resolveSignatureDishes = (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    return FALLBACK_DISHES;
  }

  const ordered = [];
  PRIORITY_DISHES.forEach((name) => {
    const match = items.find((item) => item.name === name);
    if (match) ordered.push(match);
  });

  items.forEach((item) => {
    if (ordered.length < 4 && !ordered.includes(item)) {
      ordered.push(item);
    }
  });

  return ordered.slice(0, 4);
};

/**
 * Signature Menu preview — "A TASTE WORTH REMEMBERING."
 * Left: four live signature dishes with circular thumbnails, ingredients and
 * prices. Right: tall rounded table-service photograph.
 */
export default function SignatureMenu() {
  const { data, isLoading } = useQuery({
    queryKey: [...queryKeys.menu, 'signature'],
    queryFn: fetchSignatureDishes,
    staleTime: 5 * 60_000,
  });

  const dishes = useMemo(() => resolveSignatureDishes(data), [data]);

  return (
    <section id="signature-menu" className="scroll-mt-20 border-t border-hairline bg-cream">
      <div className="ambra-shell py-16 sm:py-20 lg:py-24">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end lg:gap-12">
          <div className="max-w-3xl">
            <p className="ambra-eyebrow">Signature Menu</p>
            <h2 className="mt-4 font-display text-[clamp(2.6rem,5.6vw,5.2rem)] uppercase leading-[0.9] tracking-[0.005em] text-ink">
              A taste worth remembering.
            </h2>
          </div>

          <div className="max-w-sm shrink-0 lg:pb-1.5">
            <p className="text-[15px] leading-relaxed text-ink-muted">
              Four plates that define the season at AMBRA &mdash; coaxed over open flame, finished
              with restraint and served the moment they are ready.
            </p>
            <Link
              to="/menu"
              className="group mt-4 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-burgundy transition-colors hover:text-burgundy-dark"
            >
              Explore the full menu
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        <div className="mt-10 grid gap-10 sm:mt-12 lg:grid-cols-12 lg:items-stretch lg:gap-12 xl:gap-16">
          {/* Dish list */}
          <ol className="divide-y divide-hairline border-y border-hairline lg:col-span-7">
            {isLoading && !data
              ? Array.from({ length: 4 }).map((_, index) => (
                  <li key={index} className="flex items-center gap-4 py-5 sm:gap-6 sm:py-6" aria-hidden="true">
                    <span className="hidden h-5 w-7 shrink-0 animate-pulse rounded bg-cream-deep sm:block" />
                    <div className="h-[68px] w-[68px] shrink-0 animate-pulse rounded-full bg-cream-deep sm:h-20 sm:w-20" />
                    <div className="flex-1 space-y-2.5">
                      <div className="h-5 w-44 animate-pulse rounded bg-cream-deep" />
                      <div className="h-3.5 w-full max-w-sm animate-pulse rounded bg-cream-deep" />
                    </div>
                    <div className="h-6 w-12 shrink-0 animate-pulse rounded bg-cream-deep" />
                  </li>
                ))
              : dishes.map((dish, index) => (
                  <li key={dish._id || dish.name} className="group">
                    <article className="flex items-center gap-4 py-5 sm:gap-6 sm:py-6">
                      <span className="hidden w-7 shrink-0 font-display text-lg text-ink-soft sm:block">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      <div className="relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-full bg-cream-deep shadow-card sm:h-20 sm:w-20">
                        <EditorialImage
                          src={dish.imageUrl || dishImage(dish.name)}
                          alt={dish.name}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-xl leading-tight tracking-[0.01em] text-ink transition-colors duration-200 group-hover:text-burgundy sm:text-2xl">
                          {dish.name}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-ink-muted sm:text-[13px]">
                          {dish.description}
                        </p>
                      </div>

                      <p className="shrink-0 self-start font-display text-xl leading-none text-ink sm:self-center sm:text-2xl">
                        {priceFormatter.format(dish.price)}
                      </p>
                    </article>
                  </li>
                ))}
          </ol>

          {/* Tall table-service photo */}
          <div className="relative lg:col-span-5">
            <div className="relative h-[380px] overflow-hidden rounded-[1.75rem] shadow-card sm:h-[480px] sm:rounded-[2.25rem] lg:h-full lg:min-h-[560px]">
              <EditorialImage
                src={media.signature.tableService.src}
                alt={media.signature.tableService.alt}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/5 to-transparent"
                aria-hidden="true"
              />

              <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/95 px-5 py-4 shadow-editorial backdrop-blur sm:inset-x-5 sm:bottom-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-burgundy">
                  From the pass
                </p>
                <p className="mt-1.5 text-sm font-semibold leading-snug text-ink">
                  Plated to order, finished at the table.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
