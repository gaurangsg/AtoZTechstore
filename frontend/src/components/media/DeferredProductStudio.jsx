import { lazy, Suspense, useEffect, useRef, useState } from 'react';

const ProductStudio3D = lazy(() => import('./ProductStudio3D'));

function StudioLoadingState() {
  return (
    <div className="product-studio studio-loading" role="status">
      <div><span className="studio-loading-mark">AZ</span><p>Preparing interactive product view...</p></div>
    </div>
  );
}

export default function DeferredProductStudio({ image }) {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !('IntersectionObserver' in window)) {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      setVisible(true);
      observer.disconnect();
    }, { rootMargin: '220px' });

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={sectionRef} className="product-studio-wrapper">
      {visible
        ? <Suspense fallback={<StudioLoadingState />}><ProductStudio3D image={image} /></Suspense>
        : <StudioLoadingState />}
    </div>
  );
}
