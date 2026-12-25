function cartKey(userId) {
  return `atoz_cart_v1:${userId || 'guest'}`;
}

export function readUserCart(userId) {
  try {
    const parsed = JSON.parse(localStorage.getItem(cartKey(userId)) || '[]');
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

export function writeUserCart(userId, items) {
  localStorage.setItem(cartKey(userId), JSON.stringify(items));
}

export function clearUserCart(userId) {
  localStorage.removeItem(cartKey(userId));
}
