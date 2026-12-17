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
            The premium home services platform. Book verified professionals for
            all your home needs.
          </p>
        </div>

        <div className="footer-col">
          <h4 className="footer-title">Explore</h4>
          <ul className="footer-links">
            <li>
              <Link to="/services">All services</Link>
            </li>
            <li>
              <Link to="/cart">My cart</Link>
            </li>
            <li>
              <Link to="/profile">My account</Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2026 Dozyo. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
