import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useToast } from '@/components/feedback/ToastContext';
import { useCustomerAuth, useRequireSignIn } from '@/features/auth/AuthContext';

const WishlistContext = createContext(null);

function wishlistKey(userId) {
  return `atoz_wishlist_v1:${userId}`;
}

function readWishlist(userId) {
  if (!userId) return [];
  try {
    const saved = JSON.parse(localStorage.getItem(wishlistKey(userId)) || '[]');
    return Array.isArray(saved) ? saved.filter(id => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const [productIds, setProductIds] = useState([]);
  const { showToast } = useToast();
  const { user } = useCustomerAuth();
  const requireSignIn = useRequireSignIn();

  useEffect(() => {
    setProductIds(readWishlist(user?.id));
  }, [user?.id]);

  const toggleProduct = productId => {
    if (!requireSignIn()) {
      showToast('Sign in to use your wishlist');
      return;
    }
    const saved = productIds.includes(productId);
    const next = saved
      ? productIds.filter(id => id !== productId)
      : [...productIds, productId];
    setProductIds(next);
    localStorage.setItem(wishlistKey(user.id), JSON.stringify(next));
    showToast(saved ? 'Removed from wishlist' : 'Saved to wishlist');
  };

  const value = useMemo(() => ({
    productIds,
    count: productIds.length,
    toggleProduct,
    isSaved: productId => productIds.includes(productId)
  }), [productIds, user?.id, requireSignIn]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used inside WishlistProvider');
  return context;
}
