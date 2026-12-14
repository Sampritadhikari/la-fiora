import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import LaFioraLogo from '../components/LaFioraLogo';

export default function LoginPage() {
  const { login } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const data = await login({ email, password });
      showToast(`Welcome back, ${data.user.name}.`);
      navigate(data.user.role === 'admin' ? '/admin' : redirectTo, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to sign in.';
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82dvh] bg-cream flex items-center justify-center py-16 px-4">
      <div className="w-full max-w-md bg-white border border-gold/30 rounded-sm p-7 sm:p-10 shadow-editorial space-y-6">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <LaFioraLogo variant="dark" size="xl" sealOnly customLogoUrl={settings.logoUrl} cafeName={settings.cafeName} />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-espresso">
            Guest Sign In
          </h1>
          <p className="text-xs sm:text-sm text-espresso/75">
            Access your La Fiora orders, table bookings, and salon profile.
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
              htmlFor="login-email"
              className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="guest@example.com"
              className="w-full px-4 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs uppercase tracking-[0.16em] text-coffee font-medium mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-4 pr-12 py-3 bg-cream/50 border border-espresso/20 rounded-sm min-h-[48px]"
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
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 bg-espresso text-cream text-xs uppercase tracking-[0.2em] font-semibold rounded-sm hover:bg-coffee transition-colors min-h-[48px] disabled:opacity-60"
          >
            <span>{submitting ? 'Signing In…' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4 text-gold" aria-hidden="true" />
          </button>
        </form>

        <div className="pt-5 border-t border-gold/25 text-center space-y-3 text-sm">
          <p className="text-espresso/75">
            New to La Fiora?{' '}
            <Link to="/register" className="font-semibold text-espresso underline hover:text-coffee">
              Create an Account
            </Link>
          </p>
          <p>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-coffee hover:text-espresso"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Admin Salon Portal</span>
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
