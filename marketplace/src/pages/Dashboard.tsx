import { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, Paintbrush, Wrench, Settings, AlertTriangle, PhoneCall, Star, 
  CheckCircle, Shield, MapPin, Clock, Navigation, Crown, ChevronRight, Phone, Search,
  LayoutDashboard, Grid, Calendar
} from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');

  const renderOverview = () => (
    <>
      <div className="dashboard-header mb-8 fade-in">
        <div className="dashboard-header-content">
          <h1 className="dashboard-title">Welcome back, <span className="text-primary">Sarah</span> 👋</h1>
          <p className="dashboard-subtitle">Here's what's happening with your home services today.</p>
        </div>
        <div className="dashboard-stats">
          <div className="stat-card">
            <span className="stat-value">2</span>
            <span className="stat-label">Active Bookings</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">₹1,200</span>
            <span className="stat-label">Saved this month</span>
          </div>
        </div>
      </div>

      <div className="dashboard-layout fade-in" style={{animationDelay: '0.1s'}}>
        {/* Main Left Column */}
        <div className="dashboard-main">
          
          {/* Quick Categories */}
          <div className="dash-categories">
            <div className="dash-cat-card" onClick={() => setActiveTab('categories')}>
              <div className="dash-cat-img-wrapper">
                <img src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=300" alt="Beauty" className="dash-cat-img" />
                <div className="dash-cat-icon"><Sparkles className="text-pink-500" size={16} /></div>
              </div>
              <div className="dash-cat-content bg-pink-50">
                <div>
                  <h3 className="dash-cat-title">Beauty & Wellness</h3>
                  <p className="dash-cat-subtitle">Hair, Makeup, Spa</p>
                </div>
                <div className="dash-cat-status text-pink-600">Available Now</div>
              </div>
            </div>

            <div className="dash-cat-card" onClick={() => setActiveTab('categories')}>
              <div className="dash-cat-img-wrapper">
                <img src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=300" alt="Cleaning" className="dash-cat-img" />
                <div className="dash-cat-icon"><Paintbrush className="text-blue-500" size={16} /></div>
              </div>
              <div className="dash-cat-content bg-blue-50">
                <div>
                  <h3 className="dash-cat-title">Home Cleaning</h3>
                  <p className="dash-cat-subtitle">Deep Clean, Regular</p>
                </div>
                <div className="dash-cat-status text-blue-600">Available Now</div>
              </div>
            </div>

            <div className="dash-cat-card" onClick={() => setActiveTab('categories')}>
              <div className="dash-cat-img-wrapper">
                <img src="https://images.unsplash.com/photo-1581141849291-1125c7b692b5?auto=format&fit=crop&q=80&w=300" alt="Repairs" className="dash-cat-img" />
                <div className="dash-cat-icon"><Wrench className="text-orange-500" size={16} /></div>
              </div>
              <div className="dash-cat-content bg-orange-50">
                <div>
                  <h3 className="dash-cat-title">Home Repairs</h3>
                  <p className="dash-cat-subtitle">Plumbing, Electrical</p>
                </div>
                <div className="dash-cat-status text-orange-600">Available Now</div>
              </div>
            </div>

            <div className="dash-cat-card" onClick={() => setActiveTab('categories')}>
              <div className="dash-cat-img-wrapper">
                <img src="https://images.unsplash.com/photo-1626806819282-2c1dc01a5e0c?auto=format&fit=crop&q=80&w=300" alt="Appliance" className="dash-cat-img" />
                <div className="dash-cat-icon"><Settings className="text-green-500" size={16} /></div>
              </div>
              <div className="dash-cat-content bg-green-50">
                <div>
                  <h3 className="dash-cat-title">Appliance Repair</h3>
                  <p className="dash-cat-subtitle">AC, Washing Machine</p>
                </div>
                <div className="dash-cat-status text-green-600">Available Now</div>
              </div>
            </div>
          </div>

          {/* Emergency Banner */}
          <div className="emergency-banner">
            <div className="d-flex align-center gap-4 relative z-10">
              <div className="emergency-icon-wrapper"><AlertTriangle size={28} /></div>
              <div className="emergency-info">
                <h3>Emergency Services</h3>
                <p>24/7 urgent repairs available</p>
              </div>
            </div>
            <button className="btn-emergency d-flex align-center gap-2">
              <PhoneCall size={20} /> Call Now
            </button>
          </div>

          {/* Neighborhood Pros */}
          <div className="section-header">
            <div>
              <h2>Neighborhood Pros</h2>
              <p>Top-rated professionals near you</p>
            </div>
          </div>

          <div className="pros-grid">
            {/* Pro Card 1 */}
            <div className="pro-card">
              <div className="pro-header">
                <div className="pro-avatar-wrapper">
                  <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150" alt="Priya" className="pro-avatar" />
                  <div className="pro-badge"><Crown size={12} strokeWidth={3} /></div>
                </div>
                <div>
                  <h4 className="pro-name">Priya Sharma</h4>
                  <p className="pro-role">Beauty Specialist</p>
                  <div className="pro-rating">
                    <Star size={14} className="text-warning" fill="currentColor" color="currentColor" />
                    <span className="fw-semibold text-main">4.9</span> (127) &bull; 0.8 km away
                  </div>
                </div>
              </div>
              <div className="pro-tags">
                <span className="tag-verified"><CheckCircle size={12} /> Verified</span>
                <span className="tag-certified"><Shield size={12} /> Certified</span>
              </div>
              <div className="pro-skills">
                <span className="pro-skill">Hair Styling</span>
                <span className="pro-skill">Makeup</span>
                <span className="pro-skill">Facial</span>
              </div>
              <div className="pro-footer">
                <div>
                  <div className="pro-price">₹299 onwards</div>
                  <div className="dash-cat-status mt-1 text-green-600" style={{fontSize: '0.75rem'}}>Available today</div>
                </div>
                <div className="pro-stats">
                  <div>Response time</div>
                  <div className="fw-semibold text-main">5 min</div>
                </div>
              </div>
            </div>

            {/* Pro Card 2 */}
            <div className="pro-card">
              <div className="pro-header">
                <div className="pro-avatar-wrapper">
                  <img src="https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=150" alt="Rajesh" className="pro-avatar" />
                </div>
                <div>
                  <h4 className="pro-name">Rajesh Kumar</h4>
                  <p className="pro-role">Plumber</p>
                  <div className="pro-rating">
                    <Star size={14} className="text-warning" fill="currentColor" color="currentColor" />
                    <span className="fw-semibold text-main">4.8</span> (89) &bull; 1.2 km away
                  </div>
                </div>
              </div>
              <div className="pro-tags">
                <span className="tag-verified border-tag"><CheckCircle size={12} /> Verified</span>
                <span className="tag-certified border-tag"><Shield size={12} /> Background Check</span>
              </div>
              <div className="pro-skills">
                <span className="pro-skill">Pipe Repair</span>
                <span className="pro-skill">Bathroom Fitting</span>
                <span className="pro-skill">Water Heater</span>
              </div>
              <div className="pro-footer">
                <div>
                  <div className="pro-price">₹149 onwards</div>
                  <div className="dash-cat-status mt-1 text-green-600" style={{fontSize: '0.75rem'}}>Available in 30 min</div>
                </div>
                <div className="pro-stats">
                  <div>Response time</div>
                  <div className="fw-semibold text-main">3 min</div>
                </div>
              </div>
            </div>
            
            {/* Pro Card 3 */}
            <div className="pro-card">
              <div className="pro-header">
                <div className="pro-avatar-wrapper">
                  <img src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150" alt="Meera" className="pro-avatar" />
                  <div className="pro-badge"><Crown size={12} strokeWidth={3} /></div>
                </div>
                <div>
                  <h4 className="pro-name">Meera Patel</h4>
                  <p className="pro-role">House Cleaner</p>
                  <div className="pro-rating">
                    <Star size={14} className="text-warning" fill="currentColor" color="currentColor" />
                    <span className="fw-semibold text-main">4.9</span> (156) &bull; 0.5 km away
                  </div>
                </div>
              </div>
              <div className="pro-tags">
                <span className="tag-verified"><CheckCircle size={12} /> Verified</span>
                <span className="tag-certified filled"><Shield size={12} /> Background Check</span>
              </div>
              <div className="pro-skills">
                <span className="pro-skill">Deep Cleaning</span>
                <span className="pro-skill">Kitchen</span>
              </div>
              <div className="pro-footer">
                <div>
                  <div className="pro-price">₹199 onwards</div>
                  <div className="dash-cat-status mt-1 text-orange-600" style={{fontSize: '0.75rem'}}>Available tomorrow</div>
                </div>
                <div className="pro-stats">
                  <div>Response time</div>
                  <div className="fw-semibold text-main">10 min</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="dashboard-sidebar">
          <div className="prime-banner">
            <h3><Crown size={22} /> Start Dozyo Prime<br/>7 Days Free</h3>
            <p>Cancel anytime. No commitment required.</p>
          </div>

          <div className="section-header mb-4 mt-6">
            <h2 style={{fontSize: '1.25rem'}}>Active Bookings</h2>
            <button className="view-all btn-text" onClick={() => setActiveTab('bookings')}>View All <ChevronRight size={16} /></button>
          </div>

          <div className="active-booking">
            <div className="booking-header">
              <div>
                <h4 className="booking-title">Hair Cut & Styling</h4>
                <p className="booking-category">Beauty & Wellness</p>
              </div>
              <div className="booking-status">
                <Navigation size={14} /> On the way
              </div>
            </div>
            <div className="provider-info d-flex justify-between">
              <div className="d-flex gap-3 align-center">
                <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150" alt="Provider" />
                <div>
                  <div className="p-name">Priya Sharma</div>
                  <div className="p-rating">
                    <Star size={14} className="text-warning" fill="currentColor" color="currentColor" /> 4.9
                  </div>
                </div>
              </div>
              <div className="d-flex gap-2">
                <button className="btn-icon outline-btn"><MapPin size={18} /></button>
                <button className="btn-icon outline-btn"><Phone size={18} /></button>
              </div>
            </div>
            <div className="booking-details">
              <div className="b-detail-row">
                <Clock size={18} className="b-detail-icon" />
                <span className="b-detail-label">Scheduled:</span>
                <span className="b-detail-val">2:30 PM Today</span>
              </div>
              <div className="b-detail-row">
                <MapPin size={18} className="b-detail-icon" />
                <span className="b-detail-label">Location:</span>
                <span className="b-detail-val text-right" style={{textAlign: 'right'}}>Home - Bandra West</span>
              </div>
              <div className="b-detail-row">
                <Navigation size={18} className="b-detail-icon text-primary" />
                <span className="b-detail-label">ETA:</span>
                <span className="b-detail-val text-right booking-eta" style={{textAlign: 'right'}}>15 min</span>
              </div>
            </div>
            <div className="booking-footer">
              <div className="booking-price">₹899</div>
              <div className="booking-actions">
                <button className="btn-reschedule">Reschedule</button>
                <button className="btn-cancel">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  const renderCategories = () => (
    <div className="fade-in">
      <div className="dashboard-header mb-8" style={{padding: '2rem'}}>
        <h1 className="dashboard-title">All Categories</h1>
        <p className="dashboard-subtitle">Browse through all available home services.</p>
      </div>
      <div className="dash-categories" style={{gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))'}}>
        {/* Mocked Categories List */}
        {[
          {name: 'Beauty & Wellness', img: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=300', price: '₹299', icon: <Sparkles className="text-pink-500" size={16}/>, color: 'bg-pink-50', text: 'text-pink-600'},
          {name: 'Home Cleaning', img: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=300', price: '₹199', icon: <Paintbrush className="text-blue-500" size={16}/>, color: 'bg-blue-50', text: 'text-blue-600'},
          {name: 'Home Repairs', img: 'https://images.unsplash.com/photo-1581141849291-1125c7b692b5?auto=format&fit=crop&q=80&w=300', price: '₹149', icon: <Wrench className="text-orange-500" size={16}/>, color: 'bg-orange-50', text: 'text-orange-600'},
          {name: 'Appliance Repair', img: 'https://images.unsplash.com/photo-1626806819282-2c1dc01a5e0c?auto=format&fit=crop&q=80&w=300', price: '₹99', icon: <Settings className="text-green-500" size={16}/>, color: 'bg-green-50', text: 'text-green-600'},
          {name: 'Electrician', img: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&q=80&w=300', price: '₹149', icon: <Settings className="text-orange-500" size={16}/>, color: 'bg-orange-50', text: 'text-orange-600'},
          {name: 'Pest Control', img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=300', price: '₹499', icon: <Shield className="text-purple-500" size={16}/>, color: 'bg-purple-50', text: 'text-purple-600'},
          {name: 'Painting', img: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&q=80&w=300', price: '₹1999', icon: <Paintbrush className="text-blue-500" size={16}/>, color: 'bg-blue-50', text: 'text-blue-600'},
        ].map((cat, i) => (
          <Link to="/services" key={i} className="dash-cat-card">
            <div className="dash-cat-img-wrapper">
              <img src={cat.img} alt={cat.name} className="dash-cat-img" />
              <div className="dash-cat-icon">{cat.icon}</div>
            </div>
            <div className={`dash-cat-content ${cat.color}`}>
              <div>
                <h3 className="dash-cat-title">{cat.name}</h3>
                <p className="dash-cat-subtitle">Multiple services</p>
              </div>
              <div className="d-flex justify-between align-center mt-2">
                <span className="dash-cat-price">Starting {cat.price}</span>
              </div>
              <div className={`dash-cat-status ${cat.text}`}>Available Now</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );

  const renderBookings = () => (
    <div className="fade-in">
      <div className="dashboard-header mb-8" style={{padding: '2rem'}}>
        <h1 className="dashboard-title">My Bookings</h1>
        <p className="dashboard-subtitle">Manage your active and past service requests.</p>
      </div>
      
      <div className="booking-history-grid" style={{display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '800px', margin: '0 auto'}}>
         {/* Active Booking */}
         <div className="active-booking">
            <div className="booking-header">
              <div>
                <h4 className="booking-title">Hair Cut & Styling</h4>
                <p className="booking-category">Beauty & Wellness</p>
              </div>
              <div className="booking-status">
                <Navigation size={14} /> On the way
              </div>
            </div>
            <div className="provider-info d-flex justify-between">
              <div className="d-flex gap-3 align-center">
                <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150" alt="Provider" />
                <div>
                  <div className="p-name">Priya Sharma</div>
                  <div className="p-rating">
                    <Star size={14} className="text-warning" fill="currentColor" color="currentColor" /> 4.9
                  </div>
                </div>
              </div>
              <div className="d-flex gap-2">
                <button className="btn-icon outline-btn"><MapPin size={18} /></button>
                <button className="btn-icon outline-btn"><Phone size={18} /></button>
              </div>
            </div>
            <div className="booking-details">
              <div className="b-detail-row">
                <Clock size={18} className="b-detail-icon" />
                <span className="b-detail-label">Scheduled:</span>
                <span className="b-detail-val">2:30 PM Today</span>
              </div>
              <div className="b-detail-row">
                <MapPin size={18} className="b-detail-icon" />
                <span className="b-detail-label">Location:</span>
                <span className="b-detail-val text-right" style={{textAlign: 'right'}}>Home - Bandra West</span>
              </div>
              <div className="b-detail-row">
                <Navigation size={18} className="b-detail-icon text-primary" />
                <span className="b-detail-label">ETA:</span>
                <span className="b-detail-val text-right booking-eta" style={{textAlign: 'right'}}>15 min</span>
              </div>
            </div>
            <div className="booking-footer">
              <div className="booking-price">₹899</div>
              <div className="booking-actions">
                <button className="btn-reschedule">Reschedule</button>
                <button className="btn-cancel">Cancel</button>
              </div>
            </div>
          </div>

          {/* Past Booking */}
          <div className="active-booking" style={{opacity: 0.7}}>
            <div className="booking-header">
              <div>
                <h4 className="booking-title">Plumbing - Pipe Repair</h4>
                <p className="booking-category">Home Repair</p>
              </div>
              <div className="booking-status progress text-green-500" style={{background: '#f0fdf4'}}>
                <CheckCircle size={14} /> Completed
              </div>
            </div>
            <div className="provider-info d-flex justify-between" style={{marginBottom: '0'}}>
              <div className="d-flex gap-3 align-center">
                <img src="https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=150" alt="Provider" />
                <div>
                  <div className="p-name">Rajesh Kumar</div>
                  <div className="text-muted" style={{fontSize: '0.85rem'}}>Oct 12, 2025</div>
                </div>
              </div>
              <div className="booking-price">₹450</div>
            </div>
            <div className="booking-footer" style={{marginTop: '1rem', paddingTop: '1rem'}}>
              <div className="pro-rating text-warning">
                 <Star fill="currentColor" size={16}/> <Star fill="currentColor" size={16}/> <Star fill="currentColor" size={16}/> <Star fill="currentColor" size={16}/> <Star fill="currentColor" size={16}/>
              </div>
              <button className="btn-reschedule text-primary">Book Again</button>
            </div>
          </div>
      </div>
    </div>
  );

  return (
    <div className="container dashboard-container">
      {/* Top Nav & Search */}
      <div className="dash-top-control fade-in" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem'}}>
         
         {/* Functional Toggles */}
         <div className="dash-toggles" style={{display: 'flex', background: '#f1f5f9', padding: '0.35rem', borderRadius: '14px', gap: '0.5rem'}}>
            <button 
              className={`dash-toggle-btn ${activeTab === 'overview' ? 'active' : ''}`} 
              onClick={() => setActiveTab('overview')}
            >
              <LayoutDashboard size={18} /> Overview
            </button>
            <button 
              className={`dash-toggle-btn ${activeTab === 'categories' ? 'active' : ''}`} 
              onClick={() => setActiveTab('categories')}
            >
              <Grid size={18} /> Categories
            </button>
            <button 
              className={`dash-toggle-btn ${activeTab === 'bookings' ? 'active' : ''}`} 
              onClick={() => setActiveTab('bookings')}
            >
              <Calendar size={18} /> My Bookings
            </button>
         </div>

         {/* Search Box */}
         <div className="dash-search" style={{display: 'flex', alignItems: 'center', background: 'white', border: '1px solid #e2e8f0', borderRadius: '99px', padding: '0.6rem 1.25rem', width: '350px', boxShadow: '0 2px 10px rgba(0,0,0,0.02)'}}>
            <Search size={18} className="text-muted" style={{marginRight: '0.75rem'}} />
            <input type="text" placeholder="Search for services, pros..." style={{border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.95rem', fontWeight: 500}} />
         </div>
      </div>

      {/* Render Active View */}
      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'categories' && renderCategories()}
      {activeTab === 'bookings' && renderBookings()}

    </div>
  );
};

export default Dashboard;
