import { User, MapPin, Edit2, Package, Heart, CreditCard, LogOut, Camera } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Profile.css';

const Profile = () => {
  const [activeTab, setActiveTab] = useState('personal');
  const navigate = useNavigate();

  const handleLogout = () => {
    // In a real app, clear auth tokens or state here
    navigate('/');
  };

  return (
    <div className="container profile-container">
      <div className="profile-layout">
        
        {/* Sidebar */}
        <aside className="profile-sidebar">
          <div className="profile-user-card">
            <div className="profile-avatar-wrapper">
              <img 
                src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200" 
                alt="User Profile" 
                className="profile-avatar"
              />
              <button className="profile-avatar-edit">
                <Camera size={14} />
              </button>
            </div>
            <h2 className="profile-name">Rahul Sharma</h2>
            <p className="profile-email">rahul.sharma@example.com</p>
          </div>

          <nav className="profile-nav">
            <button 
              className={`profile-nav-item ${activeTab === 'personal' ? 'active' : ''}`}
              onClick={() => setActiveTab('personal')}
              style={{ width: '100%', border: 'none', background: activeTab === 'personal' ? 'var(--surface)' : 'transparent', textAlign: 'left', cursor: 'pointer' }}
            >
              <User size={20} /> Personal Info
            </button>
            <button 
              className={`profile-nav-item ${activeTab === 'bookings' ? 'active' : ''}`}
              onClick={() => setActiveTab('bookings')}
              style={{ width: '100%', border: 'none', background: activeTab === 'bookings' ? 'var(--surface)' : 'transparent', textAlign: 'left', cursor: 'pointer' }}
            >
              <Package size={20} /> My Bookings
            </button>
            <button 
              className={`profile-nav-item ${activeTab === 'addresses' ? 'active' : ''}`}
              onClick={() => setActiveTab('addresses')}
              style={{ width: '100%', border: 'none', background: activeTab === 'addresses' ? 'var(--surface)' : 'transparent', textAlign: 'left', cursor: 'pointer' }}
            >
              <MapPin size={20} /> Saved Addresses
            </button>
            <button 
              className={`profile-nav-item ${activeTab === 'payments' ? 'active' : ''}`}
              onClick={() => setActiveTab('payments')}
              style={{ width: '100%', border: 'none', background: activeTab === 'payments' ? 'var(--surface)' : 'transparent', textAlign: 'left', cursor: 'pointer' }}
            >
              <CreditCard size={20} /> Payment Methods
            </button>
            <button 
              className={`profile-nav-item ${activeTab === 'favorites' ? 'active' : ''}`}
              onClick={() => setActiveTab('favorites')}
              style={{ width: '100%', border: 'none', background: activeTab === 'favorites' ? 'var(--surface)' : 'transparent', textAlign: 'left', cursor: 'pointer' }}
            >
              <Heart size={20} /> Favorites
            </button>
            
            <button 
              className={`profile-nav-item danger`} 
              onClick={handleLogout}
              style={{ width: '100%', borderTop: '1px solid var(--border)', background: 'transparent', textAlign: 'left', cursor: 'pointer' }}
            >
              <LogOut size={20} /> Logout
            </button>
          </nav>
        </aside>

        {/* Content Area */}
        <main className="profile-content">
          {activeTab === 'personal' && (
            <div>
              <div className="profile-section-title">
                Personal Information
                <button className="btn-edit-profile">
                  <Edit2 size={16} /> Edit Profile
                </button>
              </div>
              
              <div className="profile-form-grid">
                <div className="form-group">
                  <label>Full Name</label>
                  <input type="text" className="form-control" defaultValue="Rahul Sharma" readOnly />
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <div className="d-flex" style={{ gap: '0.5rem' }}>
                    <input type="text" className="form-control" defaultValue="+91 98765 43210" readOnly style={{ flex: 1 }} />
                  </div>
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Email Address</label>
                  <input type="email" className="form-control" defaultValue="rahul.sharma@example.com" readOnly />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Bio (Optional)</label>
                  <textarea className="form-control" rows={4} readOnly defaultValue="Tech enthusiast and heavy user of Dozyo home services."></textarea>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div>
              <div className="profile-section-title">
                Saved Addresses
              </div>

              <div className="d-flex flex-column" style={{ gap: '1rem', display: 'flex', flexDirection: 'column' }}>
                <div className="address-card">
                  <div className="address-icon">
                    <MapPin size={24} />
                  </div>
                  <div className="address-details" style={{ flex: 1 }}>
                    <h4>Home <span className="address-badge">Default</span></h4>
                    <p>Flat 402, Sunshine Apartments, Linking Road<br/>Bandra West, Mumbai, Maharashtra 400050</p>
                  </div>
                  <button className="btn-edit-profile" style={{ alignSelf: 'flex-start', background: 'transparent' }}><Edit2 size={18} /></button>
                </div>

                <div className="address-card">
                  <div className="address-icon" style={{ background: '#f3f4f6', color: '#6b7280' }}>
                    <MapPin size={24} />
                  </div>
                  <div className="address-details" style={{ flex: 1 }}>
                    <h4>Office</h4>
                    <p>Tech Park, Tower B, 5th Floor<br/>Andheri East, Mumbai, Maharashtra 400093</p>
                  </div>
                  <button className="btn-edit-profile" style={{ alignSelf: 'flex-start', background: 'transparent' }}><Edit2 size={18} /></button>
                </div>

                <button className="btn-add-address" style={{ marginTop: '0.5rem' }}>
                  <MapPin size={20} /> Add New Address
                </button>
              </div>
            </div>
          )}

          {activeTab === 'bookings' && (
            <div>
              <div className="profile-section-title">
                My Bookings
              </div>
              <p style={{ color: 'var(--text-muted)' }}>You can view your active bookings from the dashboard.</p>
              <div style={{ marginTop: '1rem', textAlign: 'center', padding: '3rem 1rem', background: 'var(--surface)', borderRadius: '12px' }}>
                <Package size={48} style={{ color: 'var(--primary)', marginBottom: '1rem', opacity: 0.5 }} />
                <h3>No past bookings found</h3>
                <p style={{ color: 'var(--text-muted)' }}>You don't have any completed bookings yet.</p>
              </div>
            </div>
          )}
          
          {(activeTab === 'payments' || activeTab === 'favorites') && (
            <div>
              <div className="profile-section-title">
                {activeTab === 'payments' ? 'Payment Methods' : 'Favorites'}
              </div>
              <div style={{ marginTop: '1rem', textAlign: 'center', padding: '3rem 1rem', background: 'var(--surface)', borderRadius: '12px' }}>
                <p style={{ color: 'var(--text-muted)' }}>This feature is coming soon.</p>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};

export default Profile;
