import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BadgeCheck, Check, Heart, MapPin, MessageCircle, Minus, Plus, Share2, ShieldCheck, ShoppingCart, Truck } from 'lucide-react';
import Seo from '@/components/seo/Seo';
import { allProducts } from '@/features/catalogue/products';
import { useCart } from '@/features/cart/CartContext';
import { useWishlist } from '@/features/wishlist/WishlistContext';
import { useToast } from '@/components/feedback/ToastContext';

const ownerPhone = '917498088314';
const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export default function ProductPage() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const product = allProducts.find(item => item.slug === slug || item.legacySlugs?.includes(slug));
  const { addItem } = useCart();
  const { showToast } = useToast();
  const { isSaved, toggleProduct } = useWishlist();
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [zoomed, setZoomed] = useState(false);
  const [showStickyBuy, setShowStickyBuy] = useState(false);

  useEffect(() => {
    setSelectedImageIndex(0);
    setSelectedVariant(null);
    setQuantity(1);
    setZoomed(false);
  }, [slug]);

  useEffect(() => {
    const updateStickyBuy = () => setShowStickyBuy(window.scrollY > 560);
    updateStickyBuy();
    window.addEventListener('scroll', updateStickyBuy, { passive: true });
    return () => window.removeEventListener('scroll', updateStickyBuy);
  }, []);

  if (!product) {
    return (
      <div className="page page-narrow product-not-found">
        <span className="eyebrow eyebrow-dark">PRODUCT NOT FOUND</span>
        <h1>We couldn&apos;t find that item.</h1>
        <Link className="button button-primary" to="/shop">Browse the collection</Link>
      </div>
    );
  }

  const activeVariant = selectedVariant || product.variants[0]?.id || null;
  const unitPrice = Number(String(product.displayPrice || '').replace(/[^\d]/g, '')) || null;
  const orderTotal = unitPrice ? inr.format(unitPrice * quantity) : product.displayPrice;
  const currentImage = product.images[selectedImageIndex] || product.images[0];
  const saved = isSaved(product.id);
  const itemUrl = typeof window !== 'undefined' ? window.location.href : '';
  const ownerMessage = encodeURIComponent(`Hi AtoZTechstore, I have a question about ${product.name}.`);

  async function shareProduct() {
    try {
      if (navigator.share) await navigator.share({ title: product.name, text: product.model, url: itemUrl });
      else {
        await navigator.clipboard.writeText(itemUrl);
        showToast('Product link copied');
      }
    } catch (error) {
      if (error?.name !== 'AbortError') showToast('Could not share this product');
    }
  }

  function buyNow() {
    if (addItem(product.id, activeVariant, quantity)) navigate('/checkout');
  }

  function addSelectedToCart() {
    addItem(product.id, activeVariant, quantity);
  }

  return (
    <div className="page product-page product-page-commerce">
      <Seo title={product.name} description={product.description} canonicalPath={`/products/${product.slug}`} />
      <nav className="breadcrumbs product-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span aria-hidden="true">›</span><Link to="/shop">Shop</Link><span aria-hidden="true">›</span><span aria-current="page">{product.name}</span>
      </nav>

      <div className="product-detail-layout">
        <section className="product-gallery product-gallery-commerce" aria-label={`${product.name} images`}>
          <div className="product-gallery-main product-gallery-main-commerce">
            <button
              type="button"
              className={`product-gallery-zoom-trigger${zoomed ? ' is-zoomed' : ''}`}
              onClick={() => setZoomed(value => !value)}
              aria-label={zoomed ? 'Fit product image to view' : 'Zoom product image'}
              aria-pressed={zoomed}
            >
              <img src={currentImage.src} alt={currentImage.alt} fetchPriority={selectedImageIndex === 0 ? 'high' : undefined} />
              <span>{zoomed ? 'Click to fit' : 'Hover to zoom · click to expand'}</span>
            </button>
          </div>
          {product.images.length > 1 && (
            <div className="product-gallery-thumbnails product-gallery-thumbnails-commerce" role="group" aria-label="Choose a product photo">
              {product.images.map((image, index) => (
                <button
                  type="button"
                  key={image.src}
                  className={index === selectedImageIndex ? 'is-selected' : ''}
                  aria-label={`Show ${image.label}`}
                  aria-pressed={index === selectedImageIndex}
                  onClick={() => { setSelectedImageIndex(index); setZoomed(false); }}
                >
                  <img src={image.src} alt="" loading="lazy" />
                  <span>{image.label}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="product-info-panel product-info-panel-reference" aria-labelledby="product-title">
          <div className="product-info-heading">
            <span className="product-info-category">{product.category}</span>
            <h1 id="product-title">{product.name}</h1>
            <p className="product-info-model">{product.model}</p>
            <div className="product-info-seller"><BadgeCheck size={16} aria-hidden="true" /><span>Sold by <strong>AtoZTechstore</strong></span></div>
          </div>

          <section className="reference-price-panel" aria-label="Price and availability">
            <div className="reference-price-main"><span>Price</span><strong>{product.displayPrice ?? 'Ask for price'}</strong><small>Listed price · final details confirmed by AtoZ</small></div>
            <div className="reference-price-total"><span>YOUR ORDER TOTAL</span><strong>{orderTotal}</strong><small>{quantity} {quantity === 1 ? 'piece' : 'pieces'} · updates with quantity</small></div>
            <div className="reference-price-status"><span className="product-stock-dot" /><span>Availability and delivery confirmed by the owner</span></div>
          </section>

          <div className="reference-benefit-list">
            <div><BadgeCheck size={17} aria-hidden="true" /><p><strong>One piece is welcome.</strong> Shop the listed price without stocking up.</p></div>
            <div><Truck size={17} aria-hidden="true" /><p><strong>Free delivery above ₹599.</strong> Delivery details are confirmed with the owner.</p></div>
          </div>

          {product.variants.length > 1 && (
            <fieldset className="product-option-fieldset reference-variants">
              <legend>Choose a style</legend>
              <div className="product-option-list">
                {product.variants.map(variant => (
                  <label key={variant.id} className={activeVariant === variant.id ? 'is-selected' : ''}>
                    <input type="radio" name="product-variant" checked={activeVariant === variant.id} onChange={() => setSelectedVariant(variant.id)} value={variant.id} />
                    <span>{variant.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div className="reference-purchase-controls">
            <div className="product-buy-box-quantity">
              <span>Quantity <small>· {product.displayPrice ?? ''} each</small></span>
              <div className="quantity-control" aria-label="Quantity">
                <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(value => Math.max(1, value - 1))} disabled={quantity <= 1}><Minus size={15} aria-hidden="true" /></button>
                <span aria-live="polite">{quantity}</span>
                <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(value => value + 1)}><Plus size={15} aria-hidden="true" /></button>
              </div>
            </div>
            <div className="reference-secondary-actions">
              <button type="button" className={`product-buy-wishlist${saved ? ' is-saved' : ''}`} aria-pressed={saved} onClick={() => toggleProduct(product.id)}><Heart size={17} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" /> {saved ? 'Saved' : 'Wishlist'}</button>
              <button type="button" className="product-buy-wishlist" onClick={shareProduct}><Share2 size={16} aria-hidden="true" /> Share</button>
            </div>
          </div>

          <div className="reference-primary-actions">
            <button type="button" className="button reference-add-to-cart" onClick={addSelectedToCart}><ShoppingCart size={17} aria-hidden="true" /> Add to cart</button>
            <button type="button" className="button reference-buy-now" onClick={buyNow}>Buy now</button>
          </div>
          <div className="product-buy-box-assurance"><ShieldCheck size={17} aria-hidden="true" /><span>Choose COD or UPI after saving your order. The owner will confirm payment and delivery with you on WhatsApp.</span></div>
          <a className="product-buy-contact" href={`https://wa.me/${ownerPhone}?text=${ownerMessage}`} target="_blank" rel="noreferrer"><MessageCircle size={16} aria-hidden="true" /> Ask the owner about this product</a>
        </section>
      </div>

      <section className="product-full-details product-full-details-reference" aria-labelledby="product-details-title">
        <div className="product-full-details-heading"><span className="eyebrow eyebrow-dark">ABOUT THIS PRODUCT</span><h2 id="product-details-title">Product details</h2></div>
        <div className="product-details-reference-layout">
          <div className="product-detail-accordions">
            <details open><summary><span>01</span><strong>Description</strong><i aria-hidden="true">+</i></summary><p>{product.description}</p></details>
            <details><summary><span>02</span><strong>Features &amp; benefits</strong><i aria-hidden="true">+</i></summary><ul>{product.specifications.slice(0, 4).map(specification => <li key={specification}><Check size={15} aria-hidden="true" />{specification}</li>)}</ul></details>
            <details><summary><span>03</span><strong>Specifications</strong><i aria-hidden="true">+</i></summary><dl>{product.specifications.map((specification, index) => <div key={specification}><dt>{product.specificationLabels?.[index] || 'Product detail'}</dt><dd>{specification}</dd></div>)}</dl></details>
            <details><summary><span>04</span><strong>Delivery &amp; payment</strong><i aria-hidden="true">+</i></summary><p>Place your order, then continue to WhatsApp. The owner will confirm delivery and whether you prefer COD or UPI.</p></details>
          </div>
          <aside className="reference-at-glance" aria-label="Product overview">
            <span className="eyebrow eyebrow-dark">AT A GLANCE</span>
            <strong>{product.displayPrice ?? 'Ask for price'}</strong>
            <p>Listed price · availability confirmed by the owner</p>
            <div><span>Seller</span><b>AtoZTechstore</b></div>
            <div><span>Payment</span><b>COD or UPI via WhatsApp</b></div>
            <button type="button" className="button reference-add-to-cart" onClick={addSelectedToCart}><ShoppingCart size={16} aria-hidden="true" /> Add to cart</button>
            <button type="button" className="button reference-buy-now" onClick={buyNow}>Buy now</button>
          </aside>
        </div>
        <div className="product-full-details-footer"><MapPin size={17} aria-hidden="true" /><span>Delivery, availability and payment are confirmed with AtoZ after the order is saved.</span></div>
      </section>

      {showStickyBuy && (
        <div className="product-sticky-buy-bar" role="region" aria-label="Quick purchase actions">
          <img src={product.images[0].src} alt="" />
          <strong>{product.name}</strong>
          <span>{product.displayPrice ?? 'Ask for price'}</span>
          <button type="button" className="button reference-add-to-cart" onClick={addSelectedToCart}>Add to cart</button>
          <button type="button" className="button reference-buy-now" onClick={buyNow}>Buy now</button>
        </div>
      )}
    </div>
  );
}
