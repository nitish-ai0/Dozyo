import Filters from '../components/Filters';
import { useSearchParams, Link } from 'react-router-dom';
import { categories } from '../data/mockData';
import {
  Star,
  Filter,
  SlidersHorizontal,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import './Services.css';

import { useShop, filter, money, categoryId as normalize } from '../shop';
const Services = () => {
  const [params, set] = useSearchParams();
  const { services, loading } = useShop();
  const categoryId = normalize(params.get('category') || '');
  const displayServices = filter(services, params);
  const ceiling = services.reduce(
    (max, s) => Math.max(max, Math.ceil(s.price)),
    5000,
  );
  const raw = Number(params.get('max') || ceiling);
  const limit =
    Number.isFinite(raw) && raw >= 0 ? Math.min(ceiling, raw) : ceiling;
  function change(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    return '?' + next;
  }
  const extra = [...new Set(services.map((s) => s.category))]
    .filter((id) => !categories.some((c) => c.id === id))
    .map((id) => ({ id, name: id.replaceAll('-', ' ') }));

  return (
    <div className="services-wrapper">
      {/* Page Header */}
      <div className="services-page-header">
        <div className="container">
          <h1 className="page-title">Explore Services</h1>
          <p className="page-subtitle">
            Find the best professionals for your home needs
          </p>
        </div>
      </div>

      <div className="container section-padding services-page-layout">
        {/* Sidebar */}
        <Filters count={displayServices.length}>
          <Link to="/services">Reset filters</Link>
          <div className="sidebar-widget">
            <div className="widget-header">
              <Filter size={18} className="text-primary" />
              <h3 className="filter-title">Categories</h3>
            </div>
            <ul className="filter-list">
              <li>
                <Link
                  to={change('category', '')}
                  className={!categoryId ? 'active' : ''}
                >
                  <div className="d-flex justify-between align-center">
                    <span>All Services</span>
                    {!categoryId && (
                      <CheckCircle2 size={16} className="text-primary" />
                    )}
                  </div>
                </Link>
              </li>
              {[...categories, ...extra].map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={change('category', cat.id)}
                    className={categoryId === cat.id ? 'active' : ''}
                  >
                    <div className="d-flex justify-between align-center">
                      <span>{cat.name}</span>
                      {categoryId === cat.id && (
                        <CheckCircle2 size={16} className="text-primary" />
                      )}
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
                <span>{money(limit)}</span>
              </div>
              <input
                type="range"
                className="range-slider"
                min="0"
                aria-label="Maximum price"
                max={ceiling}
                value={limit}
                onChange={(e) =>
                  set(change('max', e.target.value), { replace: true })
                }
              />
            </div>
          </div>
          <label>
            Minimum rating
            <select
              className="input"
              value={params.get('rating') || ''}
              onChange={(e) => set(change('rating', e.target.value))}
            >
              <option value="">Any</option>
              {[4, 4.5, 4.8].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </Filters>

        {/* Main Content */}
        <section className="services-content">
          {params.get('q') && (
            <p>
              Results for “{params.get('q')}”{' '}
              <Link to={change('q', '')}>Clear search</Link>
            </p>
          )}
          {!loading && !displayServices.length && (
            <p role="status">
              No matching services. <Link to="/services">Clear filters</Link>
            </p>
          )}
          <div className="content-header d-flex justify-between align-center mb-6">
            <h2 aria-live="polite" className="content-title">
              Available Services{' '}
              <span className="text-muted text-sm fw-normal ml-2">
                ({displayServices.length} results)
              </span>
            </h2>
            <div className="sort-wrapper glass-effect-light">
              <select
                className="sort-select"
                aria-label="Sort"
                value={params.get('sort') || ''}
                onChange={(e) => set(change('sort', e.target.value))}
              >
                <option value="popular">Most popular</option>
                <option value="">Sort by: Recommended</option>
                <option value="rating">Rating: High to Low</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="services-list">
            {displayServices.map((service) => (
              <div key={service.id} className="service-list-card">
                <div className="service-list-img-wrapper">
                  <img
                    loading="lazy"
                    src={service.image}
                    alt={service.title}
                    className="service-list-img"
                  />
                </div>
                <div className="service-list-info">
                  <div className="d-flex justify-between align-start mb-2">
                    <div>
                      <h3 className="service-list-title">{service.title}</h3>
                      <div className="d-flex align-center gap-2 mt-1 mb-3">
                        <div className="rating-pill-sm d-flex align-center gap-1">
                          <Star
                            size={14}
                            className="text-warning"
                            fill="currentColor"
                          />
                          <span className="fw-semibold text-sm">
                            {service.rating}
                          </span>
                        </div>
                        <span className="text-muted text-sm">
                          ({service.reviews} reviews)
                        </span>
                      </div>
                    </div>
                    <div className="service-list-price">
                      {money(service.price)}
                    </div>
                  </div>

                  <p className="service-list-desc">{service.description}</p>

                  <div className="service-list-footer d-flex align-center justify-between mt-auto">
                    <Link
                      to={`/services/${service.id}?${params}`}
                      className="btn btn-primary btn-sm d-flex align-center gap-2"
                    >
                      View Details <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Services;
