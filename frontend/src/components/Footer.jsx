import { Link } from 'react-router-dom';
import { FiInstagram, FiTwitter, FiYoutube, FiLinkedin } from 'react-icons/fi';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo />
            <p className="muted" style={{ margin: '14px 0 18px', maxWidth: 320 }}>
              Track workouts, nutrition and progress in one place, and see every rep add up.
            </p>
            <div className="row">
              {[FiInstagram, FiTwitter, FiYoutube, FiLinkedin].map((I, i) => (
                <a key={i} href="#" className="icon-btn" aria-label="Social link"><I /></a>
              ))}
            </div>
          </div>
          <div>
            <h4>Product</h4>
            <ul>
              <li><Link to="/features">Features</Link></li>
              <li><Link to="/programs">Programs</Link></li>
              <li><Link to="/pricing">Pricing</Link></li>
              <li><Link to="/app">Dashboard</Link></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/faq">FAQ</Link></li>
              <li><Link to="/app/support">Support</Link></li>
            </ul>
          </div>
          <div>
            <h4>Legal</h4>
            <ul>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms of Service</Link></li>
              <li><Link to="/privacy#gdpr">GDPR</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Fitness Tracker. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
