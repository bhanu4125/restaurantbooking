import { useState } from 'react';
import { CheckCircle2, Sparkles, Users } from 'lucide-react';
import Footer from '../components/landing/Footer.jsx';
import Navbar from '../components/landing/Navbar.jsx';
import EditorialImage from '../components/ui/EditorialImage.jsx';
import { media } from '../data/media.js';
import { useToast } from '../hooks/useToast.js';
import api from '../services/api.js';

const EVENT_SPACES = [
  {
    name: 'Private Events',
    capacity: 'Up to 24 seated · 40 reception',
    description: 'Walnut-lined private salon with dedicated sommelier and bespoke tasting menus.',
    image: media.environment.zones['private-events'],
  },
  {
    name: 'Curated Wine Cellar',
    capacity: 'Up to 12 seated',
    description: 'Candlelit oak cellar surrounded by 420+ reserve vintages for intimate tastings.',
    image: media.environment.zones['curated-wine-cellar'],
  },
  {
    name: 'Seasonal Outdoor Terrace',
    capacity: 'Up to 32 seated',
    description: 'Olive-shaded open-air terrace with retractable awning for twilight receptions.',
    image: media.environment.zones['seasonal-outdoor-terrace'],
  },
];

const EVENT_TYPES = [
  'Private Dinner',
  'Corporate Event',
  'Wedding Reception',
  'Wine Tasting',
  'Celebration',
  'Other',
];

const getTodayIso = () => new Date().toISOString().slice(0, 10);

/**
 * Private Dining & Events Page (/events) with zone capacity cards and live
 * inquiry form wired to POST /api/events.
 */
export default function EventsPage() {
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [eventType, setEventType] = useState('Private Dinner');
  const [eventDate, setEventDate] = useState(getTodayIso);
  const [guestCount, setGuestCount] = useState(16);
  const [zonePreference, setZonePreference] = useState('Private Events');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedInquiry, setSubmittedInquiry] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const response = await api.post('/events', {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        eventType,
        eventDate,
        guestCount: Number(guestCount),
        zonePreference,
        message: message.trim(),
      });
      const inquiry = response.data?.data?.inquiry ?? { name, eventType, eventDate };
      setSubmittedInquiry(inquiry);
      toast({
        variant: 'success',
        title: 'Event inquiry received',
        description: 'Our private dining director will respond within 24 hours.',
      });
    } catch (err) {
      const msg = err?.message || 'Unable to submit inquiry. Please verify your details.';
      setErrorMsg(msg);
      toast({
        variant: 'error',
        title: 'Submission failed',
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
          <p className="ambra-eyebrow">Private Dining &amp; Celebrations</p>
          <h1 className="mt-3 max-w-4xl font-display text-[clamp(2.6rem,5.5vw,5rem)] uppercase leading-[0.9] text-ink">
            Gatherings Composed Around Your Table.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            From milestone anniversaries in the Wine Cellar to full-salon executive dinners, our
            events team curates seasonal tasting menus, floral styling and vintage pairings.
          </p>
        </div>

        {/* Zone capacity cards */}
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {EVENT_SPACES.map((space) => (
            <article key={space.name} className="ambra-card overflow-hidden">
              <div className="aspect-[16/10] bg-cream-deep">
                <EditorialImage
                  src={space.image.src}
                  alt={space.image.alt}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-6">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-burgundy">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  {space.capacity}
                </p>
                <h2 className="mt-2 font-display text-2xl text-ink">{space.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{space.description}</p>
              </div>
            </article>
          ))}
        </div>

        {/* Live Inquiry Form */}
        <section className="mt-14 border-t border-hairline pt-12">
          <div className="mx-auto max-w-3xl">
            <p className="ambra-eyebrow">Inquire</p>
            <h2 className="mt-2 font-display text-4xl uppercase text-ink">
              Request a Private Event Proposal
            </h2>

            {submittedInquiry ? (
              <div className="ambra-card mt-8 p-8 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-burgundy" aria-hidden="true" />
                <h3 className="mt-4 font-display text-3xl text-ink">Thank You, {name}</h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
                  Your inquiry for a <span className="font-semibold text-ink">{eventType}</span> on{' '}
                  <span className="font-semibold text-ink">{eventDate}</span> has been logged. Our
                  events director will contact <span className="font-semibold text-ink">{email}</span>{' '}
                  shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedInquiry(null);
                    setMessage('');
                  }}
                  className="mt-6 rounded-full border border-hairline px-6 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-ink hover:border-burgundy hover:text-burgundy"
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="ambra-card mt-8 space-y-5 p-6 sm:p-8">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ev-name" className="ambra-label">
                      Your Name
                    </label>
                    <input
                      id="ev-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Marcus Chen"
                      className="ambra-input"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="ev-email" className="ambra-label">
                      Email Address
                    </label>
                    <input
                      id="ev-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="marcus@company.com"
                      className="ambra-input"
                      required
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="ev-phone" className="ambra-label">
                      Phone
                    </label>
                    <input
                      id="ev-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+39 055 ..."
                      className="ambra-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="ev-date" className="ambra-label">
                      Event Date
                    </label>
                    <input
                      id="ev-date"
                      type="date"
                      min={getTodayIso()}
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="ambra-input"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="ev-guests" className="ambra-label">
                      Estimated Guests
                    </label>
                    <input
                      id="ev-guests"
                      type="number"
                      min={1}
                      max={200}
                      value={guestCount}
                      onChange={(e) => setGuestCount(e.target.value)}
                      className="ambra-input"
                      required
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ev-type" className="ambra-label">
                      Event Type
                    </label>
                    <select
                      id="ev-type"
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value)}
                      className="ambra-input"
                    >
                      {EVENT_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ev-zone" className="ambra-label">
                      Preferred Room
                    </label>
                    <select
                      id="ev-zone"
                      value={zonePreference}
                      onChange={(e) => setZonePreference(e.target.value)}
                      className="ambra-input"
                    >
                      <option value="Private Events">Private Events</option>
                      <option value="Curated Wine Cellar">Curated Wine Cellar</option>
                      <option value="Seasonal Outdoor Terrace">Seasonal Outdoor Terrace</option>
                      <option value="Intimate Dining">Intimate Dining</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="ev-message" className="ambra-label">
                    Event Details &amp; Vision
                  </label>
                  <textarea
                    id="ev-message"
                    rows={4}
                    minLength={10}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your menu preferences, wine pairings, or audiovisual needs..."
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
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  {submitting ? 'Sending Inquiry…' : 'Submit Private Event Inquiry'}
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
