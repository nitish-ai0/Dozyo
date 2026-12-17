import { categories, whyChooseUs } from '../data/mockData';
import {
  ShieldCheck,
  HeartPulse,
  BadgeDollarSign,
  Star,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import './Home.css';
import { Link } from 'react-router-dom';

import SearchBox from '../components/SearchBox';
import { useShop, money } from '../shop';
const Home = () => {
  const { services } = useShop();
  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-bg-overlay"></div>
        <div className="container hero-container relative z-10">
          <div className="hero-content">
            <div className="badge-pill mb-4">
              <Sparkles size={16} className="text-accent" />
              <span>Premium Home Services</span>
            </div>
            <h1 className="hero-title">
              Home services,
              <br />
              <span className="text-gradient">reimagined.</span>
            </h1>
            <p className="hero-subtitle">
              Experience world-class professionals right at your doorstep. Book
              trusted experts for your home today.
            </p>

            <div className="hero-search-wrapper">
              <SearchBox />
            </div>
          </div>
          <div className="hero-categories">
            {categories.slice(0, 6).map((cat) => (
              <Link
                to={`/services?category=${cat.id}`}
                key={cat.id}
                className="quick-category-card glass-effect"
              >
                <img src={cat.image} alt={cat.name} className="cat-img" />
                <span className="cat-name">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="container section-padding">
        <div className="d-flex justify-between align-center mb-8">
          <div>
            <h2 className="section-title mb-2">Explore Services</h2>
            <p className="text-muted text-lg">
              Find the perfect professional for your needs.
            </p>
          </div>
          <Link
            to="/services"
            className="btn btn-outline d-flex align-center gap-2 view-all-btn"
          >
            View All <ArrowRight size={18} />
          </Link>
        </div>
        <div className="categories-grid">
          {categories.map((cat) => (
            <Link
              to={`/services?category=${cat.id}`}
              key={cat.id}
              className="category-card"
            >
              <div className="cat-image-wrapper">
                <img
                  loading="lazy"
                  src={cat.image}
                  alt={cat.name}
                  className="cat-image-lg"
                />
                <div className="cat-image-overlay"></div>
              </div>
              <p className="cat-title">{cat.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Promo Banner */}
      <section className="container section-padding pt-0">
        <div className="promo-banner">
          <div className="banner-content">
            <div className="badge-pill light mb-4">Home cleaning</div>
            <h2>Find a cleaning service</h2>
            <p>
              Experience premium home cleaning services with verified
              professionals and state-of-the-art equipment.
            </p>
            <Link className="banner-btn" to="/services?category=7">
              Explore cleaning
            </Link>
          </div>
          <div className="banner-image-wrapper">
            <img
              loading="lazy"
              src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=800"
              alt="Cleaning"
              className="banner-image"
            />
          </div>
        </div>
      </section>

      {/* Trending Services */}
      <section className="trending-section section-padding">
        <div className="container">
          <div className="text-center mb-10">
            <h2 className="section-title mb-2">Trending Services</h2>
            <p className="text-muted text-lg">Compare services and prices.</p>
          </div>
          <div className="trending-grid">
            {services.slice(0, 4).map((service) => (
              <Link
                to={`/services/${service.id}`}
                key={service.id}
                className="trending-card"
              >
                <div className="trending-img-wrapper">
                  <img
                    loading="lazy"
                    src={service.image}
                    alt={service.title}
                    className="trending-img"
                  />

                  <div className="trending-overlay">
                    <span className="book-now-btn">Book Now</span>
                  </div>
                </div>
                <div className="trending-content">
                  <h3 className="trending-title">{service.title}</h3>
                  <p>{service.description}</p>
                  <div className="trending-meta d-flex align-center justify-between">
                    <div className="d-flex align-center gap-2 rating-pill">
                      <Star
                        size={14}
                        className="text-warning"
                        fill="currentColor"
                      />
                      <span className="fw-semibold">{service.rating}</span>
                      <span className="text-muted text-sm">
                        ({service.reviews})
                      </span>
                    </div>
                    <div className="trending-price">{money(service.price)}</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="container section-padding">
        <div className="text-center mb-12">
          <h2 className="section-title mb-2">The Dozyo Difference</h2>
          <p className="text-muted text-lg max-w-2xl mx-auto">
            We bring you the best professionals so you can sit back and relax.
          </p>
        </div>
        <div className="features-grid">
          {whyChooseUs.map((feature, idx) => (
            <div key={idx} className="feature-card">
              <div className="feature-icon-wrapper">
                {idx === 0 && (
                  <ShieldCheck
                    size={36}
                    className="text-primary icon-transition"
                  />
                )}
                {idx === 1 && (
                  <HeartPulse
                    size={36}
                    className="text-primary icon-transition"
                  />
                )}
                {idx === 2 && (
                  <BadgeDollarSign
                    size={36}
                    className="text-primary icon-transition"
                  />
                )}
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="text-muted line-height-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
