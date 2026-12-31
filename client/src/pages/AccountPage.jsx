import { useEffect, useState } from 'react';
import { CalendarDays, LogOut, Save, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import MyReservationsTab from '../components/account/MyReservationsTab.jsx';
import VerifiedReviewModal from '../components/account/VerifiedReviewModal.jsx';
import Footer from '../components/landing/Footer.jsx';
import Navbar from '../components/landing/Navbar.jsx';
import Badge from '../components/ui/Badge.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { cn } from '../utils/cn.js';

const DIETARY_OPTIONS = ['Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Pescatarian'];

/**
 * Customer Account Portal (/account) with profile settings and tabbed layout.
 * Reservations & verified reviews tabs are composed in PRs 66–67.
 */
export default function AccountPage() {
  const { user, logout, updateProfile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('reservations');
  const [reviewReservation, setReviewReservation] = useState(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [dietaryPreferences, setDietaryPreferences] = useState([]);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setPhone(user.phone || '');
    setDietaryPreferences(Array.isArray(user.dietaryPreferences) ? user.dietaryPreferences : []);
  }, [user]);

  const toggleDietary = (tag) => {
    setDietaryPreferences((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        dietaryPreferences,
      });
      toast({
        variant: 'success',
        title: 'Profile updated',
        description: 'Your dining preferences have been saved.',
      });
    } catch (err) {
      toast({
        variant: 'error',
        title: 'Update failed',
        description: err?.message || 'Unable to save profile changes.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    toast({ variant: 'info', title: 'Signed out', description: 'Until next evening at AMBRA.' });
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      <main className="ambra-shell py-12 sm:py-16">
        <div className="flex flex-col justify-between gap-6 border-b border-hairline pb-8 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-3">
              <p className="ambra-eyebrow">Guest Portal</p>
              <Badge variant="burgundy">{user?.role || 'guest'}</Badge>
            </div>
            <h1 className="mt-2 font-display text-[clamp(2.4rem,5vw,4.2rem)] uppercase leading-[0.9] text-ink">
              {user?.name || 'Your Table'}
            </h1>
            <p className="mt-2 text-sm text-ink-muted">{user?.email}</p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 self-start rounded-full border border-hairline bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-ink transition hover:border-burgundy hover:text-burgundy sm:self-auto"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign Out
          </button>
        </div>

        {/* Tabs */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-hairline pb-4" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reservations'}
            onClick={() => setActiveTab('reservations')}
            className={cn(
              'inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition',
              activeTab === 'reservations'
                ? 'bg-burgundy text-cream'
                : 'border border-hairline bg-white text-ink-muted hover:border-burgundy hover:text-burgundy',
            )}
          >
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            My Reservations
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'profile'}
            onClick={() => setActiveTab('profile')}
            className={cn(
              'inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition',
              activeTab === 'profile'
                ? 'bg-burgundy text-cream'
                : 'border border-hairline bg-white text-ink-muted hover:border-burgundy hover:text-burgundy',
            )}
          >
            <UserRound className="h-4 w-4" aria-hidden="true" />
            Profile &amp; Dietary
          </button>
        </div>

        <div className="mt-8">
          {activeTab === 'reservations' ? (
            <MyReservationsTab onLeaveReview={(res) => setReviewReservation(res)} />
          ) : (
            <form onSubmit={handleSaveProfile} className="ambra-card max-w-2xl space-y-6 p-6 sm:p-8">
              <div>
                <p className="ambra-eyebrow">Guest Profile</p>
                <h2 className="mt-1 font-display text-3xl text-ink">Personal Preferences</h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="acc-name" className="ambra-label">
                    Full Name
                  </label>
                  <input
                    id="acc-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="ambra-input"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="acc-phone" className="ambra-label">
                    Phone
                  </label>
                  <input
                    id="acc-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+39 055 ..."
                    className="ambra-input"
                  />
                </div>
              </div>

              <div>
                <span className="ambra-label">Saved Dietary Preferences</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {DIETARY_OPTIONS.map((tag) => {
                    const active = dietaryPreferences.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleDietary(tag)}
                        className={cn(
                          'rounded-full border px-4 py-2 text-xs font-bold transition',
                          active
                            ? 'border-burgundy bg-burgundy-soft text-burgundy'
                            : 'border-hairline bg-white text-ink-muted hover:border-burgundy/40',
                        )}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 rounded-full bg-burgundy px-7 py-3 text-xs font-bold uppercase tracking-[0.16em] text-cream transition hover:bg-burgundy-dark disabled:opacity-50"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                {savingProfile ? 'Saving…' : 'Save Preferences'}
              </button>
            </form>
          )}
        </div>
      </main>

      <Footer />

      <VerifiedReviewModal
        reservation={reviewReservation}
        onClose={() => setReviewReservation(null)}
      />
    </div>
  );
}
