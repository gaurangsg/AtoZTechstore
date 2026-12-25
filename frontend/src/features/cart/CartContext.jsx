import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { readUserCart, writeUserCart } from './cartStorage';
import { useToast } from '@/components/feedback/ToastContext';
import { useCustomerAuth, useRequireSignIn } from '@/features/auth/AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const { showToast } = useToast();
  const { user } = useCustomerAuth();
  const requireSignIn = useRequireSignIn();

  useEffect(() => {
    setItems(readUserCart(user?.id));
  }, [user?.id]);

  const updateItems = next => {
    if (!user) return;
    setItems(next);
    writeUserCart(user.id, next);
  };

  const addItem = (productId, variantId, quantity = 1) => {
    if (!requireSignIn()) {
      showToast('Sign in to add items to your cart');
      return false;
    }
    const existing = items.find(item => item.productId === productId && item.variantId === variantId);
    const next = existing
      ? items.map(item => item === existing ? { ...item, quantity: item.quantity + quantity } : item)
      : [...items, { productId, variantId, quantity }];
    updateItems(next);
    showToast('Added to your cart');
    return true;
  };

  const updateQuantity = (productId, variantId, quantity) => {
    if (!requireSignIn()) return;
    if (!Number.isInteger(quantity) || quantity < 1) return;
    updateItems(items.map(item =>
      item.productId === productId && item.variantId === variantId
        ? { ...item, quantity }
        : item
    ));
  };

  const removeItem = (productId, variantId) => {
    if (!requireSignIn()) return;
    updateItems(items.filter(item => !(item.productId === productId && item.variantId === variantId)));
  };

  const clearCart = () => {
    if (requireSignIn()) updateItems([]);
  };

  const value = useMemo(() => ({
    items,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    addItem,
    updateQuantity,
    removeItem,
    clearCart
  }), [items, user?.id, requireSignIn]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
