import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import Seo from '@/components/seo/Seo';
import EmptyState from '@/components/feedback/EmptyState';
import ProductCard from '@/features/catalogue/ProductCard';
import { placeholderProducts } from '@/features/catalogue/products';

export default function CataloguePage() {
  const { slug } = useParams();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('featured');
  const title = slug ? slug.replaceAll('-', ' ') : 'Shop';
  const products = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const filtered = placeholderProducts.filter(product => (
      !normalized || `${product.name} ${product.model} ${product.category} ${product.description}`.toLowerCase().includes(normalized)
    ));
    return sort === 'name-desc'
      ? [...filtered].sort((a, b) => b.name.localeCompare(a.name))
      : [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  }, [query, sort]);

  return (
    <div className="page">
      <Seo title={title} description="Browse the AtoZTechstore product catalogue." canonicalPath={slug ? `/categories/${slug}` : '/shop'} />
      <header className="page-heading">
        <span className="eyebrow eyebrow-dark">{slug ? 'Category' : 'Catalogue'}</span>
        <h1>{title}</h1>
        <p>Explore the products currently listed by AtoZTechstore. New electronics will be added as catalogue details are confirmed.</p>
      </header>
      <div className="catalogue-toolbar" aria-label="Catalogue controls">
        <input type="search" placeholder="Search products" aria-label="Search products" value={query} onChange={event => setQuery(event.target.value)} />
        <select aria-label="Sort products" value={sort} onChange={event => setSort(event.target.value)}>
          <option value="featured">Featured</option>
          <option value="name-asc">Name: A to Z</option>
          <option value="name-desc">Name: Z to A</option>
        </select>
      </div>
      {products.length
        ? <div className="catalogue-grid">{products.map(product => <ProductCard key={product.id} product={product} />)}</div>
        : <EmptyState title="No products found" message={`No products match "${query}". Try another search.`} />}
    </div>
  );
}
