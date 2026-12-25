import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronRight, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { placeholderProducts } from '@/features/catalogue/products';
import { useCart } from '@/features/cart/CartContext';

const productImages = placeholderProducts[0].images;

const slides = [
  {
    eyebrow: 'AtoZTechstore · Personal wellness',
    title: 'Everyday comfort, thoughtfully considered.',
    emphasis: 'Meet the V4.1 EMS massager.',
    copy: 'Explore six massage modes and adjustable intensity in a portable foot and hand EMS massager.',
    badge: 'V4.1 EMS',
    image: productImages[0],
    productId: placeholderProducts[0].id,
    variantId: placeholderProducts[0].variants[0].id,
    price: placeholderProducts[0].displayPrice,
    action: 'Explore the massager',
    to: '/products/v4-1-ems-foot-hand-massager'
  },
  {
    eyebrow: 'AtoZTechstore · Accessories',
    title: 'A considered detail for every day.',
    emphasis: 'Explore the bracelet collection.',
    copy: 'A unisex 925 sterling silver kada collection, presented in six designs.',
    badge: 'BRACELET COLLECTION',
    image: {
      src: '/images/products/bracelets/bracelet-pair.jpg',
      alt: 'Two silver-toned bracelets from the AtoZTechstore product collection'
    },
    productId: placeholderProducts[1].id,
    variantId: placeholderProducts[1].variants[0].id,
    price: placeholderProducts[1].displayPrice,
    action: 'Explore the collection',
    to: '/products/925-sterling-silver-kada'
  },
  {
    eyebrow: 'AtoZTechstore · Reading accessories',
    title: 'A little more character for your shelf.',
    emphasis: 'Meet the superhero book stand.',
    copy: 'A comic-inspired metal bookend, made for a desk, study table, or shelf.',
    badge: 'SUPERHERO BOOK STAND',
    image: {
      src: '/images/products/book-stand/superhero-book-stand-main.jpg',
      alt: 'Superhero silhouette metal bookend holding a row of books'
    },
    productId: placeholderProducts[2].id,
    variantId: placeholderProducts[2].variants[0].id,
    price: placeholderProducts[2].displayPrice,
    action: 'Explore book stands',
    to: '/products/superhero-metal-book-stand'
  },
  {
    eyebrow: 'AtoZTechstore · Reading accessories',
    title: 'Make room for a little inspiration.',
    emphasis: 'Discover the Superwoman stand.',
    copy: 'An adjustable metal reading stand for a desk, study table, or home office.',
    badge: 'SUPERWOMAN BOOK STAND',
    image: {
      src: '/images/products/book-stand/superwoman-book-stand-main.jpg',
      alt: 'Superwoman silhouette metal book stand shown with books'
    },
    productId: placeholderProducts[3].id,
    variantId: placeholderProducts[3].variants[0].id,
    price: placeholderProducts[3].displayPrice,
    action: 'Explore the reading stand',
    to: '/products/superwoman-book-stand'
  }
];

function SlideArtwork({ image, badge }) {
  return (
    <div className="hero-art">
      <img className="hero-product-image" src={image.src} alt={image.alt} loading="eager" fetchPriority="high" />
      <div className="art-caption">{badge}</div>
    </div>
  );
}

export default function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [isInViewport, setIsInViewport] = useState(true);
  const { addItem } = useCart();
  const carouselRef = useRef(null);
  const slide = slides[active];
  const showPrevious = () => setActive(index => (index + slides.length - 1) % slides.length);
  const showNext = () => setActive(index => (index + 1) % slides.length);

  useEffect(() => {
    slides.forEach(({ image }) => {
      const preloadedImage = new Image();
      preloadedImage.src = image.src;
    });
  }, []);

  useEffect(() => {
    if (!carouselRef.current) return undefined;
    const observer = new IntersectionObserver(([entry]) => setIsInViewport(entry.isIntersecting), { threshold: 0.1 });
    observer.observe(carouselRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isInViewport || isHovered || hasFocus || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => setActive(index => (index + 1) % slides.length), 8500);
    return () => window.clearInterval(timer);
  }, [isInViewport, isHovered, hasFocus]);

  useEffect(() => {
    const onKeyDown = event => {
      if (event.key === 'ArrowRight') setActive(index => (index + 1) % slides.length);
      if (event.key === 'ArrowLeft') setActive(index => (index + slides.length - 1) % slides.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <section
      ref={carouselRef}
      className="hero-carousel"
      aria-label="Featured product"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setHasFocus(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHasFocus(false);
      }}
    >
      <div className="hero-noise" aria-hidden="true" />
      <div className="hero-carousel-inner">
        <div className="hero-copy" key={`copy-${active}`}>
          <span className="hero-kicker"><span className="kicker-dot" />{slide.eyebrow}</span>
          <p className="hero-overline">{slide.badge}</p>
          <h1>{slide.title}<br /><span>{slide.emphasis}</span></h1>
          <p className="hero-description">{slide.copy}</p>
          <div className="hero-purchase-line"><strong>{slide.price}</strong><span>Listed price · owner confirms availability</span></div>
          <div className="hero-actions">
            <Link className="button button-accent" to={slide.to}>{slide.action}<ArrowRight size={18} aria-hidden="true" /></Link>
            <button type="button" className="button hero-add-to-cart" onClick={() => addItem(slide.productId, slide.variantId, 1)}><ShoppingCart size={17} aria-hidden="true" /> Add to cart</button>
          </div>
          {active === 0 && <div className="hero-trustline"><span>Made in India</span><i /><span>Six massage modes</span><i /><span>Adjustable intensity</span></div>}
        </div>

        <Link className="hero-visual" key={`visual-${active}`} to={slide.to} aria-label={`View ${slide.badge}`}>
          <SlideArtwork image={slide.image} badge={slide.badge} />
        </Link>
      </div>
      <div className="hero-carousel-controls" role="group" aria-label="Featured products">
        <button type="button" className="hero-carousel-arrow" onClick={showPrevious} aria-label="Previous featured product"><ArrowLeft size={18} aria-hidden="true" /></button>
        <div className="hero-carousel-dots" role="tablist" aria-label="Choose a featured product">
          {slides.map((item, index) => (
            <button
              type="button"
              key={item.badge}
              role="tab"
              aria-selected={index === active}
              aria-label={`Show ${item.badge}`}
              className={index === active ? 'is-active' : ''}
              onClick={() => setActive(index)}
            />
          ))}
        </div>
        <span className="hero-carousel-slide-label">0{active + 1} / 0{slides.length}</span>
        <button type="button" className="hero-carousel-arrow hero-carousel-next" onClick={showNext} aria-label="Next featured product"><ChevronRight size={20} aria-hidden="true" /></button>
      </div>
    </section>
  );
}
