import { ArrowRight, BadgeCheck, Cpu, Layers, Package, PackageCheck, PhoneCall, ReceiptText, ShieldCheck, ShoppingCart, SlidersHorizontal, Tag, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import HeroCarousel from '@/components/media/HeroCarousel';
import CustomerReachMap from '@/components/media/CustomerReachMap';
import ProductCard from '@/features/catalogue/ProductCard';
import Seo from '@/components/seo/Seo';
import { placeholderProducts } from '@/features/catalogue/products';

const orderSteps = [
  {
    title: 'Choose products',
    description: 'Explore the AtoZ collection and choose what you want to take home.',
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

const shoppingPromises = [
  { number: '01', title: 'Wholesale pricing, single-piece freedom', description: 'Every product is listed at its wholesale price — whether you buy one or one hundred.', Icon: Tag },
  { number: '02', title: 'Transparent, GST-inclusive prices', description: 'The price on the product page already includes GST. MRP is shown so you can see the saving.', Icon: ReceiptText },
  { number: '03', title: 'Free delivery above ₹599', description: 'Combine products across categories to cross ₹599 and delivery is on us.', Icon: Truck },
  { number: '04', title: 'A wide everyday range', description: 'Home, kitchen, bathroom, toys, jewellery, travel, tools and gifting — under one roof.', Icon: Layers },
  { number: '05', title: 'Clear pack contents', description: 'Each listing says exactly what you receive.', Icon: Package },
  { number: '06', title: 'Owner-confirmed orders', description: 'Confirm order and payment details directly with the AtoZ owner.', Icon: ShieldCheck }
];

const categoryTiles = [...new Map(placeholderProducts.map(product => [product.category, product])).values()];

function categorySlug(category) {
  return category.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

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
        <div className="home-category-rail" aria-label="Shop AtoZ categories">
          {categoryTiles.map(product => (
            <Link className="home-category-tile" key={product.category} to={`/categories/${categorySlug(product.category)}`}>
              <span className="home-category-image"><img src={product.images[0].src} alt="" loading="lazy" /></span>
              <span><strong>{product.category}</strong><small>Explore collection <ArrowRight size={13} aria-hidden="true" /></small></span>
            </Link>
          ))}
          <Link className="home-category-all" to="/shop">View everything <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className="product-card-grid home-product-grid">
          {placeholderProducts.map(item => <ProductCard key={item.id} product={item} />)}
        </div>
      </section>

      <section className="brand-section" id="who-we-are" aria-labelledby="about-title">
        <Link className="brand-about-visual" to="/products/v4-1-ems-foot-hand-massager" aria-label="View the V4.1 EMS foot and hand massager">
          <img
            src={placeholderProducts[0].images[0].src}
            alt={placeholderProducts[0].images[0].alt}
            loading="lazy"
          />
          <span className="brand-about-caption">V4.1 EMS <i /> FOOT &amp; HAND MASSAGER</span>
        </Link>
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
        </div>
      </section>

      <section className="detail-strip" aria-label="V4.1 EMS massager product facts">
        <div><span>Six massage modes</span></div>
        <div><Cpu size={22} aria-hidden="true" /><span>EMS technology</span></div>
        <div><BadgeCheck size={22} aria-hidden="true" /><span>Copper acupressure plates</span></div>
        <div><SlidersHorizontal size={22} aria-hidden="true" /><span>Adjustable intensity</span></div>
      </section>

      <section className="promise-section" aria-labelledby="promise-title">
        <div className="promise-intro">
          <span className="promise-kicker">THE ATOZ PROMISE</span>
          <h2 id="promise-title">Why shop with us</h2>
          <p>Wholesale rates for every buyer — shop owners, resellers and homes. Clear prices, clear packs.</p>
          <div className="promise-facts" aria-label="Shopping details">
            <div><strong>1 pc</strong><span>Minimum on most items</span></div>
            <div><strong>₹599</strong><span>Free delivery above</span></div>
            <div><strong>GST</strong><span>Included in price</span></div>
          </div>
          <Link className="promise-shop-link" to="/shop">Start shopping <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
        <div className="promise-grid">
          {shoppingPromises.map(({ number, title, description, Icon }) => (
            <article className="promise-card" key={number}>
              <span className="promise-number">{number}</span>
              <span className="promise-icon"><Icon size={22} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="order-section" aria-labelledby="order-title">
        <CustomerReachMap />
        <div className="order-section-heading">
          <span>Order now</span>
          <h2 id="order-title">PRODUCTS, ONE SIMPLE CART</h2>
        </div>
        <div className="order-panel">
          <div className="order-copy">
            <span className="eyebrow">YOUR PICKS, YOUR CHOICE</span>
            <h3>Build your AtoZ cart.</h3>
            <p>Choose Buy now on a product, review your picks, and confirm delivery and payment details with AtoZ.</p>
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
