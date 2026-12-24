import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useToast } from '@/components/feedback/ToastContext';

const STORAGE_KEY = 'atoz_guest_wishlist_v1';
const WishlistContext = createContext(null);

function readWishlist() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved.filter(id => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const [productIds, setProductIds] = useState(readWishlist);
  const { showToast } = useToast();

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(productIds));
  }, [productIds]);

  const toggleProduct = productId => {
    const saved = productIds.includes(productId);
    setProductIds(current => saved
      ? current.filter(id => id !== productId)
      : [...current, productId]);
    showToast(saved ? 'Removed from wishlist' : 'Saved to wishlist');
  };

  const value = useMemo(() => ({
    productIds,
    count: productIds.length,
    toggleProduct,
    isSaved: productId => productIds.includes(productId)
  }), [productIds]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used inside WishlistProvider');
  return context;
}
