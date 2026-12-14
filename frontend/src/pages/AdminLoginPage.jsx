import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import LaFioraLogo from '../components/LaFioraLogo';

export default function AdminLoginPage() {
  const { adminLogin, isAuthenticated, isAdmin } = useAuth();
  const { settings } = useSettings();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    document.title = 'Admin Portal | LA FIORA';
    if (isAuthenticated && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      await adminLogin({ email, password });
      showToast('Administrator portal authenticated.');
      navigate('/admin', { replace: true });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-espresso text-cream flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-[#3A2821] border border-gold/35 rounded-sm p-8 sm:p-10 shadow-editorial space-y-6">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <LaFioraLogo variant="light" size="xl" sealOnly customLogoUrl={settings.logoUrl} cafeName={settings.cafeName} />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-gold/15 border border-gold/35 rounded-full text-gold text-[11px] uppercase tracking-[0.2em]">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Curator & Admin Portal</span>
          </div>
          <h1 className="font-serif text-3xl font-semibold text-cream">
            Maison Administration
          </h1>
          <p className="text-xs text-cream/70">
            Authorized La Fiora management access only.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 bg-red-950/80 border border-red-400/50 text-red-100 rounded-sm text-sm"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs uppercase tracking-[0.16em] text-gold font-medium mb-1.5"
            >
              Administrator Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@lafiora.com"
              className="w-full px-4 py-3 bg-espresso/80 border border-gold/35 rounded-sm text-cream placeholder:text-cream/40 min-h-[48px]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs uppercase tracking-[0.16em] text-gold font-medium mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full pl-4 pr-12 py-3 bg-espresso/80 border border-gold/35 rounded-sm text-cream placeholder:text-cream/40 min-h-[48px]"
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gold/80 hover:text-gold"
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
            className="w-full py-3.5 bg-gold text-espresso text-xs uppercase tracking-[0.22em] font-semibold rounded-sm hover:bg-cream transition-colors min-h-[48px] disabled:opacity-60"
          >
            {submitting ? 'Authenticating…' : 'Enter Salon Dashboard'}
          </button>
        </form>

        <div className="pt-4 border-t border-gold/20 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-cream/75 hover:text-gold"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Customer Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
