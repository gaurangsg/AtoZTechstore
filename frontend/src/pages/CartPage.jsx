import { Link } from 'react-router-dom';
import Seo from '@/components/seo/Seo';
import EmptyState from '@/components/feedback/EmptyState';
import { useCart } from '@/features/cart/CartContext';
import { allProducts } from '@/features/catalogue/products';

export default function CartPage() {
  const { items, itemCount, updateQuantity, removeItem, clearCart } = useCart();

  const resolved = items.map(item => {
    const product = allProducts.find(candidate => candidate.id === item.productId);
    const variant = product?.variants.find(candidate => candidate.id === item.variantId);
    return { ...item, product, variant };
  }).filter(item => item.product);

  return (
    <div className="page cart-page">
      <Seo title="Cart" description="Review your AtoZTechstore cart." canonicalPath="/cart" noindex />
      <header className="page-heading"><span className="eyebrow eyebrow-dark">Your account cart</span><h1>Your cart</h1></header>
      {!resolved.length ? (
        <EmptyState
          title="Your cart is empty"
          message="Browse the catalogue to add a product."
          action={<Link className="button button-primary" to="/shop">Shop products</Link>}
        />
      ) : (
        <div className="cart-layout">
          <div className="cart-list">
            {resolved.map(item => (
              <article className="cart-row" key={`${item.productId}-${item.variantId}`}>
                <div className="cart-row-media">
                  <img src={item.product.images[0].src} alt={item.product.images[0].alt} loading="lazy" />
                </div>
                <div className="cart-row-copy">
                  <span>{item.product.category}</span>
                  <h2>{item.product.name}</h2>
                  <p>{item.variant?.name}</p>
                  <button type="button" className="text-action" onClick={() => removeItem(item.productId, item.variantId)}>Remove</button>
                </div>
                <div className="quantity-control" aria-label={`Quantity for ${item.product.name}`}>
                  <button type="button" aria-label="Decrease quantity" onClick={() => updateQuantity(item.productId, item.variantId, item.quantity - 1)} disabled={item.quantity <= 1}>−</button>
                  <span>{item.quantity}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => updateQuantity(item.productId, item.variantId, item.quantity + 1)}>+</button>
                </div>
              </article>
            ))}
            <button type="button" className="text-action" onClick={clearCart}>Clear cart</button>
          </div>
          <aside className="order-summary">
            <h2>Order summary</h2>
            <dl><div><dt>Items</dt><dd>{itemCount}</dd></div><div><dt>Subtotal</dt><dd>Calculated at checkout</dd></div></dl>
            <Link className="button button-primary button-full" to="/checkout">Continue to checkout</Link>
            <p>Prices, stock and delivery charges are verified on the server before an order is created.</p>
          </aside>
        </div>
      )}
    </div>
  );
}
