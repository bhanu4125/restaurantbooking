import { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api.js';
import { useToast } from '../../hooks/useToast.js';

const QUICK_LINKS = [
  { label: 'Full Menu', to: '/menu' },
  { label: 'Our Story', to: '/#our-story' },
  { label: 'Signature Plates', to: '/#signature-menu' },
  { label: 'The Rooms', to: '/#gallery' },
  { label: 'Guest Stories', to: '/#testimonials' },
  { label: 'My Bookings', to: '/account' },
];

const HOURS = [
  { days: 'Monday – Thursday', time: '09:00 AM – 11:00 PM' },
  { days: 'Friday – Saturday', time: '09:00 AM – 11:00 PM' },
  { days: 'Sunday Service', time: '09:00 AM – 11:00 PM' },
];

/**
 * Editorial AMBRA footer — hours, location, quick links and an interactive
 * newsletter signup wired to POST /api/newsletter/subscribe.
 */
export default function Footer() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState('');

  const handleSubscribe = async (event) => {
    event.preventDefault();
    const trimmed = email.trim();

    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      await api.post('/newsletter/subscribe', {
        email: trimmed,
        source: 'footer',
      });
      setSubscribedEmail(trimmed);
      setEmail('');
      toast({
        variant: 'success',
        title: 'Welcome to the table',
        description: 'Seasonal menu notes and cellar invitations will arrive in your inbox.',
      });
    } catch (err) {
      const message = err?.message || 'Unable to subscribe right now. Please try again.';
      setErrorMsg(message);
      toast({
        variant: 'error',
        title: 'Subscription failed',
        description: message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer id="contact" className="scroll-mt-20 border-t border-hairline bg-cream text-ink">
      <div className="ambra-shell py-16 sm:py-20 lg:py-24">
        {/* Top row: editorial statement + newsletter */}
        <div className="grid gap-12 border-b border-hairline pb-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <Link
              to="/"
              className="inline-block font-display text-4xl uppercase tracking-[0.12em] text-burgundy transition-colors hover:text-burgundy-dark sm:text-5xl"
            >
              AMBRA
            </Link>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-muted">
              An intimate Italian dining room in the heart of Florence. Seasonal ingredients,
              cellar pairings and unhurried hospitality from morning espresso to late-evening digestifs.
            </p>
          </div>

          <div className="lg:col-span-6">
            <p className="ambra-eyebrow">The Journal</p>
            <h2 className="mt-3 font-display text-3xl uppercase leading-[0.95] tracking-[0.01em] text-ink sm:text-4xl">
              Seasonal notes &amp; cellar invitations.
            </h2>
            <p className="mt-2.5 text-sm text-ink-muted">
              Receive truffle harvest dates, winemaker dinners and priority holiday seating.
            </p>

            {subscribedEmail ? (
              <div
                role="status"
                className="mt-6 flex items-center gap-3 rounded-2xl border border-burgundy/20 bg-burgundy-soft/60 px-5 py-4 text-sm text-ink"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 text-burgundy" aria-hidden="true" />
                <div>
                  <p className="font-bold text-burgundy">You&rsquo;re on the list</p>
                  <p className="text-xs text-ink-muted">
                    Confirmed for <span className="font-semibold text-ink">{subscribedEmail}</span>.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="mt-6">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <label htmlFor="footer-newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <div className="relative flex-1">
                    <Mail
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
                      aria-hidden="true"
                    />
                    <input
                      id="footer-newsletter-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="your.name@example.com"
                      autoComplete="email"
                      disabled={isSubmitting}
                      aria-invalid={Boolean(errorMsg)}
                      className="w-full rounded-full border border-hairline bg-white/80 py-3.5 pl-11 pr-5 text-sm text-ink transition placeholder:text-ink-soft focus:border-burgundy focus:outline-none focus:ring-2 focus:ring-burgundy/15 disabled:opacity-60"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-burgundy px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-cream shadow-lift transition hover:bg-burgundy-dark disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? 'Joining…' : 'Subscribe'}
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
                {errorMsg && (
                  <p role="alert" className="mt-2.5 pl-4 text-xs font-medium text-burgundy">
                    {errorMsg}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>

        {/* Middle row: hours, location, quick links */}
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          {/* Location & Concierge */}
          <div className="lg:col-span-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-burgundy">
              Location &amp; Concierge
            </p>
            <ul className="mt-4 space-y-3 text-sm text-ink-muted">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-burgundy" aria-hidden="true" />
                <span>
                  12 Via del Sole
                  <br />
                  50123 Firenze FI, Italy
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-burgundy" aria-hidden="true" />
                <a
                  href="tel:+390550194820"
                  className="transition-colors hover:text-burgundy"
                >
                  +39 055 019 4820
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-burgundy" aria-hidden="true" />
                <a
                  href="mailto:concierge@ambra.restaurant"
                  className="transition-colors hover:text-burgundy"
                >
                  concierge@ambra.restaurant
                </a>
              </li>
            </ul>
          </div>

          {/* Service Hours */}
          <div className="lg:col-span-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-burgundy">
              Hours of Service
            </p>
            <ul className="mt-4 space-y-3 text-sm">
              {HOURS.map((item) => (
                <li
                  key={item.days}
                  className="flex items-center justify-between gap-4 border-b border-hairline/70 pb-2.5 last:border-b-0 last:pb-0"
                >
                  <span className="flex items-center gap-2 text-ink-muted">
                    <Clock className="h-3.5 w-3.5 text-ink-soft" aria-hidden="true" />
                    {item.days}
                  </span>
                  <span className="font-semibold text-ink">{item.time}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="sm:col-span-2 lg:col-span-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-burgundy">
              Explore AMBRA
            </p>
            <nav aria-label="Footer quick links" className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {QUICK_LINKS.map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  className="group inline-flex items-center justify-between text-sm font-medium text-ink-muted transition-colors hover:text-burgundy"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 opacity-0 transition-all duration-200 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </nav>
          </div>
        </div>

        {/* Bottom copyright rule */}
        <div className="flex flex-col justify-between gap-3 border-t border-hairline pt-7 text-xs text-ink-muted sm:flex-row sm:items-center">
          <span>&copy; {new Date().getFullYear()} AMBRA Ristorante. All rights reserved.</span>
          <div className="flex items-center gap-5">
            <Link to="/styleguide" className="transition-colors hover:text-burgundy">
              Design System
            </Link>
            <span className="font-bold uppercase tracking-[0.24em] text-burgundy">
              Firenze &middot; Est. 2026
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
