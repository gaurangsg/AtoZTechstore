import { NavLink } from 'react-router-dom';
import { House, Heart, UserRound, Search } from 'lucide-react';
import { useUI } from '@/hooks/useUI';
import { useCart } from '@/features/cart/CartContext';

export default function MobileBottomNav() {
  const { openSearch } = useUI();
  const { itemCount } = useCart();

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <NavLink to="/" end><House size={20} aria-hidden="true" /><span>Home</span></NavLink>
      <button type="button" onClick={openSearch}><Search size={20} aria-hidden="true" /><span>Search</span></button>
      <NavLink to="/wishlist"><Heart size={20} aria-hidden="true" /><span>Wishlist</span></NavLink>
      <NavLink to="/cart" className="bottom-cart">
        <span className="cart-emoji" aria-hidden="true">🛒</span>
        {itemCount > 0 && <b>{itemCount}</b>}
        <span>Cart</span>
      </NavLink>
      <NavLink to="/account"><UserRound size={20} aria-hidden="true" /><span>Account</span></NavLink>
    </nav>
  );
}
