import { cities } from '../data/cities';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, User, MapPin } from 'lucide-react';
import './Header.css';

import { useShop } from '../shop';
import SearchBox from './SearchBox';
const Header = () => {
  const { city, setCity, cart } = useShop();
  const { pathname, search } = useLocation();
  const query =
    pathname === '/services' ? new URLSearchParams(search).get('q') || '' : '';
  const signed = !!sessionStorage.getItem('authToken');
  const role = sessionStorage.getItem('authRole');
  return (
    <header className="header sticky">
      <div className="container header-container">
        <div className="header-left">
          <Link to="/" className="logo-container">
            <div className="logo-mark">
              <div className="logo-mark-inner"></div>
            </div>
            <span className="logo-text">Dozyo</span>
          </Link>

          <div className="location-picker">
            <MapPin size={18} className="location-icon" />
            <select
              className="location-select"
              aria-label="City preference"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            >
              {cities.map((city) => (
                <option key={city}>{city}</option>
              ))}
            </select>
          </div>
        </div>

        <nav className="nav-menu">
          <Link to="/services" className="nav-pill">
            Services
          </Link>
          {signed ? (
            <Link
              to={
                role === 'admin'
                  ? '/admin-dashboard'
                  : role === 'professional'
                    ? '/pro-dashboard'
                    : '/dashboard'
              }
            >
              Dashboard
            </Link>
          ) : (
            <Link to="/auth?role=professional">Become a Professional</Link>
          )}
        </nav>
        <SearchBox key={pathname + search} initial={query} />
        <div className="header-actions">
          <Link to="/cart" aria-label="Cart">
            <ShoppingCart size={21} />
            {cart.reduce((n, x) => n + x.qty, 0)}
          </Link>
          {signed ? (
            <Link aria-label="Profile" to="/profile">
              <User />
            </Link>
          ) : (
            <Link to="/auth" className="btn-contact">
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
