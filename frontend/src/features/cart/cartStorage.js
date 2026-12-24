const CART_KEY = 'atoz_guest_cart_v1';

export function readGuestCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(item =>
      item &&
      typeof item.productId === 'string' &&
      typeof item.variantId === 'string' &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0
    );
  } catch {
    return [];
  }
}

export function writeGuestCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

export function clearGuestCart() {
  localStorage.removeItem(CART_KEY);
}
