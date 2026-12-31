import { useState } from 'react';
import { ArrowUpRight, Lock, Mail } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/landing/Navbar.jsx';
import EditorialImage from '../components/ui/EditorialImage.jsx';
import { media } from '../data/media.js';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { fieldErrorsToMap } from '../services/api.js';

/**
 * Editorial Split-Screen Login Page (/login).
 */
export default function LoginPage() {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Enter a valid email address';
    }
    if (!password) {
      errors.password = 'Password is required';
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setFormError('');
    setSubmitting(true);

    try {
      const user = await login({ email: email.trim(), password });
      toast({
        variant: 'success',
        title: `Welcome back, ${user?.name?.split(' ')[0] || 'Guest'}`,
        description: 'Your AMBRA session is active.',
      });
      navigate(user?.role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) {
      if (err?.errors?.length) {
        setFieldErrors(fieldErrorsToMap(err.errors));
      }
      setFormError(err?.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Navbar />

      <main className="ambra-shell py-10 sm:py-14">
        <div className="grid overflow-hidden rounded-[2rem] border border-hairline bg-cream-light shadow-editorial lg:grid-cols-12">
          {/* Left editorial photo */}
          <div className="relative hidden min-h-[540px] bg-ink lg:col-span-6 lg:block">
            <EditorialImage
              src={media.environment.zones['intimate-dining'].src}
              alt={media.environment.zones['intimate-dining'].alt}
              className="h-full w-full object-cover opacity-85"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute inset-x-8 bottom-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-cream/80">
                Members&rsquo; Entrance
              </p>
              <p className="mt-2 font-display text-4xl uppercase leading-[0.95] text-cream">
                Your evening, remembered.
              </p>
            </div>
          </div>

          {/* Right form */}
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6 lg:p-12">
            <p className="ambra-eyebrow">Sign In</p>
            <h1 className="mt-2 font-display text-4xl uppercase text-ink sm:text-5xl">
              Welcome Back
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              Access your upcoming reservations, QR passes and favorite tables.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
              <div>
                <label htmlFor="login-email" className="ambra-label flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  placeholder="guest@ambra.restaurant"
                  autoComplete="email"
                  className="ambra-input"
                  required
                />
                {fieldErrors.email && (
                  <p className="mt-1.5 text-xs font-medium text-burgundy">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="login-password" className="ambra-label flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="ambra-input"
                  required
                />
                {fieldErrors.password && (
                  <p className="mt-1.5 text-xs font-medium text-burgundy">{fieldErrors.password}</p>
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
                {submitting ? 'Signing In…' : 'Sign In'}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-ink-muted">
              New to AMBRA?{' '}
              <Link to="/register" className="font-bold text-burgundy hover:underline">
                Create a guest account
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
