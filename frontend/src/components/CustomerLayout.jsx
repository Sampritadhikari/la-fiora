import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

const ROUTE_TITLES = {
  '/': 'LA FIORA | Where Every Moment Blooms',
  '/about': 'Our Heritage & Story | LA FIORA',
  '/menu': 'Artisanal Menu | LA FIORA',
  '/gallery': 'Visual Gallery | LA FIORA',
  '/reservations': 'Table Reservations | LA FIORA',
  '/reviews': 'Guest Chronicles & Reviews | LA FIORA',
  '/contact': 'Concierge & Contact | LA FIORA',
  '/cart': 'Your Order Bag | LA FIORA',
  '/checkout': 'Checkout | LA FIORA',
  '/login': 'Sign In | LA FIORA',
  '/register': 'Create Account | LA FIORA',
  '/account': 'My Salon Dashboard | LA FIORA',
};

export default function CustomerLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    document.title = ROUTE_TITLES[pathname] || 'LA FIORA | Luxury European Cafe';
  }, [pathname]);

  return (
    <div className="min-h-dvh flex flex-col bg-cream text-espresso">
      <Navbar />
      <main id="main-content" className={`flex-1 ${pathname === '/' ? '' : 'pt-20'}`}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
