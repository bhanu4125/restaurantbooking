import { useState } from 'react';
import { Car, CheckCircle2, Clock, Mail, MapPin, Phone, Send, Shirt } from 'lucide-react';
import Footer from '../components/landing/Footer.jsx';
import Navbar from '../components/landing/Navbar.jsx';
import { useToast } from '../hooks/useToast.js';
import api from '../services/api.js';

/**
 * Contact & Location Page (/contact) — hours, valet & dress code notes,
 * interactive concierge inquiry form, and editorial Florence map card.
 */
export default function ContactPage() {
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
      await api.post('/events', {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        eventType: 'Other',
        eventDate: tomorrow,
        guestCount: 2,
        message: message.trim(),
      });
      setSent(true);
      setMessage('');
      toast({
        variant: 'success',
        title: 'Message received',
        description: 'Our concierge desk will reply shortly.',
      });
    } catch (err) {
      const msg = err?.message || 'Unable to send message. Please check your details.';
      setErrorMsg(msg);
      toast({
        variant: 'error',
        title: 'Failed to send',
        description: msg,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      <main className="ambra-shell py-12 sm:py-16">
        <div className="border-b border-hairline pb-8">
          <p className="ambra-eyebrow">Concierge &amp; Arrival</p>
          <h1 className="mt-3 font-display text-[clamp(2.6rem,5.5vw,5rem)] uppercase leading-[0.9] text-ink">
            Visit AMBRA
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            12 Via del Sole, Florence &mdash; steps from Santa Maria Novella. Reach our maître
            d&rsquo; desk for dietary accommodations, cellar requests, or private arrival notes.
          </p>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Details + Editorial Map */}
          <div className="space-y-6 lg:col-span-5">
            <div className="ambra-card space-y-5 p-6 sm:p-7">
              <div className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-xl text-ink">Address</h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    12 Via del Sole, 50123 Firenze FI, Italy
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-hairline pt-5">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-xl text-ink">Hours</h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    Monday &ndash; Sunday &middot; 09:00 AM &ndash; 11:00 PM
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-hairline pt-5">
                <Car className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-xl text-ink">Valet &amp; Arrival</h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    Complimentary evening valet from 6:00 PM at the Via del Sole porte-cochère.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-hairline pt-5">
                <Shirt className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-xl text-ink">Dress Code</h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    Smart editorial attire. Jackets appreciated in the Wine Cellar; no athleticwear.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 border-t border-hairline pt-5 text-xs font-semibold text-ink">
                <a href="tel:+390550194820" className="inline-flex items-center gap-1.5 hover:text-burgundy">
                  <Phone className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                  +39 055 019 4820
                </a>
                <a
                  href="mailto:concierge@ambra.restaurant"
                  className="inline-flex items-center gap-1.5 hover:text-burgundy"
                >
                  <Mail className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                  concierge@ambra.restaurant
                </a>
              </div>
            </div>

            {/* Editorial Florence Map Card */}
            <div className="ambra-card overflow-hidden p-5">
              <div className="relative flex h-56 items-center justify-center overflow-hidden rounded-2xl border border-hairline bg-cream-deep/80">
                <svg
                  viewBox="0 0 400 220"
                  className="h-full w-full opacity-75"
                  aria-hidden="true"
                >
                  <path d="M0 60 H400 M0 140 H400 M90 0 V220 M240 0 V220 M330 0 V220" stroke="#D9D0C3" strokeWidth="2" />
                  <path d="M40 200 Q190 120 380 40" fill="none" stroke="#E5DFD5" strokeWidth="14" />
                  <circle cx="200" cy="110" r="24" fill="#7A1C1C" fillOpacity="0.14" />
                  <circle cx="200" cy="110" r="8" fill="#7A1C1C" />
                </svg>
                <div className="absolute bottom-3 left-3 rounded-xl bg-cream/95 px-3.5 py-2 shadow-card backdrop-blur">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-burgundy">
                    AMBRA Ristorante
                  </p>
                  <p className="text-xs font-semibold text-ink">12 Via del Sole · 43.772° N, 11.249° E</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Interactive Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="ambra-card p-6 sm:p-8">
              <p className="ambra-eyebrow">Write to Us</p>
              <h2 className="mt-2 font-display text-3xl uppercase text-ink sm:text-4xl">
                Direct Concierge Desk
              </h2>

              {sent ? (
                <div className="mt-8 rounded-2xl border border-burgundy/20 bg-burgundy-soft/50 p-6 text-center">
                  <CheckCircle2 className="mx-auto h-9 w-9 text-burgundy" aria-hidden="true" />
                  <p className="mt-3 font-display text-2xl text-ink">Inquiry Received</p>
                  <p className="mt-1 text-sm text-ink-muted">
                    Thank you, {name}. We will respond to {email} within one business day.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="mt-5 rounded-full border border-hairline bg-white px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-ink"
                  >
                    Send Another Note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="ct-name" className="ambra-label">
                        Full Name
                      </label>
                      <input
                        id="ct-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Elena Rossi"
                        className="ambra-input"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="ct-email" className="ambra-label">
                        Email Address
                      </label>
                      <input
                        id="ct-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="elena@example.com"
                        className="ambra-input"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="ct-phone" className="ambra-label">
                      Phone (Optional)
                    </label>
                    <input
                      id="ct-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+39 055 ..."
                      className="ambra-input"
                    />
                  </div>

                  <div>
                    <label htmlFor="ct-msg" className="ambra-label">
                      Message
                    </label>
                    <textarea
                      id="ct-msg"
                      rows={5}
                      minLength={10}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How may our maître d' or sommelier assist you?"
                      className="ambra-input resize-none"
                      required
                    />
                  </div>

                  {errorMsg && (
                    <p role="alert" className="rounded-xl bg-burgundy-soft px-4 py-2.5 text-xs font-semibold text-burgundy">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-full bg-burgundy px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-cream shadow-lift transition hover:bg-burgundy-dark disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {submitting ? 'Sending…' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
