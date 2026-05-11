import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-col brand-col">
          <Link to="/" className="logo">
            <span className="logo-icon"></span>
            Dozyo
          </Link>
          <p className="text-muted mt-2">
            The premium home services platform. Book verified professionals for all your home needs.
          </p>
        </div>
        
        <div className="footer-col">
          <h4 className="footer-title">Company</h4>
          <ul className="footer-links">
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/careers">Careers</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="/blog">Blog</Link></li>
          </ul>
        </div>
        
        <div className="footer-col">
          <h4 className="footer-title">Legal</h4>
          <ul className="footer-links">
            <li><Link to="/privacy">Privacy Policy</Link></li>
            <li><Link to="/terms">Terms of Service</Link></li>
            <li><Link to="/cancellation">Cancellation Policy</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4 className="footer-title">Download App</h4>
          <div className="app-buttons">
            <button className="btn btn-outline app-btn">
              App Store
            </button>
            <button className="btn btn-outline app-btn">
              Google Play
            </button>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2026 Dozyo. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
