import { useMemo, useState } from 'react';
import { ArrowDownWideNarrow, RotateCcw, Search } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import Seo from '@/components/seo/Seo';
import EmptyState from '@/components/feedback/EmptyState';
import ProductCard from '@/features/catalogue/ProductCard';
import { placeholderProducts } from '@/features/catalogue/products';

const categories = [...new Set(placeholderProducts.map(product => product.category))];

function toSlug(value) {
  return value.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

const categoryCards = categories.map(category => {
  const productsInCategory = placeholderProducts.filter(product => product.category === category);
  const featureProduct = productsInCategory[0];
  return { category, count: productsInCategory.length, image: featureProduct.images[0], slug: toSlug(category) };
});

function listedPrice(product) {
  return Number(String(product.displayPrice || '').replace(/[^\d]/g, '')) || 0;
}

export default function CataloguePage() {
  const { slug } = useParams();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('featured');
  const [priceBand, setPriceBand] = useState('all');
  const selectedCategory = categories.find(category => toSlug(category) === slug) || '';
  const normalized = query.trim().toLowerCase();

  const products = useMemo(() => {
    const filtered = placeholderProducts.filter(product => {
      const textMatch = !normalized || `${product.name} ${product.model} ${product.category} ${product.description}`.toLowerCase().includes(normalized);
      const categoryMatch = !selectedCategory || product.category === selectedCategory;
      const price = listedPrice(product);
      const priceMatch = priceBand === 'all'
        || (priceBand === 'under-500' && price > 0 && price < 500)
        || (priceBand === '500-999' && price >= 500 && price < 1000)
        || (priceBand === '1000-plus' && price >= 1000);
      return textMatch && categoryMatch && priceMatch;
    });

    if (sort === 'name-asc') return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'price-asc') return [...filtered].sort((a, b) => listedPrice(a) - listedPrice(b));
    if (sort === 'price-desc') return [...filtered].sort((a, b) => listedPrice(b) - listedPrice(a));
    return filtered;
  }, [normalized, selectedCategory, priceBand, sort]);

  const resetFilters = () => {
    setQuery('');
    setPriceBand('all');
    setSort('featured');
  };
  const heading = selectedCategory || (slug ? slug.replaceAll('-', ' ') : 'Shop all products');

  return (
    <div className="page commerce-catalogue">
      <Seo title={heading} description="Browse the AtoZTechstore product catalogue." canonicalPath={slug ? `/categories/${slug}` : '/shop'} />
      <header className="commerce-catalogue-heading">
        <div>
          <span className="eyebrow eyebrow-dark">THE ATOZ STORE</span>
          <h1>{heading}</h1>
          <p>Find the right thing, compare your options, and keep your picks together in one cart.</p>
        </div>
        <Link className="catalogue-cart-link" to="/cart">Open your cart <span aria-hidden="true">→</span></Link>
      </header>

      <section className="catalogue-discovery" aria-label="Browse by category">
        <div className="catalogue-discovery-heading">
          <div><h2>Shop by category</h2><p>Explore the collection by what you are looking for.</p></div>
          <Link to="/shop">View all products <span aria-hidden="true">{'\u2192'}</span></Link>
        </div>
        <div className="catalogue-category-cards">
          {categoryCards.map(({ category, count, image, slug: categorySlug }) => (
            <Link className={`catalogue-category-card${selectedCategory === category ? ' is-active' : ''}`} key={category} to={`/categories/${categorySlug}`}>
              <img src={image.src} alt={image.alt} loading="lazy" />
              <span className="catalogue-category-shade" aria-hidden="true" />
              <span className="catalogue-category-card-copy"><strong>{category}</strong><small>{count} {count === 1 ? 'product' : 'products'}</small></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="catalogue-controls" aria-label="Filter and sort products">
        <label className="catalogue-search"><Search size={18} aria-hidden="true" /><input type="search" placeholder="Search products, details, or category" aria-label="Search products" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <label className="catalogue-control-select"><span>Price</span><select aria-label="Filter by price" value={priceBand} onChange={event => setPriceBand(event.target.value)}>
          <option value="all">Any price</option>
          <option value="under-500">Under ₹500</option>
          <option value="500-999">₹500–₹999</option>
          <option value="1000-plus">₹1,000 and above</option>
        </select></label>
        <label className="catalogue-control-select"><span><ArrowDownWideNarrow size={14} aria-hidden="true" /> Sort</span><select aria-label="Sort products" value={sort} onChange={event => setSort(event.target.value)}>
          <option value="featured">Featured</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="name-asc">Name: A to Z</option>
        </select></label>
      </section>

      <div className="catalogue-results-heading" aria-live="polite">
        <p><strong>{products.length}</strong> {products.length === 1 ? 'product' : 'products'}{selectedCategory ? ` in ${selectedCategory}` : ' in the collection'}</p>
        {(normalized || priceBand !== 'all' || sort !== 'featured') && <button type="button" onClick={resetFilters}><RotateCcw size={14} aria-hidden="true" /> Clear filters</button>}
      </div>
      {products.length
        ? <div className="catalogue-grid">{products.map(product => <ProductCard key={product.id} product={product} />)}</div>
        : <EmptyState title="No products found" message={`No products match "${query || heading}". Clear filters or try another search.`} />}
    </div>
  );
}
