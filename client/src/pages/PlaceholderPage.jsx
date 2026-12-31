import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * Editorial holding page for routes whose full experience arrives in later phases.
 */
export default function PlaceholderPage({ eyebrow = 'Coming soon', title, description }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-6 py-20">
      <div className="w-full max-w-xl text-center">
        <Compass className="mx-auto h-8 w-8 text-burgundy" aria-hidden="true" />
        <p className="ambra-eyebrow mt-5">{eyebrow}</p>
        <h1 className="mt-3 text-5xl leading-none text-ink sm:text-6xl">{title}</h1>
        <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-ink-muted">{description}</p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full border border-ink/15 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-ink transition hover:border-burgundy hover:text-burgundy"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to home
        </Link>
      </div>
    </main>
  );
}
