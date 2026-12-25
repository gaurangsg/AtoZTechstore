import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useUI } from '@/hooks/useUI';
import { placeholderProducts } from '@/features/catalogue/products';

export default function SearchOverlay() {
  const { searchOpen, closeSearch } = useUI();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!searchOpen) return undefined;
    setQuery('');
    const timer = window.setTimeout(() => inputRef.current?.focus(), 50);
    const closeOnEscape = event => {
      if (event.key === 'Escape') closeSearch();
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [searchOpen, closeSearch]);

  if (!searchOpen) return null;

  const normalized = query.trim().toLowerCase();
  const results = placeholderProducts.filter(product =>
    !normalized || `${product.name} ${product.model} ${product.category}`.toLowerCase().includes(normalized)
  );
  const popularQueries = ['EMS massager', 'Silver kada', 'Book stand'];

  return (
    <div className="search-backdrop" onMouseDown={event => {
      if (event.target === event.currentTarget) closeSearch();
    }}>
      <section className="search-panel" role="dialog" aria-modal="true" aria-label="Search products">
        <div className="search-input-wrap">
          <Search size={20} aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search products"
            aria-label="Search products"
          />
          <button type="button" className="icon-button" aria-label="Close search" onClick={closeSearch}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {!normalized && <div className="search-trending"><span>Popular searches</span>{popularQueries.map(term => <button type="button" key={term} onClick={() => setQuery(term)}>{term}</button>)}</div>}
        <div className="search-results" aria-live="polite">
          <span className="search-results-label">{normalized ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Available products'}</span>
          {results.length ? results.map(product => (
            <Link key={product.id} to={`/products/${product.slug}`} className="search-result" onClick={closeSearch}>
              <img src={product.images[0].src} alt="" loading="lazy" />
              <span><strong>{product.name}</strong><small>{product.model}</small></span>
              <span className="search-result-price">{product.availabilityLabel}</span>
            </Link>
          )) : <p className="empty-inline">No products match "{query}".</p>}
        </div>
      </section>
    </div>
  );
}
