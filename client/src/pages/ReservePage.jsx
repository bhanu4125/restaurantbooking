import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Footer from '../components/landing/Footer.jsx';
import Navbar from '../components/landing/Navbar.jsx';
import ReservationSummarySidebar from '../components/reserve/ReservationSummarySidebar.jsx';
import StepDateTime from '../components/reserve/StepDateTime.jsx';
import StepFloorPlan from '../components/reserve/StepFloorPlan.jsx';
import StepGuestDetails from '../components/reserve/StepGuestDetails.jsx';
import StepPreOrder from '../components/reserve/StepPreOrder.jsx';
import WaitlistModal from '../components/reserve/WaitlistModal.jsx';
import RecoveryBanner from '../components/ui/RecoveryBanner.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import api from '../services/api.js';
import { queryKeys } from '../services/queryKeys.js';
import { cn } from '../utils/cn.js';

const STEPS = [
  { id: 1, label: 'Date & Seating' },
  { id: 2, label: 'Floor Plan' },
  { id: 3, label: 'Guest Details' },
  { id: 4, label: 'Pre-Order' },
];

const getTodayIso = () => new Date().toISOString().slice(0, 10);

/**
 * Multi-step AMBRA Reservation Wizard (/reserve) with progress indicator and
 * live summary sidebar. Individual step bodies are composed in PRs 52–55.
 */
