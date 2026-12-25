import { useState } from 'react';
import { ArrowRight, Eye, Heart, ShoppingCart, Star } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '@/features/cart/CartContext';
import { useWishlist } from '@/features/wishlist/WishlistContext';
import DeferredProductStudio from '@/components/media/DeferredProductStudio';
import Modal from '@/components/feedback/Modal';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]?.id || null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [show3d, setShow3d] = useState(false);
  const { addItem } = useCart();
  const { isSaved, toggleProduct } = useWishlist();
  const saved = isSaved(product.id);
  const openQuickView = () => {
    setSelectedImageIndex(0);
    setShow3d(false);
    setQuickViewOpen(true);
  };
  const buyNow = quantity => {
    if (addItem(product.id, selectedVariant, quantity)) navigate('/checkout');
  };
  const addToCart = quantity => addItem(product.id, selectedVariant, quantity);

  return (
    <>
      <article className="product-card">
        <div className="product-card-media">
          <button type="button" className="product-card-image-link" aria-label={`View ${product.name}`} onClick={openQuickView}>
            <img className="product-card-image" src={product.images[0].src} alt={product.images[0].alt} loading="lazy" />
          </button>
          <button
            type="button"
            className={`wishlist-button${saved ? ' is-saved' : ''}`}
            aria-label={`${saved ? 'Remove' : 'Save'} ${product.name} ${saved ? 'from' : 'to'} wishlist`}
            aria-pressed={saved}
            onClick={() => toggleProduct(product.id)}
          >
            <Heart size={18} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
          <button type="button" className="product-quick-view" aria-label={`Quick view ${product.name}`} onClick={openQuickView}>
            <Eye size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="product-card-body">
          <span className="product-category">{product.category}</span>
          <h3><button type="button" className="product-card-title-button" onClick={openQuickView}>{product.name}</button></h3>
          <p className="product-card-subtitle">{product.model}</p>
          {product.rating !== null && product.reviewCount !== null && (
            <div className="product-rating" aria-label={`Rated ${product.rating} out of 5 from ${product.reviewCount} reviews`}>
              <Star size={14} fill="currentColor" aria-hidden="true" />
              <strong>{product.rating.toFixed(1)}</strong>
              <span>({product.reviewCount})</span>
            </div>
          )}
          {product.variants.length > 1 && (
            <div className="variant-pills" aria-label="Available variants">
              {product.variants.map(item => (
                <button
                  type="button"
                  key={item.id}
                  className={item.id === selectedVariant ? 'is-selected' : ''}
                  aria-pressed={item.id === selectedVariant}
                  onClick={() => setSelectedVariant(item.id)}
                >
                  {item.name}
                </button>
              ))}
            </div>
          )}
          <div className="product-card-actions">
            <strong className="product-card-price">{product.displayPrice ?? '₹00'}</strong>
            <div className="product-card-buy-actions">
              <button type="button" className="button button-secondary product-card-add" onClick={() => addToCart(1)} disabled={product.availability === 'out_of_stock'}>
                <ShoppingCart size={15} aria-hidden="true" /> Add to cart
              </button>
              <button type="button" className="button button-primary product-card-buy" onClick={() => buyNow(1)} disabled={product.availability === 'out_of_stock'}>
                Buy now <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </article>
      <Modal open={quickViewOpen} onClose={() => setQuickViewOpen(false)} title={`Quick view: ${product.name}`} className="quick-view-modal">
        <div className="quick-view-grid">
          <div className="quick-view-visual">
            {show3d
              ? <DeferredProductStudio image={product.images[0].src} />
              : (
                <>
                  <img className="quick-view-main-image" src={product.images[selectedImageIndex].src} alt={product.images[selectedImageIndex].alt} />
                  {product.images.length > 1 && (
                    <div className="quick-view-thumbnails" role="group" aria-label="Product photos">
                      {product.images.map((image, index) => (
                        <button
                          type="button"
                          key={image.src}
                          className={index === selectedImageIndex ? 'is-selected' : ''}
                          aria-label={`Show ${image.label}`}
                          aria-pressed={index === selectedImageIndex}
                          onClick={() => setSelectedImageIndex(index)}
                        >
                          <img src={image.src} alt="" />
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
          </div>
          <div className="quick-view-copy">
            <span className="product-category">{product.category}</span>
            <h3>{product.name}</h3>
            {product.rating !== null && product.reviewCount !== null && (
              <div className="product-rating quick-view-rating" aria-label={`Rated ${product.rating} out of 5 from ${product.reviewCount} reviews`}>
                <Star size={15} fill="currentColor" aria-hidden="true" />
                <strong>{product.rating.toFixed(1)}</strong>
                <span>({product.reviewCount} reviews)</span>
              </div>
            )}
            <p className="quick-view-model">{product.model}</p>
            {product.supports3d && (
              <div className="quick-view-view-switch" role="group" aria-label="Product view">
                <button type="button" className={!show3d ? 'is-selected' : ''} aria-pressed={!show3d} onClick={() => setShow3d(false)}>Photos</button>
                <button type="button" className={show3d ? 'is-selected' : ''} aria-pressed={show3d} onClick={() => setShow3d(true)}>3D view</button>
              </div>
            )}
            <p>{product.description}</p>
            <strong className="quick-view-price">{product.displayPrice ?? '₹00'}</strong>
            {product.specifications.length > 0 && (
              <section className="quick-view-details" aria-label="About this item">
                <h4>About this item</h4>
                <ul>{product.specifications.map(specification => <li key={specification}>{specification}</li>)}</ul>
              </section>
            )}
            {product.variants.length > 1 && (
              <label className="quick-view-variant">
                Select variant
                <select value={selectedVariant} onChange={event => setSelectedVariant(event.target.value)}>
                  {product.variants.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </label>
            )}
            <div className="quick-view-actions">
              <Link className="button button-secondary" to={`/products/${product.slug}`} onClick={() => setQuickViewOpen(false)}>Full details</Link>
              <button type="button" className="button button-secondary" onClick={() => {
                addToCart(1);
                setQuickViewOpen(false);
              }}><ShoppingCart size={15} aria-hidden="true" /> Add to cart</button>
              <button type="button" className="button button-primary" onClick={() => {
                buyNow(1);
                setQuickViewOpen(false);
              }}>Buy now <ArrowRight size={15} aria-hidden="true" /></button>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
