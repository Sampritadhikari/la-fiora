import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  User,
  Menu,
  X,
  ShieldCheck,
  LogOut,
  Calendar,
} from 'lucide-react';
import LaFioraLogo from './LaFioraLogo';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/menu', label: 'Menu' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/reservations', label: 'Reserve' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { settings } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = location.pathname === '/';
  const transparentMode = isHome && !scrolled && !mobileOpen;

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        transparentMode
          ? 'bg-gradient-to-b from-espresso/85 via-espresso/55 to-transparent text-cream'
          : 'bg-cream/95 backdrop-blur-md text-espresso border-b border-gold/30 shadow-sm'
      }`}
    >
      <a
        href="#main-content"
        className="visually-hidden fixed top-3 left-3 z-50 bg-espresso text-cream px-4 py-2 text-sm font-medium rounded-sm border border-gold"
      >
        Skip to main content
      </a>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="shrink-0" aria-label={`${settings.cafeName} Home`}>
            <LaFioraLogo
              variant={transparentMode ? 'light' : 'dark'}
              customLogoUrl={settings.logoUrl}
              cafeName={settings.cafeName}
              showTagline
              size="sm"
            />
          </Link>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `relative py-1 text-xs font-medium uppercase tracking-[0.18em] transition-colors ${
                    isActive
                      ? transparentMode
                        ? 'text-gold'
                        : 'text-coffee'
                      : transparentMode
                      ? 'text-cream/90 hover:text-gold'
                      : 'text-espresso/80 hover:text-espresso'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{link.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-gold"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/reservations"
              className={`hidden xl:inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-[0.16em] font-medium border transition-colors ${
                transparentMode
                  ? 'border-gold/70 text-cream hover:bg-gold hover:text-espresso'
                  : 'border-espresso text-espresso hover:bg-espresso hover:text-cream'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Book Table</span>
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping cart with ${itemCount} items`}
              className={`relative inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-2.5 rounded-sm transition-colors ${
                transparentMode ? 'hover:bg-white/10 text-cream' : 'hover:bg-beige/70 text-espresso'
              }`}
            >
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1 rounded-full bg-gold text-espresso text-[11px] font-semibold flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-2">
                {isAdmin && (
                  <Link
                    to="/admin"
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium tracking-wider uppercase rounded-sm border transition-colors ${
                      transparentMode
                        ? 'border-gold/60 text-gold hover:bg-gold hover:text-espresso'
                        : 'border-gold text-espresso bg-beige/60 hover:bg-gold/30'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Admin</span>
                  </Link>
                )}
                <Link
                  to="/account"
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium tracking-wide rounded-sm transition-colors ${
                    transparentMode ? 'hover:bg-white/10 text-cream' : 'hover:bg-beige/70 text-espresso'
                  }`}
                >
                  <User className="w-4 h-4 text-gold" aria-hidden="true" />
                  <span className="max-w-[100px] truncate">{user?.name?.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  className={`p-2 rounded-sm transition-colors ${
                    transparentMode ? 'hover:bg-white/10 text-cream/80' : 'hover:bg-beige/70 text-espresso/75'
                  }`}
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className={`hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium uppercase tracking-[0.15em] rounded-sm transition-colors ${
                  transparentMode
                    ? 'bg-gold text-espresso hover:bg-cream'
                    : 'bg-espresso text-cream hover:bg-coffee'
                }`}
              >
                <User className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign In</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-panel"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={`lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-sm transition-colors ${
                transparentMode ? 'text-cream hover:bg-white/10' : 'text-espresso hover:bg-beige/70'
              }`}
            >
              {mobileOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-panel"
          className="lg:hidden bg-cream text-espresso border-t border-gold/30 shadow-editorial px-4 py-5 space-y-2"
        >
          <nav aria-label="Mobile" className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-3 text-sm uppercase tracking-[0.16em] font-medium rounded-sm transition-colors ${
                    isActive ? 'bg-espresso text-gold' : 'text-espresso hover:bg-beige/70'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="pt-3 border-t border-gold/25 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/account"
                  className="flex items-center gap-2 px-3 py-3 text-sm font-medium rounded-sm bg-beige/60 text-espresso"
                >
                  <User className="w-4 h-4 text-coffee" aria-hidden="true" />
                  <span>My Account ({user?.name})</span>
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 px-3 py-3 text-sm font-medium rounded-sm bg-espresso text-gold"
                  >
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Admin Dashboard</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-3 text-sm font-medium rounded-sm border border-espresso/20 text-left hover:bg-beige/50"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  className="text-center py-3 text-xs uppercase tracking-[0.15em] font-medium bg-espresso text-cream rounded-sm"
                >
                  Customer Sign In
                </Link>
                <Link
                  to="/register"
                  className="text-center py-3 text-xs uppercase tracking-[0.15em] font-medium border border-espresso text-espresso rounded-sm"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