export default function ReservePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const initialZone = searchParams.get('zone') || 'All Rooms';

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [waitlistSlot, setWaitlistSlot] = useState(null);
  const [booking, setBooking] = useState({
    date: getTodayIso(),
    partySize: 2,
    zone: initialZone,
    timeSlot: '',
    timeSlotLabel: '',
    tableId: '',
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    occasion: '',
    dietaryNotes: '',
    preOrderItems: [],
  });
  const [selectedTable, setSelectedTable] = useState(null);

  const { data: menuCatalog = [], isLoading: loadingMenu } = useQuery({
    queryKey: [...queryKeys.menu, 'preorder'],
    queryFn: async () => {
      const response = await api.get('/menu', { params: { available: true } });
      return response.data?.data?.items ?? [];
    },
    staleTime: 5 * 60_000,
  });

  const sortedPreOrderCatalog = useMemo(
    () =>
      [...menuCatalog].sort((a, b) => Number(Boolean(b.isSignature)) - Number(Boolean(a.isSignature))),
    [menuCatalog],
  );

  useEffect(() => {
    if (!user) return;
    setBooking((prev) => ({
      ...prev,
      guestName: prev.guestName || user.name || '',
      guestEmail: prev.guestEmail || user.email || '',
      guestPhone: prev.guestPhone || user.phone || '',
    }));
  }, [user]);

  const updateBooking = (patch) => {
    setBooking((prev) => ({ ...prev, ...patch }));
    if (patch.date !== undefined || patch.partySize !== undefined || patch.zone !== undefined || patch.timeSlot !== undefined) {
      if (!patch.tableId) setSelectedTable(null);
    }
  };

  const handleSelectTable = (table) => {
    setSelectedTable(table);
    updateBooking({ tableId: table._id });
  };

  const handleConfirmBooking = async () => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const response = await api.post('/reservations', {
        tableId: booking.tableId,
        date: booking.date,
        timeSlot: booking.timeSlot,
        partySize: Number(booking.partySize),
        guestName: booking.guestName.trim(),
        guestEmail: booking.guestEmail.trim(),
        guestPhone: booking.guestPhone.trim(),
        occasion: booking.occasion.trim(),
        dietaryNotes: booking.dietaryNotes.trim(),
        preOrderItems: booking.preOrderItems,
      });

      const reservation = response.data?.data?.reservation;
      queryClient.invalidateQueries({ queryKey: queryKeys.availability });
      queryClient.invalidateQueries({ queryKey: queryKeys.reservations });

      toast({
        variant: 'success',
        title: 'Reservation confirmed',
        description: reservation?.confirmationCode
          ? `Confirmation code ${reservation.confirmationCode}`
          : 'Your table at AMBRA is confirmed.',
      });

      navigate('/reservation-confirmed', {
        state: {
          reservation,
          table: selectedTable,
          timeSlotLabel: booking.timeSlotLabel,
        },
      });
    } catch (err) {
      const message = err?.message || 'Unable to complete your reservation. Please try again.';
      setSubmitError(message);
      toast({
        variant: 'error',
        title: 'Reservation failed',
        description: message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const canAdvance = () => {
    if (step === 1) return Boolean(booking.date && booking.timeSlot);
    if (step === 2) return Boolean(booking.tableId);
    if (step === 3) return Boolean(booking.guestName.trim() && booking.guestEmail.trim());
    return true;
  };

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      <main className="ambra-shell py-12 sm:py-16">
        <div className="border-b border-hairline pb-8">
          <p className="ambra-eyebrow">Reservations</p>
          <h1 className="mt-3 font-display text-[clamp(2.5rem,5vw,4.5rem)] uppercase leading-[0.9] text-ink">
            Reserve Your Table
          </h1>

          {/* 4-step progress indicator */}
          <nav aria-label="Reservation steps" className="mt-8">
            <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {STEPS.map((item) => {
                const isActive = item.id === step;
                const isCompleted = item.id < step;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      disabled={item.id > step}
                      onClick={() => {
                        if (item.id <= step) setStep(item.id);
                      }}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition',
                        isActive
                          ? 'border-burgundy bg-burgundy text-cream shadow-card'
                          : isCompleted
                            ? 'border-burgundy/30 bg-burgundy-soft/50 text-ink hover:border-burgundy'
                            : 'cursor-not-allowed border-hairline bg-cream-light text-ink-soft',
                      )}
                    >
                      <span
                        className={cn(
                          'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                          isActive
                            ? 'bg-cream text-burgundy'
                            : isCompleted
                              ? 'bg-burgundy text-cream'
                              : 'bg-cream-deep text-ink-muted',
                        )}
                      >
                        {isCompleted ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : item.id}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-[0.18em] opacity-75">
                          Step 0{item.id}
                        </span>
                        <span className="block truncate text-xs font-bold">{item.label}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-8">
            <div className="ambra-card p-6 sm:p-8">
              <p className="ambra-eyebrow">Step 0{step}</p>
              <h2 className="mt-2 font-display text-3xl uppercase text-ink">
                {STEPS[step - 1].label}
              </h2>

              <div className="mt-6">
                {step === 1 ? (
                  <StepDateTime
                    booking={booking}
                    onChange={updateBooking}
                    onOpenWaitlist={(slot) => setWaitlistSlot(slot)}
                  />
                ) : step === 2 ? (
                  <StepFloorPlan booking={booking} onSelectTable={handleSelectTable} />
                ) : step === 3 ? (
                  <StepGuestDetails booking={booking} onChange={updateBooking} />
                ) : (
                  <StepPreOrder
                    items={sortedPreOrderCatalog}
                    isLoading={loadingMenu}
                    preOrderItems={booking.preOrderItems}
                    onChangePreOrder={(preOrderItems) => updateBooking({ preOrderItems })}
                  />
                )}
              </div>

              {submitError && (
                <div className="mt-6">
                  <RecoveryBanner
                    title="Reservation Could Not Complete"
                    message={submitError}
                    onRetry={handleConfirmBooking}
                    onDismiss={() => setSubmitError('')}
                  />
                </div>
              )}

              <div className="mt-8 flex items-center justify-between gap-4 border-t border-hairline pt-6">
                <button
                  type="button"
                  disabled={step === 1 || submitting}
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  className="inline-flex items-center gap-2 rounded-full border border-hairline px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-ink transition hover:border-burgundy hover:text-burgundy disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </button>

                {step < 4 ? (
                  <button
                    type="button"
                    disabled={!canAdvance()}
                    onClick={() => setStep((s) => Math.min(4, s + 1))}
                    className="inline-flex items-center gap-2 rounded-full bg-burgundy px-6 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-burgundy-dark disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Continue
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleConfirmBooking}
                    className="inline-flex items-center gap-2 rounded-full bg-burgundy px-7 py-3 text-xs font-bold uppercase tracking-[0.16em] text-cream shadow-lift transition hover:bg-burgundy-dark disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    {submitting ? 'Confirming Table…' : 'Complete Reservation'}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4">
            <ReservationSummarySidebar
              booking={booking}
              selectedTable={selectedTable}
              preOrderCatalog={sortedPreOrderCatalog}
            />
          </div>
        </div>
      </main>

      <Footer />

      <WaitlistModal
        isOpen={Boolean(waitlistSlot)}
        onClose={() => setWaitlistSlot(null)}
        date={booking.date}
        timeSlot={waitlistSlot?.timeSlot || '19:30'}
        timeSlotLabel={waitlistSlot?.label || '7:30 PM'}
        partySize={booking.partySize}
        initialZone={booking.zone}
      />
    </div>
  );
}
