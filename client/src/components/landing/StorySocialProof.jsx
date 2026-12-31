import { Star } from 'lucide-react';
import EditorialImage from '../ui/EditorialImage.jsx';
import { media } from '../../data/media.js';

const STARS = Array.from({ length: 5 });

/**
 * Story left column — overlapping diner avatars, burgundy 2K badge and a
 * five-star 4.8/5 rating sitting above a rounded lifestyle dining photograph.
 */
export default function StorySocialProof() {
  return (
    <div className="relative">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-4 pb-6 sm:gap-x-6">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-3">
            {media.story.avatars.map((avatar) => (
              <EditorialImage
                key={avatar.src}
                src={avatar.src}
                alt={avatar.alt}
                loading="lazy"
                decoding="async"
                className="h-11 w-11 rounded-full border-[3px] border-cream object-cover shadow-sm sm:h-12 sm:w-12"
              />
            ))}
          </div>
          <span className="inline-flex items-center justify-center rounded-full bg-burgundy px-3 py-1.5 text-xs font-extrabold tracking-[0.04em] text-cream shadow-lift">
            2K
          </span>
        </div>

        <div>
          <div
            className="flex items-center gap-0.5 text-burgundy"
            role="img"
            aria-label="Rated 4.8 out of 5 stars"
          >
            {STARS.map((_, index) => (
              <Star key={index} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            ))}
          </div>
          <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-ink">
            4.8/5{' '}
            <span className="font-semibold normal-case tracking-normal text-ink-muted">
              from 2,000+ diners
            </span>
          </p>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[1.75rem] shadow-card sm:rounded-[2.25rem]">
        <EditorialImage
          src={media.story.dining.src}
          alt={media.story.dining.alt}
          loading="lazy"
          decoding="async"
          className="aspect-[4/3] w-full object-cover sm:aspect-[5/4]"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
