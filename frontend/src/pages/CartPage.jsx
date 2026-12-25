import { ArrowRight, Check, ChevronLeft, Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import Seo from '@/components/seo/Seo';
import ProductCard from '@/features/catalogue/ProductCard';
import { useCart } from '@/features/cart/CartContext';
import { allProducts } from '@/features/catalogue/products';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

function priceFor(product) {
  const amount = Number(product?.displayPrice?.replace(/[^\d]/g, '') || 0);
  return Number.isFinite(amount) ? amount : 0;
}

export default function CartPage() {
  const { items, itemCount, updateQuantity, removeItem, clearCart } = useCart();

  const resolved = items.map(item => {
    const product = allProducts.find(candidate => candidate.id === item.productId);
    const variant = product?.variants.find(candidate => candidate.id === item.variantId);
    return { ...item, product, variant };
  }).filter(item => item.product);
  const knownSubtotal = resolved.reduce((sum, item) => sum + priceFor(item.product) * item.quantity, 0);
  const hasPendingPrice = resolved.some(item => priceFor(item.product) === 0);
  const freeDeliveryTarget = 599;
  const deliveryProgress = Math.min(100, (knownSubtotal / freeDeliveryTarget) * 100);
  const suggestions = allProducts.filter(product => !resolved.some(item => item.productId === product.id)).slice(0, 3);

  return (
    <div className="page cart-page modern-cart">
      <Seo title="Cart" description="Review your AtoZTechstore cart." canonicalPath="/cart" noindex />
      <header className="modern-cart-heading">
        <div>
          <span className="eyebrow eyebrow-dark">Your selection</span>
          <h1>Your cart<span>.</span></h1>
          <p>Take a moment to review your picks before checkout.</p>
        </div>
        <div className="modern-cart-count" aria-label={`${itemCount} items in cart`}>
          <span className="modern-cart-count-icon"><ShoppingBag size={19} aria-hidden="true" /></span>
          <span><strong>{itemCount}</strong><small>{itemCount === 1 ? 'item' : 'items'} selected</small></span>
        </div>
      </header>

      {!resolved.length ? (
        <>
          <section className="modern-cart-empty">
            <div className="modern-cart-empty-visual" aria-hidden="true">
              <span className="empty-orbit empty-orbit-one" />
              <span className="empty-orbit empty-orbit-two" />
              <div className="empty-bag-mark"><ShoppingBag size={43} strokeWidth={1.45} /></div>
              <div className="empty-product-float empty-product-one"><img src={allProducts[0].images[0].src} alt="" /></div>
              <div className="empty-product-float empty-product-two"><img src={allProducts[2].images[0].src} alt="" /></div>
              <span className="empty-sparkle">✦</span>
            </div>
            <div className="modern-cart-empty-copy">
              <span className="cart-mini-label">A good find is one click away</span>
              <h2>Your next favorite<br />starts here.</h2>
              <p>Your cart is waiting for something useful, thoughtful, or just a little delightful. Explore the collection and choose what feels right.</p>
              <Link className="button button-primary" to="/shop">Explore the collection <ArrowRight size={17} aria-hidden="true" /></Link>
              <div className="cart-reassurance"><Check size={15} aria-hidden="true" /><span>No payment until you review your order</span></div>
            </div>
          </section>
          <section className="modern-cart-recommendations" aria-labelledby="empty-cart-discover-title">
            <div className="modern-cart-section-heading">
              <div><span className="eyebrow eyebrow-dark">A few ideas</span><h2 id="empty-cart-discover-title">Popular picks to get you started</h2></div>
              <Link to="/shop">View all <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            <div className="product-card-grid">{allProducts.slice(0, 3).map(product => <ProductCard key={product.id} product={product} />)}</div>
          </section>
        </>
      ) : (
        <>
          <div className="modern-cart-layout">
            <section className="modern-cart-items-panel" aria-labelledby="cart-items-title">
              <div className="modern-cart-panel-heading">
                <div><span className="eyebrow eyebrow-dark">Looking good</span><h2 id="cart-items-title">Your picks <span>({resolved.length})</span></h2></div>
                <button type="button" className="modern-cart-clear" onClick={clearCart}>Clear cart</button>
              </div>
              <div className="modern-cart-items">
                {resolved.map(item => {
                  const unitPrice = priceFor(item.product);
                  return (
                    <article className="modern-cart-item" key={`${item.productId}-${item.variantId}`}>
                      <Link className="modern-cart-item-image" to={`/products/${item.product.slug}`} aria-label={`View ${item.product.name}`}>
                        <img src={item.product.images[0].src} alt={item.product.images[0].alt} loading="lazy" />
                      </Link>
                      <div className="modern-cart-item-details">
                        <span className="product-category">{item.product.category}</span>
                        <h3><Link to={`/products/${item.product.slug}`}>{item.product.name}</Link></h3>
                        <p>{item.variant?.name || 'Standard option'}</p>
                        <button type="button" className="modern-cart-remove" onClick={() => removeItem(item.productId, item.variantId)}><Trash2 size={14} aria-hidden="true" /> Remove</button>
                      </div>
                      <div className="modern-cart-item-controls">
                        <div className="modern-quantity-control" aria-label={`Quantity for ${item.product.name}`}>
                          <button type="button" aria-label="Decrease quantity" onClick={() => updateQuantity(item.productId, item.variantId, item.quantity - 1)} disabled={item.quantity <= 1}><Minus size={14} aria-hidden="true" /></button>
                          <span>{item.quantity}</span>
                          <button type="button" aria-label="Increase quantity" onClick={() => updateQuantity(item.productId, item.variantId, item.quantity + 1)}><Plus size={14} aria-hidden="true" /></button>
                        </div>
                        <strong>{unitPrice ? currency.format(unitPrice * item.quantity) : 'Price to confirm'}</strong>
                        {unitPrice > 0 && <small>{currency.format(unitPrice)} each</small>}
                      </div>
                    </article>
                  );
                })}
              </div>
              <Link className="modern-cart-continue" to="/shop"><ChevronLeft size={16} aria-hidden="true" /> Continue browsing</Link>
            </section>

            <aside className="modern-cart-summary">
              <span className="eyebrow">Almost there</span>
              <h2>Order summary</h2>
              <div className="modern-cart-summary-line"><span>Items</span><strong>{itemCount}</strong></div>
              <div className="modern-cart-summary-line"><span>Estimated subtotal</span><strong>{knownSubtotal ? currency.format(knownSubtotal) : 'To confirm'}</strong></div>
              <div className="modern-cart-summary-line"><span>Delivery</span><strong>{knownSubtotal >= freeDeliveryTarget ? 'Free' : 'Free above ₹599'}</strong></div>
              <div className="cart-delivery-progress" aria-label={hasPendingPrice ? 'Delivery will be confirmed with AtoZ' : knownSubtotal >= freeDeliveryTarget ? 'Free delivery unlocked' : `Add ₹${freeDeliveryTarget - knownSubtotal} to unlock free delivery`}>
                <div className="cart-delivery-progress-copy">{hasPendingPrice
                  ? <span>Delivery is confirmed with AtoZ</span>
                  : knownSubtotal >= freeDeliveryTarget
                  ? <strong>Free delivery unlocked</strong>
                  : <span>Add <strong>{currency.format(freeDeliveryTarget - knownSubtotal)}</strong> for free delivery</span>}</div>
                <div className="cart-delivery-progress-track"><span style={{ width: `${hasPendingPrice ? 0 : deliveryProgress}%` }} /></div>
              </div>
              <div className="modern-cart-summary-total"><span>Estimated total</span><strong>{knownSubtotal ? currency.format(knownSubtotal) : 'To confirm'}</strong></div>
              {hasPendingPrice && <p className="modern-cart-price-note">Some products have a price waiting for confirmation. We’ll confirm the final total before payment.</p>}
              <Link className="button button-primary button-full modern-cart-checkout" to="/checkout">Continue to checkout <ArrowRight size={17} aria-hidden="true" /></Link>
              <div className="modern-cart-secure"><ShieldCheck size={18} aria-hidden="true" /><span><strong>Checkout with confidence</strong><small>We confirm your final price and delivery details before payment.</small></span></div>
            </aside>
          </div>

          {suggestions.length > 0 && <section className="modern-cart-recommendations" aria-labelledby="cart-discover-title">
            <div className="modern-cart-section-heading">
              <div><span className="eyebrow eyebrow-dark">Made for your shortlist</span><h2 id="cart-discover-title">You might like these too</h2></div>
              <Link to="/shop">Browse all <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            <div className="product-card-grid">{suggestions.map(product => <ProductCard key={product.id} product={product} />)}</div>
          </section>}
        </>
      )}
    </div>
  );
}
