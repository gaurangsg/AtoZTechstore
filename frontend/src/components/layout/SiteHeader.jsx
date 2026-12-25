import { useEffect, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { BadgeCheck, Menu, MessageCircle, Search, Heart, ShoppingCart, Truck, UserRound, X } from 'lucide-react';
import { useUI } from '@/hooks/useUI';
import { useCart } from '@/features/cart/CartContext';
import { useWishlist } from '@/features/wishlist/WishlistContext';
import { useCustomerAuth } from '@/features/auth/AuthContext';

const links = [
  ['Home', '/'],
  ['Shop', '/shop'],
  ['Categories', '/categories'],
  ['About', '/about'],
  ['Contact', '/contact']
];

export default function SiteHeader({ menuOpen, setMenuOpen }) {
  const { openSearch } = useUI();
  const { itemCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { user } = useCustomerAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="store-announcement" aria-label="Store information">
        <div className="store-announcement-inner">
          <span><Truck size={15} aria-hidden="true" /> Free delivery above ₹599</span>
          <span><BadgeCheck size={15} aria-hidden="true" /> Single-piece shopping on most products</span>
          <a href="https://wa.me/917498088314" target="_blank" rel="noreferrer"><MessageCircle size={15} aria-hidden="true" /> COD and UPI confirmed on WhatsApp</a>
        </div>
      </div>
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="AtoZTechstore home">
          <img className="brand-logo" src="/images/brand/atoztechstore-logo.svg" alt="" />
        </Link>

        <nav className={`desktop-nav${menuOpen ? ' is-open' : ''}`} aria-label="Primary navigation">
          {links.map(([label, to]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <button type="button" className="icon-button search-action" aria-label="Search" onClick={openSearch}>
            <Search size={20} aria-hidden="true" />
          </button>
          <Link className="icon-button desktop-only wishlist-header" to="/wishlist" aria-label={`Wishlist, ${wishlistCount} saved`}>
            <Heart size={20} aria-hidden="true" />
            {wishlistCount > 0 && <span className="cart-count">{wishlistCount}</span>}
          </Link>
          <Link className="icon-button account-action desktop-only" to={user ? '/account' : '/login'} aria-label={user ? 'View your account' : 'Sign in or create an account'}>
            <UserRound size={20} aria-hidden="true" />
          </Link>
          <Link className="icon-button cart-action" to="/cart" aria-label={`Cart, ${itemCount} items`}>
            <ShoppingCart size={20} aria-hidden="true" />
            {itemCount > 0 && <span className="cart-count">{itemCount}</span>}
          </Link>
          <button
            type="button"
            className="icon-button menu-toggle"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(value => !value)}
          >
            {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
