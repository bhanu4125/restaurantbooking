import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, ArrowUpRight, RotateCcw, Search, Sparkles, UtensilsCrossed } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import Footer from '../components/landing/Footer.jsx';
import Navbar from '../components/landing/Navbar.jsx';
import Badge from '../components/ui/Badge.jsx';
import EditorialImage from '../components/ui/EditorialImage.jsx';
import Modal from '../components/ui/Modal.jsx';
import api from '../services/api.js';
import { queryKeys } from '../services/queryKeys.js';
import { cn } from '../utils/cn.js';

const DIETARY_CHIPS = [
  { key: 'signature', label: "Chef's Signature" },
  { key: 'Vegetarian', label: 'Vegetarian' },
  { key: 'Vegan', label: 'Vegan' },
  { key: 'Gluten-Free', label: 'Gluten-Free' },
  { key: 'Dairy-Free', label: 'Dairy-Free' },
];

const CATEGORY_FILTERS = [
  { key: 'all', label: 'All Dishes', params: {} },
  { key: 'Starters', label: 'Starters', params: { category: 'Starters' } },
  { key: 'Mains', label: 'Main Course', params: { category: 'Mains' } },
  { key: 'seafood', label: 'Seafood', params: { focus: 'seafood' } },
  { key: 'Desserts', label: 'Desserts', params: { category: 'Desserts' } },
  { key: 'Cellar & Cocktails', label: 'Drinks', params: { category: 'Cellar & Cocktails' } },
];

const SEAFOOD_ALLERGENS = /(fish|shellfish|molluscs)/i;
const SEAFOOD_TERMS =
  /\b(lobster|scallop|scallops|sea bass|bass|octopus|oyster|oysters|tuna|hamachi|salmon|prawn|prawns|shrimp|crab|cod|sablefish)\b/i;

const isSeafoodDish = (item) =>
  (item.allergens || []).some((tag) => SEAFOOD_ALLERGENS.test(tag)) ||
  SEAFOOD_TERMS.test(`${item.name} ${item.description || ''}`);

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const fetchMenuItems = async () => {
  const response = await api.get('/menu');
  return response.data?.data?.items ?? [];
};

function MenuSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="ambra-card overflow-hidden">
          <div className="aspect-[4/3] animate-pulse bg-cream-deep" />
          <div className="space-y-3 p-5 sm:p-6">
            <div className="h-3 w-1/3 animate-pulse rounded-full bg-cream-deep" />
            <div className="h-6 w-2/3 animate-pulse rounded-full bg-cream-deep" />
            <div className="h-3 w-full animate-pulse rounded-full bg-cream-deep" />
            <div className="h-3 w-4/5 animate-pulse rounded-full bg-cream-deep" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Full menu with URL-driven filtering. The home carousel deep-links here via
 * `category` (server category) or `focus=seafood` (client-side seafood set);
 * `q` powers free-text search across dish names and ingredients.
 */
