import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { clearUserCart, readUserCart, writeUserCart } from './cartStorage';
import { useToast } from '@/components/feedback/ToastContext';
import { useCustomerAuth } from '@/features/auth/AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const { showToast } = useToast();
  const { user } = useCustomerAuth();

  useEffect(() => {
    const guestItems = readUserCart(null);
    const savedItems = user?.id ? readUserCart(user.id) : [];
    const mergedItems = [...savedItems];

    if (user?.id) {
      guestItems.forEach(guestItem => {
        const existing = mergedItems.find(item => item.productId === guestItem.productId && item.variantId === guestItem.variantId);
        if (existing) existing.quantity += guestItem.quantity;
        else mergedItems.push(guestItem);
      });
      if (guestItems.length) {
        writeUserCart(user.id, mergedItems);
        clearUserCart(null);
      }
    }

    setItems(user?.id ? mergedItems : guestItems);
  }, [user?.id]);

  const updateItems = next => {
    setItems(next);
    writeUserCart(user?.id, next);
  };

  const addItem = (productId, variantId, quantity = 1) => {
    if (!Number.isInteger(quantity) || quantity < 1) return false;
    const existing = items.find(item => item.productId === productId && item.variantId === variantId);
    const next = existing
      ? items.map(item => item === existing ? { ...item, quantity: item.quantity + quantity } : item)
      : [...items, { productId, variantId, quantity }];
    updateItems(next);
    showToast(`${quantity} ${quantity === 1 ? 'item' : 'items'} added to your cart`);
    return true;
  };

  const updateQuantity = (productId, variantId, quantity) => {
    if (!Number.isInteger(quantity) || quantity < 1) return;
    updateItems(items.map(item =>
      item.productId === productId && item.variantId === variantId
        ? { ...item, quantity }
        : item
    ));
  };

  const removeItem = (productId, variantId) => {
    updateItems(items.filter(item => !(item.productId === productId && item.variantId === variantId)));
  };

  const clearCart = () => {
    updateItems([]);
  };

  const value = useMemo(() => ({
    items,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    addItem,
    updateQuantity,
    removeItem,
    clearCart
  }), [items, user?.id]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
