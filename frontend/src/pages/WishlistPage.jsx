import { Link } from 'react-router-dom';
import Seo from '@/components/seo/Seo';
import EmptyState from '@/components/feedback/EmptyState';
import ProductCard from '@/features/catalogue/ProductCard';
import { allProducts } from '@/features/catalogue/products';
import { useWishlist } from '@/features/wishlist/WishlistContext';

export default function WishlistPage() {
  const { productIds } = useWishlist();
  const products = allProducts.filter(product => productIds.includes(product.id));

  return (
    <div className="page wishlist-page">
      <Seo title="Wishlist" description="Your saved AtoZTechstore products." canonicalPath="/wishlist" noindex />
      <header className="page-heading">
        <span className="eyebrow eyebrow-dark">Saved for later</span>
        <h1>Your wishlist</h1>
      </header>
      {products.length
        ? <div className="catalogue-grid">{products.map(product => <ProductCard key={product.id} product={product} />)}</div>
        : <EmptyState
            title="Your wishlist is waiting"
            message="Save a product to keep it close. Your saved items stay with your signed-in account."
            action={<Link className="button button-primary" to="/shop">Browse products</Link>}
          />}
    </div>
  );
}