export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedDish, setSelectedDish] = useState(null);
  const { data: items = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.menu,
    queryFn: fetchMenuItems,
    staleTime: 5 * 60_000,
  });

  const category = searchParams.get('category') || '';
  const focus = searchParams.get('focus') || '';
  const searchQuery = searchParams.get('q') || '';
  const dietFilter = searchParams.get('diet') || '';
  const signatureOnly = searchParams.get('signature') === 'true';

  const activeKey = focus === 'seafood' ? 'seafood' : CATEGORY_FILTERS.some((f) => f.key === category) ? category : 'all';

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (category && item.category !== category) return false;
      if (focus === 'seafood' && !isSeafoodDish(item)) return false;
      if (signatureOnly && !item.isSignature) return false;
      if (dietFilter && !(item.dietaryTags || []).includes(dietFilter)) return false;
      if (query) {
        const haystack = `${item.name} ${item.description || ''} ${(item.dietaryTags || []).join(' ')}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [items, category, focus, signatureOnly, dietFilter, searchQuery]);

  const toggleDietaryChip = (chipKey) => {
    const next = new URLSearchParams(searchParams);
    if (chipKey === 'signature') {
      if (signatureOnly) next.delete('signature');
      else next.set('signature', 'true');
    } else if (dietFilter === chipKey) {
      next.delete('diet');
    } else {
      next.set('diet', chipKey);
    }
    setSearchParams(next, { replace: true });
  };

  const selectFilter = (filter) => {
    const next = new URLSearchParams(searchParams);
    next.delete('category');
    next.delete('focus');
    Object.entries(filter.params).forEach(([key, value]) => next.set(key, value));
    setSearchParams(next, { replace: true });
  };

  const handleSearchChange = (event) => {
    const value = event.target.value;
    const next = new URLSearchParams(searchParams);
    if (value) next.set('q', value);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const hasActiveFilters = Boolean(category || focus || searchQuery || dietFilter || signatureOnly);

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      <main>
        <section className="border-b border-hairline bg-cream-deep/45">
          <div className="ambra-shell py-14 sm:py-16 lg:py-20">
            <p className="ambra-eyebrow">The Menu</p>
            <div className="mt-4 flex flex-col justify-between gap-5 lg:flex-row lg:items-end lg:gap-12">
              <h1 className="max-w-3xl font-display text-[clamp(2.6rem,5.6vw,5rem)] uppercase leading-[0.9] tracking-[0.005em] text-ink">
                A table of every season.
              </h1>
              <p className="max-w-md text-[15px] leading-relaxed text-ink-muted lg:pb-1.5">
                Market-led plates, hand-rolled pasta and a cellar of quiet legends &mdash; browse
                every dish we are serving, or narrow the list for tonight&rsquo;s mood.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-cream">
          <div className="ambra-shell py-10 sm:py-12 lg:py-14">
            {/* Filters + search */}
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter menu by category">
                {CATEGORY_FILTERS.map((filter) => {
                  const active = activeKey === filter.key;
                  return (
                    <button
                      key={filter.key}
                      type="button"
                      onClick={() => selectFilter(filter)}
                      aria-pressed={active}
                      className={cn(
                        'rounded-full border px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] transition-colors duration-200',
                        active
                          ? 'border-burgundy bg-burgundy text-cream'
                          : 'border-hairline bg-cream text-ink-muted hover:border-burgundy hover:text-burgundy',
                      )}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>

              <label className="relative block w-full lg:max-w-xs">
                <span className="sr-only">Search dishes</span>
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  placeholder="Search dishes or ingredients"
                  className="ambra-input h-11 rounded-full py-0 pl-10 pr-4"
                />
              </label>
            </div>

            {/* Dietary & signature filter chips */}
            <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Dietary filters">
              <span className="mr-1 text-[10px] font-bold uppercase tracking-[0.2em] text-ink-soft">
                Dietary:
              </span>
              {DIETARY_CHIPS.map((chip) => {
                const active =
                  chip.key === 'signature' ? signatureOnly : dietFilter === chip.key;
                return (
                  <button
                    key={chip.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleDietaryChip(chip.key)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-bold tracking-[0.06em] transition',
                      active
                        ? 'border-burgundy bg-burgundy-soft text-burgundy'
                        : 'border-hairline bg-white/70 text-ink-muted hover:border-burgundy/40 hover:text-burgundy',
                    )}
                  >
                    {chip.key === 'signature' && (
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                    )}
                    {chip.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-ink-muted">
                {isLoading ? 'Setting the table…' : `${filteredItems.length} dish${filteredItems.length === 1 ? '' : 'es'}`}
                {hasActiveFilters && !isLoading ? ' · filtered' : ''}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-burgundy transition-colors hover:text-burgundy-dark"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear filters
                </button>
              )}
            </div>

            <div className="mt-7">
              {isLoading ? (
                <MenuSkeleton />
              ) : isError ? (
                <div className="ambra-card flex flex-col items-center gap-4 px-6 py-14 text-center">
                  <UtensilsCrossed className="h-8 w-8 text-burgundy" aria-hidden="true" />
                  <div>
                    <h2 className="font-display text-2xl text-ink">The menu is resting.</h2>
                    <p className="mt-1.5 text-sm text-ink-muted">
                      {error?.message || 'We could not load the menu just now. Please try again.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => refetch()}
                    className="rounded-full bg-burgundy px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-cream transition-colors hover:bg-burgundy-dark"
                  >
                    Try again
                  </button>
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="ambra-card flex flex-col items-center gap-4 px-6 py-14 text-center">
                  <UtensilsCrossed className="h-8 w-8 text-burgundy" aria-hidden="true" />
                  <div>
                    <h2 className="font-display text-2xl text-ink">No dishes match this craving.</h2>
                    <p className="mt-1.5 text-sm text-ink-muted">
                      Try another category or clear the filters to see the full menu.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="rounded-full bg-burgundy px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-cream transition-colors hover:bg-burgundy-dark"
                  >
                    Show all dishes
                  </button>
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredItems.map((item) => (
                    <article
                      key={item._id || item.name}
                      className="ambra-card group flex h-full flex-col overflow-hidden transition hover:border-burgundy/35"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedDish(item)}
                        className="relative aspect-[4/3] w-full overflow-hidden bg-cream-deep text-left"
                        aria-label={`Inspect ${item.name} ingredients and allergens`}
                      >
                        <EditorialImage
                          src={item.imageUrl}
                          alt={item.name}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        {item.isSignature && (
                          <span className="absolute left-4 top-4 rounded-full bg-burgundy px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-cream shadow-lift">
                            Signature
                          </span>
                        )}
                        {item.isAvailable === false && (
                          <span className="absolute right-4 top-4 rounded-full bg-ink/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-cream">
                            Sold out
                          </span>
                        )}
                      </button>

                      <div className="flex flex-1 flex-col p-5 sm:p-6">
                        <div className="flex items-start justify-between gap-3">
                          <p className="pt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-burgundy">
                            {item.category}
                          </p>
                          <p className="font-display text-2xl leading-none text-ink">
                            {priceFormatter.format(item.price)}
                          </p>
                        </div>

                        <h2 className="mt-2 font-display text-2xl leading-tight text-ink">
                          {item.name}
                        </h2>
                        <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">
                          {item.description}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-hairline/70 pt-3.5">
                          <div className="flex flex-wrap gap-1.5">
                            {(item.dietaryTags || []).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full bg-cream-deep px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-muted"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedDish(item)}
                            className="text-[10px] font-bold uppercase tracking-[0.16em] text-burgundy transition hover:text-burgundy-dark"
                          >
                            Allergens &amp; Details
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Modal
        isOpen={Boolean(selectedDish)}
        onClose={() => setSelectedDish(null)}
        size="md"
        title={selectedDish?.name || ''}
        description={
          selectedDish
            ? `${selectedDish.category} · ${priceFormatter.format(selectedDish.price)}`
            : ''
        }
      >
        {selectedDish && (
          <div className="space-y-5">
            <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-cream-deep">
              <EditorialImage
                src={selectedDish.imageUrl}
                alt={selectedDish.name}
                className="h-full w-full object-cover"
              />
            </div>

            <p className="text-sm leading-relaxed text-ink-muted">{selectedDish.description}</p>

            {selectedDish.dietaryTags?.length > 0 && (
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
                  Dietary Profile
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedDish.dietaryTags.map((tag) => (
                    <Badge key={tag} variant="burgundy">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-hairline bg-cream-deep/60 p-4">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-ink">
                <AlertTriangle className="h-4 w-4 text-burgundy" aria-hidden="true" />
                Allergen Information
              </p>
              <p className="mt-1.5 text-sm text-ink-muted">
                {selectedDish.allergens?.length
                  ? `Contains: ${selectedDish.allergens.join(', ')}.`
                  : 'No major allergens listed. Please inform your server of any sensitivities.'}
              </p>
            </div>

            <Link
              to="/reserve"
              onClick={() => setSelectedDish(null)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-burgundy-dark"
            >
              Reserve &amp; Pre-Order
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </Modal>

      <Footer />
    </div>
  );
}
