import { ArrowRight, BadgeCheck, Cpu, PackageCheck, PhoneCall, ShoppingCart, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import HeroCarousel from '@/components/media/HeroCarousel';
import ProductCard from '@/features/catalogue/ProductCard';
import Seo from '@/components/seo/Seo';
import { placeholderProducts } from '@/features/catalogue/products';

const orderSteps = [
  {
    title: 'Choose products',
    description: 'Explore the AtoZ collection and add your picks to the cart.',
    Icon: PackageCheck
  },
  {
    title: 'Review your cart',
    description: 'Check the products and quantities you selected.',
    Icon: ShoppingCart
  },
  {
    title: 'Talk to AtoZ',
    description: 'Call us for help with product and order questions.',
    Icon: PhoneCall,
    href: 'tel:+917498088314'
  }
];

export default function HomePage() {
  return (
    <>
      <Seo
        title="AtoZTechstore | Shop the collection"
        description="Explore the AtoZTechstore collection, including EMS wellness products, accessories, and reading essentials."
        canonicalPath="/"
      />

      <HeroCarousel />

      <section className="product-section" id="featured-products" aria-labelledby="products-title">
        <div className="product-section-heading">
          <div>
            <span className="eyebrow eyebrow-dark">The AtoZ collection</span>
            <h2 id="products-title">Find your next favorite.</h2>
            <p>Explore EMS wellness, sterling silver kada, and characterful reading stands.</p>
          </div>
        </div>
        <div className="product-card-grid home-product-grid">
          {placeholderProducts.map(item => <ProductCard key={item.id} product={item} />)}
        </div>
      </section>

      <section className="brand-section" id="who-we-are" aria-labelledby="about-title">
        <div className="brand-about-visual">
          <img
            src={placeholderProducts[0].images[0].src}
            alt={placeholderProducts[0].images[0].alt}
            loading="lazy"
          />
          <span className="brand-about-caption">V4.1 EMS <i /> FOOT &amp; HAND MASSAGER</span>
        </div>
        <div className="brand-about-copy">
          <span className="eyebrow eyebrow-dark">About us</span>
          <h2 id="about-title">Why choose AtoZTechstore?</h2>
          <p>
            We bring useful technology into everyday routines. The V4.1 EMS massager makes it easy
            to pause for a soothing foot or hand massage at home.
          </p>
          <div className="brand-about-benefit">
            <span className="eyebrow eyebrow-dark">A little time for yourself</span>
            <h3>Comfort, at your pace.</h3>
            <p>
              Choose a massage mode and an intensity that feels comfortable, then unwind after a long day.
              It is a simple personal-wellness ritual, not a medical treatment.
            </p>
          </div>
          <ul className="brand-about-features">
            <li><BadgeCheck size={18} aria-hidden="true" /><span>Six massage modes to explore</span></li>
            <li><BadgeCheck size={18} aria-hidden="true" /><span>Adjustable intensity for a personal feel</span></li>
            <li><BadgeCheck size={18} aria-hidden="true" /><span>Copper acupressure plate design</span></li>
          </ul>
          <Link className="brand-arrow-link" to="/products/v4-1-ems-foot-hand-massager">Learn more <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="detail-strip" aria-label="V4.1 EMS massager product facts">
        <div><span>Six massage modes</span></div>
        <div><Cpu size={22} aria-hidden="true" /><span>EMS technology</span></div>
        <div><BadgeCheck size={22} aria-hidden="true" /><span>Copper acupressure plates</span></div>
        <div><SlidersHorizontal size={22} aria-hidden="true" /><span>Adjustable intensity</span></div>
      </section>

      <section className="order-section" aria-labelledby="order-title">
        <div className="order-section-heading">
          <span>Order now</span>
          <h2 id="order-title">PRODUCTS, ONE SIMPLE CART</h2>
        </div>
        <div className="order-panel">
          <div className="order-copy">
            <span className="eyebrow">YOUR PICKS, YOUR CHOICE</span>
            <h3>Build your AtoZ cart.</h3>
            <p>Add products, review your selections, and call us if you need help. Online checkout is being prepared.</p>
            <div className="order-actions">
              <Link className="button button-dark" to="/cart">Go to cart <ArrowRight size={18} aria-hidden="true" /></Link>
              <a className="order-text-link" href="#featured-products">Explore products</a>
            </div>
          </div>
          <ol className="order-steps">
            {orderSteps.map(({ title, description, Icon, href }) => (
              <li key={title}>
                <Icon size={21} aria-hidden="true" />
                <strong>{title}</strong>
                <span>{description}</span>
                {href && <a href={href} aria-label="Call AtoZTechstore at +91 7498088314">Call AtoZ</a>}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
