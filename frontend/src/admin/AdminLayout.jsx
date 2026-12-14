import { useState, useEffect } from 'react';
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Coffee,
  FolderTree,
  ShoppingBag,
  Calendar,
  Users,
  MessageSquareQuote,
  Images,
  Mail,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import LaFioraLogo from '../components/LaFioraLogo';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Coffee },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/reservations', label: 'Reservations', icon: Calendar },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquareQuote },
  { to: '/admin/gallery', label: 'Gallery', icon: Images },
  { to: '/admin/messages', label: 'Contact Messages', icon: Mail },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
    document.title = 'Admin Dashboard | LA FIORA';
  }, [pathname]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-dvh bg-[#F8F4ED] text-espresso flex">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-espresso/60 z-40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        aria-label="Admin Navigation"
        className={`fixed lg:sticky top-0 left-0 z-50 h-dvh w-72 bg-espresso text-cream flex flex-col border-r border-gold/25 transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="px-6 py-5 border-b border-gold/20 flex items-center justify-between">
          <Link to="/admin" aria-label="La Fiora Admin Home">
            <LaFioraLogo
              variant="light"
              cafeName={settings.cafeName}
              customLogoUrl={settings.logoUrl}
              size="sm"
            />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 text-cream/80 hover:text-gold"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 text-sm rounded-sm transition-colors ${
                    isActive
                      ? 'bg-gold text-espresso font-semibold'
                      : 'text-cream/80 hover:bg-white/[0.06] hover:text-gold'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gold/20 space-y-2">
          <Link
            to="/"
            className="flex items-center justify-between px-4 py-2.5 text-xs uppercase tracking-[0.15em] text-gold border border-gold/35 rounded-sm hover:bg-gold hover:text-espresso transition-colors"
          >
            <span>Live Cafe Site</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs uppercase tracking-[0.15em] text-cream/75 hover:text-cream hover:bg-white/[0.06] rounded-sm transition-colors"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-cream/95 backdrop-blur-md border-b border-gold/30 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-sm hover:bg-beige/70 text-espresso"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <span className="text-xs uppercase tracking-[0.2em] text-coffee font-semibold">
              Maison Management Suite
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs sm:text-sm">
            <span className="hidden sm:inline text-coffee">Signed in as</span>
            <span className="font-semibold text-espresso px-3 py-1 bg-beige/70 rounded-sm border border-gold/30">
              {user?.name || 'Administrator'}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
