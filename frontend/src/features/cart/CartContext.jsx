import { createContext, useContext, useMemo, useState } from 'react';
import { readGuestCart, writeGuestCart } from './cartStorage';
import { useToast } from '@/components/feedback/ToastContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readGuestCart());
  const { showToast } = useToast();

  const updateItems = next => {
    setItems(next);
    writeGuestCart(next);
  };

  const addItem = (productId, variantId, quantity = 1) => {
    const existing = items.find(item => item.productId === productId && item.variantId === variantId);
    const next = existing
      ? items.map(item => item === existing ? { ...item, quantity: item.quantity + quantity } : item)
      : [...items, { productId, variantId, quantity }];
    updateItems(next);
    showToast('Added to guest cart');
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

  const clearCart = () => updateItems([]);

  const value = useMemo(() => ({
    items,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    addItem,
    updateQuantity,
    removeItem,
    clearCart
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
