import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, User, MapPin, AlertTriangle, Bell } from 'lucide-react';
import './Header.css';

const Header = () => {
  const location = useLocation();
  const isLoggedIn = ['/dashboard', '/profile'].includes(location.pathname); // Toggle this state or use a context later for auth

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
            <select className="location-select" defaultValue="New Delhi">
              <optgroup label="Top Cities">
                <option value="New Delhi">New Delhi</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Bangalore">Bangalore</option>
                <option value="Hyderabad">Hyderabad</option>
                <option value="Chennai">Chennai</option>
                <option value="Kolkata">Kolkata</option>
                <option value="Pune">Pune</option>
                <option value="Ahmedabad">Ahmedabad</option>
              </optgroup>
              <optgroup label="Other Cities">
                <option value="Agra">Agra</option>
                <option value="Allahabad">Allahabad</option>
                <option value="Amritsar">Amritsar</option>
                <option value="Aurangabad">Aurangabad</option>
                <option value="Bhopal">Bhopal</option>
                <option value="Chandigarh">Chandigarh</option>
                <option value="Coimbatore">Coimbatore</option>
                <option value="Dhanbad">Dhanbad</option>
                <option value="Faridabad">Faridabad</option>
                <option value="Ghaziabad">Ghaziabad</option>
                <option value="Guwahati">Guwahati</option>
                <option value="Gwalior">Gwalior</option>
                <option value="Howrah">Howrah</option>
                <option value="Indore">Indore</option>
                <option value="Jabalpur">Jabalpur</option>
                <option value="Jaipur">Jaipur</option>
                <option value="Jodhpur">Jodhpur</option>
                <option value="Kalyan-Dombivli">Kalyan-Dombivli</option>
                <option value="Kanpur">Kanpur</option>
                <option value="Kochi">Kochi</option>
                <option value="Lucknow">Lucknow</option>
                <option value="Ludhiana">Ludhiana</option>
                <option value="Madurai">Madurai</option>
                <option value="Meerut">Meerut</option>
                <option value="Mysore">Mysore</option>
                <option value="Nagpur">Nagpur</option>
                <option value="Nashik">Nashik</option>
                <option value="Patna">Patna</option>
                <option value="Rajkot">Rajkot</option>
                <option value="Ranchi">Ranchi</option>
                <option value="Srinagar">Srinagar</option>
                <option value="Surat">Surat</option>
                <option value="Thane">Thane</option>
                <option value="Vadodara">Vadodara</option>
                <option value="Varanasi">Varanasi</option>
                <option value="Vasai-Virar">Vasai-Virar</option>
                <option value="Vijayawada">Vijayawada</option>
                <option value="Visakhapatnam">Visakhapatnam</option>
              </optgroup>
            </select>
          </div>
        </div>

        {!isLoggedIn && (
          <nav className="nav-menu">
            <Link to="/" className="nav-pill">Home</Link>
            <Link to="/services" className="nav-pill">Services</Link>
            <Link to="/auth" className="nav-pill">Become a Professional</Link>
          </nav>
        )}

        <div className="header-actions">
          {isLoggedIn ? (
            <>
              <button className="btn-emergency-nav">
                <AlertTriangle size={18} />
                Emergency
              </button>
              
              <div className="icon-actions">
                <Link to="/cart" className="action-icon-wrapper">
                  <ShoppingCart size={22} />
                  <span className="badge-count">2</span>
                </Link>
                
                <button className="action-icon-wrapper">
                  <Bell size={22} />
                  <span className="badge-count">3</span>
                </button>
                
                <Link to="/profile" className="user-avatar-btn">
                  <User size={18} />
                </Link>
              </div>
            </>
          ) : (
            <>
              <Link to="/cart" className="sign-in-link">
                <ShoppingCart size={22} color="black" />
              </Link>
              <Link to="/auth" className="btn-contact">
                Login
                <div className="btn-contact-icon">
                  <User size={14} />
                </div>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
