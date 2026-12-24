import { useEffect } from 'react';

export default function Seo({
  title,
  description,
  canonicalPath,
  noindex = false
}) {
  useEffect(() => {
    const fullTitle = title ? `${title} | AtoZTechstore` : 'AtoZTechstore';
    document.title = fullTitle;

    const setMeta = (name, content, attribute = 'name') => {
      if (!content) return;
      let element = document.head.querySelector(`meta[${attribute}="${name}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, name);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    setMeta('description', description);
    setMeta('robots', noindex ? 'noindex,nofollow' : 'index,follow');
    setMeta('og:title', fullTitle, 'property');
    setMeta('og:description', description, 'property');

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalPath
      ? `${window.location.origin}${canonicalPath}`
      : window.location.href);

    return () => {};
  }, [title, description, canonicalPath, noindex]);

  return null;
}
