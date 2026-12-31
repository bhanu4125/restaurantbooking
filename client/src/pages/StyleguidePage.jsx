import { useState } from 'react';
import { ArrowLeft, BellRing, CalendarCheck2, Plus, Wine } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Drawer from '../components/ui/Drawer.jsx';
import Modal from '../components/ui/Modal.jsx';
import { useToast } from '../hooks/useToast.js';

const BUTTON_VARIANTS = ['primary', 'secondary', 'outline', 'ghost', 'gold', 'danger'];
const BADGE_VARIANTS = ['neutral', 'burgundy', 'gold', 'success', 'warning', 'danger', 'outline'];

/**
 * Internal living reference for the AMBRA UI kit (Phase 1 primitives).
 */
export default function StyleguidePage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const toast = useToast();

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="border-b border-hairline">
        <div className="ambra-shell flex h-20 items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-ink-muted transition hover:text-burgundy">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>
          <span className="font-display text-2xl tracking-[0.08em] text-burgundy">AMBRA</span>
        </div>
      </header>

      <main className="ambra-shell py-12">
        <p className="ambra-eyebrow">UI Kit</p>
        <h1 className="mt-2 text-4xl text-ink sm:text-5xl">Editorial primitives</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
          Buttons, badges, overlays and toasts built on the AMBRA tokens. Use this page as a quick
          visual check while building the guest, host and admin experiences.
        </p>

        {/* Buttons */}
        <section className="mt-12">
          <div className="ambra-rule" />
          <h2 className="mt-8 text-2xl text-ink">Buttons</h2>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {BUTTON_VARIANTS.map((variant) => (
              <Button key={variant} variant={variant}>
                {variant.charAt(0).toUpperCase() + variant.slice(1)}
              </Button>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button size="sm" leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}>Small</Button>
            <Button size="md" leftIcon={<CalendarCheck2 className="h-4 w-4" aria-hidden="true" />}>Medium</Button>
            <Button size="lg" leftIcon={<Wine className="h-4 w-4" aria-hidden="true" />}>Large</Button>
            <Button size="icon" variant="outline" aria-label="Add item"><Plus className="h-4 w-4" aria-hidden="true" /></Button>
            <Button isLoading loadingText="Reserving…">Reserve</Button>
            <Button disabled>Disabled</Button>
          </div>
        </section>

        {/* Badges */}
        <section className="mt-12">
          <div className="ambra-rule" />
          <h2 className="mt-8 text-2xl text-ink">Badges</h2>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {BADGE_VARIANTS.map((variant) => (
              <Badge key={variant} variant={variant}>
                {variant}
              </Badge>
            ))}
            <Badge variant="success" dot>Confirmed</Badge>
            <Badge variant="warning" dot>Pending</Badge>
            <Badge variant="danger" dot>Cancelled</Badge>
          </div>
        </section>

        {/* Overlays */}
        <section className="mt-12">
          <div className="ambra-rule" />
          <h2 className="mt-8 text-2xl text-ink">Overlays</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => setModalOpen(true)}>Open modal</Button>
            <Button variant="outline" onClick={() => setDrawerOpen(true)}>Open drawer</Button>
          </div>
        </section>

        {/* Toasts */}
        <section className="mt-12">
          <div className="ambra-rule" />
          <h2 className="mt-8 text-2xl text-ink">Toasts</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              variant="outline"
              leftIcon={<BellRing className="h-4 w-4" aria-hidden="true" />}
              onClick={() => toast.success({ title: 'Reservation confirmed', message: 'Table T-09 · Wine Cellar · 19:30.' })}
            >
              Success
            </Button>
            <Button
              variant="outline"
              onClick={() => toast.error({ title: 'That time is taken', message: 'Please choose another seating time or join the waitlist.' })}
            >
              Error
            </Button>
            <Button
              variant="outline"
              onClick={() => toast.warning({ title: 'Table held for 10 minutes', message: 'We will release your table if you are running late.' })}
            >
              Warning
            </Button>
            <Button
              variant="outline"
              onClick={() => toast.info({ title: 'New seasonal menu', message: 'Heirloom Squash Wellington joins the mains this week.' })}
            >
              Info
            </Button>
          </div>
        </section>
      </main>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Confirm this evening?"
        description="Table T-09 · Curated Wine Cellar · Friday at 19:30."
        footer={(
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Keep editing</Button>
            <Button
              onClick={() => {
                setModalOpen(false);
                toast.success({ title: 'Reservation confirmed', message: 'A confirmation code is on its way.' });
              }}
            >
              Confirm reservation
            </Button>
          </>
        )}
      >
        <div className="space-y-4 text-sm leading-relaxed text-ink-muted">
          <p>
            Your table is held for 15 minutes past the seating time. Please let us know about any
            allergies or dietary requirements so the kitchen can prepare.
          </p>
          <label className="block">
            <span className="ambra-label">Occasion</span>
            <input className="ambra-input" placeholder="Anniversary, birthday, business dinner…" />
          </label>
        </div>
      </Modal>

      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Reservation details"
        description="AMB-7K2P · Ava Sinclair · Party of 2"
        footer={(
          <>
            <Button variant="outline" onClick={() => setDrawerOpen(false)}>Close</Button>
            <Button onClick={() => setDrawerOpen(false)}>Save changes</Button>
          </>
        )}
      >
        <div className="space-y-4 text-sm leading-relaxed text-ink-muted">
          <p>
            This slide-over is the pattern for editing a reservation, viewing a guest profile or
            inspecting a table from the host floor plan.
          </p>
          <div className="flex flex-wrap gap-2">
            <Badge variant="burgundy">Curated Wine Cellar</Badge>
            <Badge variant="success" dot>Confirmed</Badge>
            <Badge variant="outline">Anniversary</Badge>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
