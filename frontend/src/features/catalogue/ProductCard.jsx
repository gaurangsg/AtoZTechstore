import { useState } from 'react';
import { ArrowRight, Eye, Heart, ShoppingCart, Star } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '@/features/cart/CartContext';
import { useWishlist } from '@/features/wishlist/WishlistContext';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]?.id || null);
  const { addItem } = useCart();
  const { isSaved, toggleProduct } = useWishlist();
  const saved = isSaved(product.id);
  const productPath = `/products/${product.slug}`;

  const buyNow = quantity => {
    if (addItem(product.id, selectedVariant, quantity)) navigate('/checkout');
  };

  return (
    <article className="product-card">
      <div className="product-card-media">
        <Link className="product-card-image-link" aria-label={`View ${product.name}`} to={productPath}>
          <img className="product-card-image" src={product.images[0].src} alt={product.images[0].alt} loading="lazy" />
        </Link>
        <button
          type="button"
          className={`wishlist-button${saved ? ' is-saved' : ''}`}
          aria-label={`${saved ? 'Remove' : 'Save'} ${product.name} ${saved ? 'from' : 'to'} wishlist`}
          aria-pressed={saved}
          onClick={() => toggleProduct(product.id)}
        >
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
        <Link className="product-quick-view" aria-label={`View details for ${product.name}`} to={productPath}>
          <Eye size={18} aria-hidden="true" />
        </Link>
      </div>
      <div className="product-card-body">
        <span className="product-category">{product.category}</span>
        <h3><Link className="product-card-title-button" to={productPath}>{product.name}</Link></h3>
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
            <button type="button" className="button button-secondary product-card-add" onClick={() => addItem(product.id, selectedVariant, 1)} disabled={product.availability === 'out_of_stock'}>
              <ShoppingCart size={15} aria-hidden="true" /> Add to cart
            </button>
            <button type="button" className="button button-primary product-card-buy" onClick={() => buyNow(1)} disabled={product.availability === 'out_of_stock'}>
              Buy now <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
