import { useParams, Link } from 'react-router-dom';
import { trendingServices } from '../data/mockData';
import { Star, CheckCircle, Clock } from 'lucide-react';
import './ServiceDetail.css';

const ServiceDetail = () => {
  const { id } = useParams();
  const service = trendingServices.find(s => s.id === id) || trendingServices[0];

  return (
    <div className="container section-padding">
      <div className="breadcrumb text-muted mb-4">
        <Link to="/">Home</Link> / <Link to="/services">Services</Link> / <span className="text-main">{service.title}</span>
      </div>

      <div className="detail-grid">
        <div className="detail-main">
          <img src={service.image} alt={service.title} className="detail-hero-img" />
          
          <div className="detail-section mt-6">
            <h1 className="fw-bold" style={{fontSize: '2.5rem', marginBottom: '1rem'}}>{service.title}</h1>
            <div className="d-flex align-center gap-4 mb-4">
              <div className="d-flex align-center gap-2">
                <Star size={20} className="text-primary" fill="currentColor"/>
                <span className="fw-bold">{service.rating}</span>
                <span className="text-muted">({service.reviews} Reviews)</span>
              </div>
              <div className="d-flex align-center gap-2 text-muted">
                <Clock size={18} />
                <span>45-60 mins</span>
              </div>
            </div>
          </div>

          <div className="detail-section mt-6">
            <h3 className="section-subtitle">What's included in this service?</h3>
            <ul className="inclusion-list mt-4">
              <li><CheckCircle size={18} className="text-primary"/> Comprehensive cleaning/setup of the unit</li>
              <li><CheckCircle size={18} className="text-primary"/> Post-service cleanup and hygiene check</li>
              <li><CheckCircle size={18} className="text-primary"/> 30-day service guarantee</li>
            </ul>
          </div>
        </div>

        <div className="detail-sidebar">
          <div className="booking-card card">
            <h3 className="fw-semibold mb-2">Book Service</h3>
            <div className="price-tag mb-4">
              <span className="amount">₹{service.price}</span>
            </div>
            
            <div className="mb-4">
              <label className="fw-medium d-block mb-2">Select Date</label>
              <input type="date" className="input" />
            </div>

            <div className="mb-4">
              <label className="fw-medium d-block mb-2">Select Time</label>
              <select className="input">
                <option>09:00 AM - 10:00 AM</option>
                <option>11:00 AM - 12:00 PM</option>
                <option>02:00 PM - 03:00 PM</option>
              </select>
            </div>

            <Link to="/checkout" className="btn btn-primary d-flex" style={{width: '100%', padding: '1rem'}}>
              Continue to Book
            </Link>
            
            <p className="text-center text-muted mt-4" style={{fontSize: '0.85rem'}}>
              You won't be charged yet
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetail;
