import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Heart, ShoppingCart, Star } from 'lucide-react';
import Seo from '@/components/seo/Seo';
import { allProducts } from '@/features/catalogue/products';
import { useCart } from '@/features/cart/CartContext';
import { useWishlist } from '@/features/wishlist/WishlistContext';

export default function ProductPage() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const product = allProducts.find(item => item.slug === slug || item.legacySlugs?.includes(slug));
  const { addItem } = useCart();
  const [selectedVariant, setSelectedVariant] = useState(product?.variants[0]?.id || null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const { isSaved, toggleProduct } = useWishlist();

  if (!product) {
    return (
      <div className="page page-narrow">
        <h1>Product not found</h1>
        <Link className="button button-primary" to="/shop">Return to shop</Link>
      </div>
    );
  }

  return (
    <div className="page product-page">
      <Seo title={`${product.name} ${product.model}`} description={product.description} canonicalPath={`/products/${product.slug}`} />
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span>/</span><Link to="/shop">Shop</Link><span>/</span><span>{product.name}</span>
      </nav>
      <div className="product-detail-grid">
        <div className="product-gallery">
          <div className="product-gallery-main">
            <img src={product.images[selectedImageIndex].src} alt={product.images[selectedImageIndex].alt} />
          </div>
          <div className="product-gallery-thumbnails" role="group" aria-label="Product images">
            {product.images.map((image, index) => (
              <button
                type="button"
                key={image.src}
                className={index === selectedImageIndex ? 'is-selected' : ''}
                aria-label={`Show product image: ${image.label}`}
                aria-pressed={index === selectedImageIndex}
                onClick={() => setSelectedImageIndex(index)}
              >
                <img src={image.src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </div>
        <div className="product-detail-copy">
          <span className="eyebrow eyebrow-dark">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="product-detail-model">{product.model}</p>
          {product.rating !== null && product.reviewCount !== null && (
            <p className="product-rating product-detail-rating" aria-label={`Rated ${product.rating} out of 5 from ${product.reviewCount} reviews`}>
              <Star size={16} fill="currentColor" aria-hidden="true" />
              <strong>{product.rating.toFixed(1)}</strong>
              <span>({product.reviewCount} reviews)</span>
            </p>
          )}
          <p>{product.description}</p>
          <div className="product-price-line"><strong>{product.displayPrice ?? '₹00'}</strong><span>Availability pending</span></div>
          <fieldset className="variant-fieldset">
            <legend>Choose product variant</legend>
            {product.variants.map((variant, index) => (
              <label key={variant.id}>
                <input
                  type="radio"
                  name="variant"
                  checked={selectedVariant === variant.id}
                  onChange={() => setSelectedVariant(variant.id)}
                  value={variant.id}
                />
                {variant.name}
              </label>
            ))}
          </fieldset>
          <div className="product-purchase-row">
            <div className="quantity-control" aria-label="Quantity">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(value => Math.max(1, value - 1))} disabled={quantity <= 1}>−</button>
              <span>{quantity}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(value => value + 1)}>+</button>
            </div>
            <button type="button" className="button button-secondary button-large" onClick={() => addItem(product.id, selectedVariant, quantity)}>
              <ShoppingCart size={17} aria-hidden="true" /> Add to cart
            </button>
            <button type="button" className="button button-primary button-large" onClick={() => {
              if (addItem(product.id, selectedVariant, quantity)) navigate('/checkout');
            }}>
              Buy now <ArrowRight size={17} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`product-detail-wishlist${isSaved(product.id) ? ' is-saved' : ''}`}
              aria-label={`${isSaved(product.id) ? 'Remove from' : 'Add to'} wishlist`}
              aria-pressed={isSaved(product.id)}
              onClick={() => toggleProduct(product.id)}
            >
              <Heart size={19} fill={isSaved(product.id) ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          </div>
          <p className="product-image-note">Product images supplied by AtoZTechstore.</p>
        </div>
      </div>
      <section className="specification-section">
        <h2>Specifications</h2>
        <dl>{product.specifications.map((specification, index) => (
          <div key={specification}><dt>{product.specificationLabels?.[index] || 'Product detail'}</dt><dd>{specification}</dd></div>
        ))}</dl>
      </section>
    </div>
  );
}
