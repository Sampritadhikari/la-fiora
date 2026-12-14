import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import LaFioraLogo from '../components/LaFioraLogo';

export default function RegisterPage() {
  const { register } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (form.password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        address: form.address,
        password: form.password,
      });
      showToast('Welcome to La Fiora! Your guest profile is ready.');
      navigate('/account', { replace: true });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to register right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85dvh] bg-cream flex items-center justify-center py-16 px-4">
      <div className="w-full max-w-lg bg-white border border-gold/30 rounded-sm p-7 sm:p-10 shadow-editorial space-y-6">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <LaFioraLogo variant="dark" size="xl" sealOnly customLogoUrl={settings.logoUrl} cafeName={settings.cafeName} />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-espresso">
            Create Guest Account
          </h1>
          <p className="text-xs sm:text-sm text-espresso/75">
            Join Maison La Fiora for effortless table reservations and order tracking.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 bg-red-50 border border-red-200 text-red-900 rounded-sm text-sm"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="reg-name"
              className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
            >
              Full Name <span aria-hidden="true">*</span>
            </label>
            <input
              id="reg-name"
              type="text"
              required
              autoComplete="name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Your full name"
              className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
              >
                Email Address <span aria-hidden="true">*</span>
              </label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="you@example.com"
                className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-phone"
                className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
              >
                Phone Number
              </label>
              <input
                id="reg-phone"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+91 98000 00000"
                className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-address"
              className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
            >
              Delivery Address (Optional)
            </label>
            <input
              id="reg-address"
              type="text"
              autoComplete="street-address"
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              placeholder="Street, apartment, city"
              className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="reg-pass"
                className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
              >
                Password <span aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <input
                  id="reg-pass"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  aria-describedby="reg-pass-hint"
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  placeholder="Min. 6 characters"
                  className="w-full pl-4 pr-11 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-coffee hover:text-espresso"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <span id="reg-pass-hint" className="text-[11px] text-coffee mt-1 block">
                At least 6 characters.
              </span>
            </div>

            <div>
              <label
                htmlFor="reg-confirm"
                className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
              >
                Confirm Password <span aria-hidden="true">*</span>
              </label>
              <input
                id="reg-confirm"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                placeholder="Repeat password"
                className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold rounded-sm hover:bg-coffee transition-colors min-h-[48px] disabled:opacity-60"
          >
            <span>{submitting ? 'Creating Account…' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4 text-gold" aria-hidden="true" />
          </button>
        </form>

        <p className="pt-4 border-t border-gold/25 text-center text-sm text-espresso/75">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-espresso underline hover:text-coffee">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
