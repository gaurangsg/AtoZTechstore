import { ArrowUp, Mail, MapPin, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SiteFooter() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <h2>Quick links</h2>
          <div className="footer-link-grid">
            <Link to="/">Home</Link>
            <Link to="/shop">Shop</Link>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/wishlist">Wishlist</Link>
            <Link to="/cart">Cart</Link>
          </div>
        </div>
        <div>
          <h2>restaurant contact</h2>
          <div className="footer-contact-list">
            <a className="footer-contact-link" href="mailto:atoztechstore18@gmail.com">
              <Mail size={16} aria-hidden="true" />
              <strong>atoztechstore18@gmail.com</strong>
            </a>
            <a
              className="footer-contact-link"
              href="https://maps.google.com/?q=Dhule%2C+Maharashtra+425401"
              target="_blank"
              rel="noreferrer"
            >
              <MapPin size={16} aria-hidden="true" />
              <strong>Dhule, Maharashtra - 425401</strong>
            </a>
            <Link className="footer-contact-link" to="/admin/login">
              <UserRound size={16} aria-hidden="true" />
              <strong>Owner</strong>
            </Link>
          </div>
        </div>
        <div>
          <h2>Website by</h2>
          <Link className="brand brand-footer" to="/" aria-label="AtoZTechstore home">
            <img className="brand-logo" src="/images/brand/atoztechstore-logo.svg" alt="" />
          </Link>
          <p>Technology and useful finds for everyday life.</p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>Copyright &copy; {new Date().getFullYear()} by AtoZTechstore</span>
        <span>Made for everyday use</span>
      </div>
      <button type="button" className="footer-back-to-top" onClick={scrollToTop} aria-label="Back to top">
        <ArrowUp size={20} aria-hidden="true" />
      </button>
    </footer>
  );
}
