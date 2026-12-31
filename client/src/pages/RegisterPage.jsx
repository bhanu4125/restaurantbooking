import { useState } from 'react';
import { ArrowUpRight, Lock, Mail, Phone, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/landing/Navbar.jsx';
import EditorialImage from '../components/ui/EditorialImage.jsx';
import { media } from '../data/media.js';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { fieldErrorsToMap } from '../services/api.js';

/**
 * Editorial Split-Screen Registration Page (/register).
 */
export default function RegisterPage() {
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = {};
    if (name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Enter a valid email address';
    }
    if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setFormError('');
    setSubmitting(true);

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      toast({
        variant: 'success',
        title: 'Account created',
        description: 'Welcome to AMBRA Ristorante.',
      });
      navigate('/account', { replace: true });
    } catch (err) {
      if (err?.errors?.length) {
        setFieldErrors(fieldErrorsToMap(err.errors));
      }
      setFormError(err?.message || 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      <main className="ambra-shell py-10 sm:py-14">
        <div className="grid overflow-hidden rounded-[2rem] border border-hairline bg-cream-light shadow-editorial lg:grid-cols-12">
          <div className="relative hidden min-h-[580px] bg-ink lg:col-span-6 lg:block">
            <EditorialImage
              src={media.environment.zones['curated-wine-cellar'].src}
              alt={media.environment.zones['curated-wine-cellar'].alt}
              className="h-full w-full object-cover opacity-85"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute inset-x-8 bottom-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-cream/80">
                Guest Registry
              </p>
              <p className="mt-2 font-display text-4xl uppercase leading-[0.95] text-cream">
                Save your table &amp; cellar preferences.
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6 lg:p-12">
            <p className="ambra-eyebrow">Create Account</p>
            <h1 className="mt-2 font-display text-4xl uppercase text-ink sm:text-5xl">
              Join AMBRA
            </h1>

            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
              <div>
                <label htmlFor="reg-name" className="ambra-label flex items-center gap-1.5">
                  <UserRound className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Rossi"
                  className="ambra-input"
                  required
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs font-medium text-burgundy">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-email" className="ambra-label flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="elena@example.com"
                  className="ambra-input"
                  required
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs font-medium text-burgundy">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-phone" className="ambra-label flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                  Phone (Optional)
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+39 055 ..."
                  className="ambra-input"
                />
              </div>

              <div>
                <label htmlFor="reg-password" className="ambra-label flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                  Password (min 8 characters)
                </label>
                <input
                  id="reg-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="ambra-input"
                  required
                />
                {fieldErrors.password && (
                  <p className="mt-1 text-xs font-medium text-burgundy">{fieldErrors.password}</p>
                )}
              </div>

              {formError && (
                <p role="alert" className="rounded-xl bg-burgundy-soft px-4 py-2.5 text-xs font-semibold text-burgundy">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-cream shadow-lift transition hover:bg-burgundy-dark disabled:opacity-50"
              >
                {submitting ? 'Creating Account…' : 'Create Guest Account'}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-ink-muted">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-burgundy hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
