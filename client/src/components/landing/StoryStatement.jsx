const METRICS = [
  { value: '12+', label: 'Years of Excellence' },
  { value: '35+', label: 'Signature Dishes' },
  { value: '18', label: 'Culinary Awards' },
];

/**
 * Story right column — bold uppercase statement and a three-column metrics
 * strip separated by hairline vertical dividers.
 */
export default function StoryStatement() {
  return (
    <div className="flex flex-col justify-center">
      <p className="ambra-eyebrow">Our Story</p>

      <h2 className="mt-4 font-display text-[clamp(2.3rem,4.3vw,4.1rem)] uppercase leading-[0.95] tracking-[0.01em] text-ink">
        At Ambra, dining is <span className="text-burgundy">more than a meal</span> &mdash; it is a
        memory in the making.
      </h2>

      <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-ink-muted sm:text-base">
        For more than a decade, our kitchen has cooked with the seasons and the fires of the Tuscan
        hills. Hand-rolled pasta, dry-aged cuts and a cellar of quiet legends arrive at the table
        with unhurried grace.
      </p>
      <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-muted sm:text-base">
        Every evening is composed around you &mdash; the light, the pour, the pacing of the plates
        &mdash; so that the table feels less like a reservation and more like a private atelier.
      </p>

      <div className="mt-8 grid grid-cols-3 divide-x divide-hairline border-y border-hairline sm:mt-10">
        {METRICS.map((metric) => (
          <div key={metric.label} className="min-w-0 px-2.5 py-5 first:pl-0 last:pr-0 sm:px-5 sm:py-7">
            <p className="font-display text-[clamp(1.85rem,3.8vw,3.5rem)] leading-none text-ink">
              {metric.value}
            </p>
            <p className="mt-2 text-[9px] font-bold uppercase leading-snug tracking-[0.12em] text-ink-muted sm:mt-2.5 sm:text-[11px] sm:tracking-[0.16em]">
              {metric.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
