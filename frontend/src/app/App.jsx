import { useEffect, useLayoutEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { PhoneCall } from 'lucide-react';
import { routes } from './router';
import SiteHeader from '@/components/layout/SiteHeader';
import MobileBottomNav from '@/components/navigation/MobileBottomNav';
import SiteFooter from '@/components/layout/SiteFooter';
import ToastViewport from '@/components/feedback/ToastViewport';
import SearchOverlay from '@/components/feedback/SearchOverlay';
import { ToastProvider } from '@/components/feedback/ToastContext';
import { CartProvider } from '@/features/cart/CartContext';
import { WishlistProvider } from '@/features/wishlist/WishlistContext';
import { AuthProvider } from '@/features/auth/AuthContext';
import { UIProvider } from '@/hooks/useUI';

export default function App() {
  return (
    <AuthProvider>
      <UIProvider>
        <ToastProvider>
          <CartProvider>
            <WishlistProvider>
              <AppShell />
            </WishlistProvider>
          </CartProvider>
        </ToastProvider>
      </UIProvider>
    </AuthProvider>
  );
}

function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showStartupLoader, setShowStartupLoader] = useState(true);
  const { pathname, hash } = useLocation();
  const isCustomerAuthPage = pathname === '/login' || pathname === '/signup';
  const isAdminPage = pathname.startsWith('/admin');
  const isAdminLoginPage = pathname === '/admin/login';
  const isStorefrontPage = !isCustomerAuthPage && !isAdminPage;

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', menuOpen);
  }, [menuOpen]);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowStartupLoader(false), 760);
    return () => window.clearTimeout(timer);
  }, []);

  useLayoutEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <div className={`app-shell${isCustomerAuthPage ? ' customer-auth-shell' : ''}`}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      {isStorefrontPage && <SiteHeader menuOpen={menuOpen} setMenuOpen={setMenuOpen} />}
      <main key={pathname} id="main-content" className={`main-content${isCustomerAuthPage ? ' customer-auth-main' : ''}${isAdminLoginPage ? ' admin-auth-main' : ''}`}>
        <Routes>
          {routes.map(route => (
            <Route key={route.path} path={route.path} element={route.element} />
          ))}
        </Routes>
      </main>
      {isStorefrontPage && <SiteFooter />}
      {isStorefrontPage && <MobileBottomNav />}
      {!isAdminPage && (
        <a className="floating-call-button" href="tel:+917498088314" aria-label="Call AtoZTechstore at +91 7498088314">
          <PhoneCall size={21} aria-hidden="true" />
        </a>
      )}
      {isStorefrontPage && <SearchOverlay />}
      <ToastViewport />
      {showStartupLoader && (
        <div className="startup-loader" role="status" aria-label="Loading AtoZTechstore">
          <img src="/images/brand/atoz-loader.gif" alt="AtoZTechstore" />
        </div>
      )}
    </div>
  );
}
