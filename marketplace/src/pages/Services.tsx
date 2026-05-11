import { useSearchParams, Link } from 'react-router-dom';
import { trendingServices, categories } from '../data/mockData';
import { Star, Filter, SlidersHorizontal, ChevronRight, CheckCircle2 } from 'lucide-react';
import './Services.css';

const Services = () => {
  const [searchParams] = useSearchParams();
  const categoryId = searchParams.get('category');
  
  const displayServices = trendingServices; // In a real app, filter based on categoryId

  return (
    <div className="services-wrapper">
      {/* Page Header */}
      <div className="services-page-header">
        <div className="container">
          <h1 className="page-title">Explore Services</h1>
          <p className="page-subtitle">Find the best professionals for your home needs</p>
        </div>
      </div>

      <div className="container section-padding services-page-layout">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-widget">
            <div className="widget-header">
              <Filter size={18} className="text-primary" />
              <h3 className="filter-title">Categories</h3>
            </div>
            <ul className="filter-list">
              <li>
                <Link to="/services" className={!categoryId ? 'active' : ''}>
                  <div className="d-flex justify-between align-center">
                    <span>All Services</span>
                    {!categoryId && <CheckCircle2 size={16} className="text-primary" />}
                  </div>
                </Link>
              </li>
              {categories.map(cat => (
                <li key={cat.id}>
                  <Link to={`/services?category=${cat.id}`} className={categoryId === cat.id ? 'active' : ''}>
                    <div className="d-flex justify-between align-center">
                      <span>{cat.name}</span>
                      {categoryId === cat.id && <CheckCircle2 size={16} className="text-primary" />}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="sidebar-widget mt-6">
            <div className="widget-header">
              <SlidersHorizontal size={18} className="text-primary" />
              <h3 className="filter-title">Price Range</h3>
            </div>
            <div className="price-range-wrapper">
              <div className="d-flex justify-between text-sm fw-medium text-muted mb-2">
                <span>₹0</span>
                <span>₹5000+</span>
              </div>
              <input type="range" className="range-slider" min="0" max="5000" defaultValue="5000" />
            </div>
          </div>
        </aside>
        
        {/* Main Content */}
        <main className="services-content">
          <div className="content-header d-flex justify-between align-center mb-6">
            <h2 className="content-title">Available Services <span className="text-muted text-sm fw-normal ml-2">({displayServices.length} results)</span></h2>
            <div className="sort-wrapper glass-effect-light">
              <select className="sort-select">
                <option>Sort by: Recommended</option>
                <option>Rating: High to Low</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
              </select>
            </div>
          </div>
          
          <div className="services-list">
            {displayServices.map(service => (
              <div key={service.id} className="service-list-card">
                <div className="service-list-img-wrapper">
                  <img src={service.image} alt={service.title} className="service-list-img" />
                  <div className="service-badge">Featured</div>
                </div>
                <div className="service-list-info">
                  <div className="d-flex justify-between align-start mb-2">
                    <div>
                      <h3 className="service-list-title">{service.title}</h3>
                      <div className="d-flex align-center gap-2 mt-1 mb-3">
                        <div className="rating-pill-sm d-flex align-center gap-1">
                          <Star size={14} className="text-warning" fill="currentColor"/>
                          <span className="fw-semibold text-sm">{service.rating}</span>
                        </div>
                        <span className="text-muted text-sm">({service.reviews} reviews)</span>
                      </div>
                    </div>
                    <div className="service-list-price">₹{service.price}</div>
                  </div>
                  
                  <p className="service-list-desc">
                    Premium {service.title.toLowerCase()} service with top-rated professionals. Includes full inspection, standard setup, and a 30-day service warranty.
                  </p>
                  
                  <div className="service-list-footer d-flex align-center justify-between mt-auto">
                    <div className="d-flex gap-3">
                      <span className="perk-badge">✓ Verified Pro</span>
                      <span className="perk-badge">✓ Quick Service</span>
                    </div>
                    <Link to={`/services/${service.id}`} className="btn btn-primary btn-sm d-flex align-center gap-2">
                      View Details <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Services;
