import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Footer from '../components/landing/Footer.jsx';
import Navbar from '../components/landing/Navbar.jsx';

/**
 * Custom 404 Not Found editorial page.
 */
export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-cream text-ink">
      <Navbar />

      <main className="ambra-shell flex flex-1 flex-col items-center justify-center py-20 text-center">
        <p className="ambra-eyebrow">Error 404</p>
        <h1 className="mt-3 font-display text-[clamp(4rem,10vw,8.5rem)] uppercase leading-[0.86] text-burgundy">
          Table Not Found.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
          The page you are looking for has moved or is no longer on tonight&rsquo;s menu. Return
          to the main dining room or reserve a table directly.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-burgundy px-7 py-3 text-xs font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-burgundy-dark"
          >
            Return Home
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/reserve"
            className="inline-flex items-center gap-2 rounded-full border border-hairline bg-white px-7 py-3 text-xs font-bold uppercase tracking-[0.16em] text-ink transition hover:border-burgundy hover:text-burgundy"
          >
            Reserve a Table
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
