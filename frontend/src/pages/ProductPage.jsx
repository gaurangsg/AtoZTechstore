import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Check, Heart, MapPin, MessageCircle, Minus, Plus, Share2, ShieldCheck, ShoppingCart, Truck } from 'lucide-react';
import Seo from '@/components/seo/Seo';
import Modal from '@/components/feedback/Modal';
import { allProducts } from '@/features/catalogue/products';
import { useCart } from '@/features/cart/CartContext';
import { useWishlist } from '@/features/wishlist/WishlistContext';
import { useToast } from '@/components/feedback/ToastContext';

const ownerPhone = '917498088314';

export default function ProductPage() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const product = allProducts.find(item => item.slug === slug || item.legacySlugs?.includes(slug));
  const { addItem } = useCart();
  const { showToast } = useToast();
  const [selectedVariant, setSelectedVariant] = useState(product?.variants[0]?.id || null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [imageZoomOpen, setImageZoomOpen] = useState(false);
  const { isSaved, toggleProduct } = useWishlist();

  if (!product) {
    return (
      <div className="page page-narrow product-not-found">
        <span className="eyebrow eyebrow-dark">PRODUCT NOT FOUND</span>
        <h1>We couldn’t find that item.</h1>
        <Link className="button button-primary" to="/shop">Browse the collection <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    );
  }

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
    if (addItem(product.id, selectedVariant, quantity)) navigate('/checkout');
  }

  return (
    <div className="page product-page product-page-commerce">
      <Seo title={product.name} description={product.description} canonicalPath={`/products/${product.slug}`} />
      <nav className="breadcrumbs product-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span>/</span><Link to="/shop">Shop</Link><span>/</span><span aria-current="page">{product.name}</span>
      </nav>

      <div className="product-detail-layout">
        <section className="product-gallery product-gallery-commerce" aria-label={`${product.name} images`}>
          <div className="product-gallery-main product-gallery-main-commerce">
            <button type="button" className="product-gallery-zoom-trigger" onClick={() => setImageZoomOpen(true)} aria-label={`Expand image: ${currentImage.alt}`}>
              <img src={currentImage.src} alt={currentImage.alt} />
              <span>Click image to enlarge</span>
            </button>
          </div>
          <div className="product-gallery-thumbnails product-gallery-thumbnails-commerce" role="group" aria-label="Choose a product image">
            {product.images.map((image, index) => (
              <button
                type="button"
                key={image.src}
                className={index === selectedImageIndex ? 'is-selected' : ''}
                aria-label={`Show image: ${image.label}`}
                aria-pressed={index === selectedImageIndex}
                onClick={() => setSelectedImageIndex(index)}
              >
                <img src={image.src} alt="" loading="lazy" />
                <span>{image.label}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="product-info-panel" aria-labelledby="product-title">
          <span className="product-info-category">{product.category}</span>
          <div className="product-info-title-row">
            <h1 id="product-title">{product.name}</h1>
            <button type="button" className="product-share-button" onClick={shareProduct} aria-label="Share product"><Share2 size={18} aria-hidden="true" /></button>
          </div>
          <p className="product-info-model">{product.model}</p>
          <div className="product-info-seller"><BadgeCheck size={16} aria-hidden="true" /><span>Sold by <strong>AtoZTechstore</strong></span></div>
          <p className="product-info-description">{product.description}</p>

          {product.variants.length > 1 && (
            <fieldset className="product-option-fieldset">
              <legend>Choose style <span>{product.variants.find(variant => variant.id === selectedVariant)?.name}</span></legend>
              <div className="product-option-list">
                {product.variants.map(variant => (
                  <label key={variant.id} className={selectedVariant === variant.id ? 'is-selected' : ''}>
                    <input type="radio" name="product-variant" checked={selectedVariant === variant.id} onChange={() => setSelectedVariant(variant.id)} value={variant.id} />
                    <span>{variant.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <section className="product-highlights" aria-labelledby="product-highlights-title">
            <h2 id="product-highlights-title">Product highlights</h2>
            <ul>
              {product.specifications.slice(0, 4).map(specification => (
                <li key={specification}><Check size={16} aria-hidden="true" /><span>{specification}</span></li>
              ))}
            </ul>
          </section>
        </section>

        <aside className="product-buy-box" aria-label="Purchase options">
          <div className="product-buy-box-price"><span>Price</span><strong>{product.displayPrice ?? 'Ask for price'}</strong><small>Listed price · confirm final details with AtoZ</small></div>
          <div className="product-stock-note"><i aria-hidden="true" /><span>Check current availability with the owner</span></div>
          <div className="product-buy-box-delivery"><Truck size={18} aria-hidden="true" /><span>Free delivery above <strong>₹599</strong></span></div>
          <div className="product-buy-box-quantity">
            <span>Quantity</span>
            <div className="quantity-control" aria-label="Quantity">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(value => Math.max(1, value - 1))} disabled={quantity <= 1}><Minus size={15} aria-hidden="true" /></button>
              <span aria-live="polite">{quantity}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(value => value + 1)}><Plus size={15} aria-hidden="true" /></button>
            </div>
          </div>
          <button type="button" className="button product-buy-add" onClick={() => addItem(product.id, selectedVariant, quantity)}><ShoppingCart size={18} aria-hidden="true" /> Add to cart</button>
          <button type="button" className="button button-primary product-buy-now" onClick={buyNow}>Buy now <ArrowRight size={18} aria-hidden="true" /></button>
          <div className="product-buy-box-assurance"><ShieldCheck size={17} aria-hidden="true" /><span>COD and UPI payment details are confirmed directly with the owner on WhatsApp after your order is saved.</span></div>
          <button type="button" className={`product-buy-wishlist${saved ? ' is-saved' : ''}`} aria-pressed={saved} onClick={() => toggleProduct(product.id)}>
            <Heart size={17} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" /> {saved ? 'Saved to wishlist' : 'Add to wishlist'}
          </button>
          <a className="product-buy-contact" href={`https://wa.me/${ownerPhone}?text=${ownerMessage}`} target="_blank" rel="noreferrer"><MessageCircle size={16} aria-hidden="true" /> Ask the owner about this product</a>
        </aside>
      </div>

      <section className="product-full-details" aria-labelledby="product-details-title">
        <div className="product-full-details-heading"><span className="eyebrow eyebrow-dark">MORE ABOUT THIS ITEM</span><h2 id="product-details-title">Details and specifications</h2></div>
        <p>{product.description}</p>
        <dl>{product.specifications.map((specification, index) => (
          <div key={specification}><dt>{product.specificationLabels?.[index] || 'Product detail'}</dt><dd>{specification}</dd></div>
        ))}</dl>
        <div className="product-full-details-footer"><MapPin size={17} aria-hidden="true" /><span>Delivery, availability and payment are confirmed with AtoZ after the order is saved.</span></div>
      </section>

      <Modal open={imageZoomOpen} onClose={() => setImageZoomOpen(false)} title={currentImage.label} className="product-image-modal">
        <img src={currentImage.src} alt={currentImage.alt} />
      </Modal>
    </div>
  );
}
