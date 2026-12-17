import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Briefcase, Activity, Settings, 
  Bell, Search, ShieldCheck, CheckCircle2, XCircle, TrendingUp, 
  LogOut, UserPlus
} from 'lucide-react';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const navigate = useNavigate();

  const [users] = useState([
    { id: 1, name: 'Anita Sharma', role: 'Customer', status: 'Active', joined: 'Oct 12, 2025' },
    { id: 2, name: 'Rajesh Kumar', role: 'Professional', status: 'Active', joined: 'Sep 05, 2025' },
    { id: 3, name: 'Vikram Patel', role: 'Professional', status: 'Pending Review', joined: 'Today' },
    { id: 4, name: 'Priya Desai', role: 'Customer', status: 'Inactive', joined: 'Jan 22, 2024' }
  ]);

  const [services] = useState([
    { id: 101, name: 'Advanced Pipe Installation', vendor: 'Rajesh Kumar', category: 'Plumbing', status: 'Pending Review' },
    { id: 102, name: 'Home Deep Cleaning', vendor: 'CleanCo', category: 'Cleaning', status: 'Active' },
    { id: 103, name: 'Full House Wiring', vendor: 'Electric Pros', category: 'Electrician', status: 'Active' }
  ]);

  const handleLogout = () => {
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('authRole');
    localStorage.removeItem('userRole');
    navigate('/auth');
  };

  const renderOverviewTab = () => (
    <>
      <div className="admin-welcome-banner glass-panel fade-in">
        <div>
          <h1 className="welcome-title">Platform Overview</h1>
          <p className="welcome-subtitle">Welcome to the central admin panel for Dozyo.</p>
        </div>
      </div>

      <div className="stats-row fade-in" style={{animationDelay: '0.1s'}}>
        <div className="stat-card glass-panel">
          <div className="stat-icon bg-blue"><Users size={24} className="text-blue-600" /></div>
          <div className="stat-details">
            <span className="label">Total Users</span>
            <span className="value">12,450 <TrendingUp size={16} className="text-green-500" /></span>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon bg-orange"><Briefcase size={24} className="text-orange-600" /></div>
          <div className="stat-details">
            <span className="label">Active Pros</span>
            <span className="value">845 <TrendingUp size={16} className="text-green-500" /></span>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon bg-green"><Activity size={24} className="text-green-600" /></div>
          <div className="stat-details">
            <span className="label">Jobs Today</span>
            <span className="value">342</span>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon bg-purple"><TrendingUp size={24} className="text-purple-600" /></div>
          <div className="stat-details">
            <span className="label">Platform Revenue</span>
            <span className="value">₹1.2L <TrendingUp size={16} className="text-green-500" /></span>
          </div>
        </div>
      </div>

      <div className="content-grid fade-in" style={{animationDelay: '0.2s'}}>
        <div className="grid-col-left">
          <div className="section-header">
            <h2>Recent Activity</h2>
          </div>
          <div className="glass-panel p-6">
            <div className="timeline">
              <div className="timeline-event">
                <div className="time text-muted">10:45 AM</div>
                <div className="event-content">
                  <h4>New Professional Registration</h4>
                  <p>Vikram Patel applied as Electrician</p>
                </div>
              </div>
              <div className="timeline-event">
                <div className="time text-muted">09:30 AM</div>
                <div className="event-content">
                  <h4>Service Completed</h4>
                  <p>Pipe Leak Repair by Rajesh Kumar (₹450)</p>
                </div>
              </div>
              <div className="timeline-event">
                <div className="time text-muted">Yesterday</div>
                <div className="event-content">
                  <h4>System Alert</h4>
                  <p>High traffic volume detected in Mumbai region</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid-col-right">
          <div className="section-header">
            <h2>Action Items</h2>
          </div>
          <div className="glass-panel p-6 d-flex flex-column gap-4">
            <div className="admin-action-item">
               <div className="icon-wrapper bg-orange"><UserPlus size={20} className="text-orange-600" /></div>
               <div className="action-content">
                 <h4>Review 12 pending pros</h4>
                 <button className="btn-text text-primary text-sm mt-1" onClick={() => setActiveTab('users')}>Go to Users →</button>
               </div>
            </div>
            <div className="admin-action-item">
               <div className="icon-wrapper bg-blue"><Briefcase size={20} className="text-blue-600" /></div>
               <div className="action-content">
                 <h4>Review 5 new services</h4>
                 <button className="btn-text text-primary text-sm mt-1" onClick={() => setActiveTab('services')}>Go to Services →</button>
               </div>
            </div>
            <div className="admin-action-item">
               <div className="icon-wrapper bg-purple"><ShieldCheck size={20} className="text-purple-600" /></div>
               <div className="action-content">
                 <h4>Resolve 3 reported issues</h4>
                 <button disabled title="Unavailable in preview" className="btn-text text-primary text-sm mt-1">View Reports →</button>
               </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  const renderUsersTab = () => (
    <div className="tab-page fade-in">
      <div className="section-header mb-6">
        <h1 className="welcome-title">User Management</h1>
        <div className="d-flex gap-4">
          <div className="search-bar" style={{width: '300px', background: 'white', border: '1px solid #e2e8f0'}}>
             <Search size={18} className="text-muted" />
             <input disabled title="Unavailable in preview" type="text" placeholder="Search users by name, email..." />
          </div>
          <button disabled title="Unavailable in preview" className="btn-primary d-flex align-center gap-2"><UserPlus size={18}/> Add Admin</button>
        </div>
      </div>

      <div className="glass-panel p-0 overflow-hidden">
        <table className="transaction-table w-full">
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td className="fw-bold">{u.name}</td>
                <td><span className="badge-pill bg-blue text-blue-600">{u.role}</span></td>
                <td>
                   <span className={`badge-pill ${u.status === 'Active' ? 'bg-green text-green-600' : u.status === 'Pending Review' ? 'bg-orange text-orange-600' : 'bg-gray text-muted'}`}>
                     {u.status}
                   </span>
                </td>
                <td className="text-muted">{u.joined}</td>
                <td>
                  <button disabled title="Unavailable in preview" className="btn-text text-primary fw-bold mr-4">View</button>
                  {u.status === 'Pending Review' && <button disabled title="Unavailable in preview" className="btn-text text-green-600 fw-bold">Approve</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderServicesTab = () => (
    <div className="tab-page fade-in">
      <div className="section-header mb-6">
        <h1 className="welcome-title">Service & Listings</h1>
        <button disabled title="Unavailable in preview" className="btn-outline">Manage Categories</button>
      </div>

      <div className="glass-panel p-0 overflow-hidden">
        <table className="transaction-table w-full">
          <thead>
            <tr>
              <th>Service Name</th>
              <th>Vendor</th>
              <th>Category</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {services.map(s => (
              <tr key={s.id}>
                <td className="fw-bold">{s.name}</td>
                <td>{s.vendor}</td>
                <td><span className="service-tag">{s.category}</span></td>
                <td>
                   <span className={`badge-pill ${s.status === 'Active' ? 'bg-green text-green-600' : 'bg-orange text-orange-600'}`}>
                     {s.status}
                   </span>
                </td>
                <td>
                  {s.status === 'Pending Review' ? (
                    <>
                      <button disabled title="Unavailable in preview" className="btn-text text-green-600 fw-bold mr-4"><CheckCircle2 size={16} className="inline mr-1" />Approve</button>
                      <button disabled title="Unavailable in preview" className="btn-text text-red-500 fw-bold"><XCircle size={16} className="inline mr-1" />Reject</button>
                    </>
                  ) : (
                    <button disabled title="Unavailable in preview" className="btn-text text-primary fw-bold">Edit</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="admin-wrapper">
      <aside className="admin-sidebar"><p style={{padding:"1rem",background:"#e0f2fe",color:"#075985"}}>Preview only. Sample data and local actions. Disabled controls are unavailable.</p>
        <div className="admin-logo">
          <div className="logo-mark" style={{width: '32px', height: '32px', position: 'relative'}}><div className="logo-mark-inner"></div></div>
          <span>Dozyo Admin</span>
        </div>
        <nav className="admin-nav">
          <button className={`nav-item btn-text ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
            <LayoutDashboard size={20} /> Overview
          </button>
          <button className={`nav-item btn-text ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
            <Users size={20} /> Users & Pros
          </button>
          <button className={`nav-item btn-text ${activeTab === 'services' ? 'active' : ''}`} onClick={() => setActiveTab('services')}>
            <Briefcase size={20} /> Services
          </button>
          <button className={`nav-item btn-text ${activeTab === 'analytics' ? 'active' : ''}`} onClick={() => setActiveTab('analytics')}>
            <Activity size={20} /> Platform Analytics
          </button>
          <button className={`nav-item btn-text ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
            <Settings size={20} /> Settings
          </button>
        </nav>
        <div className="admin-sidebar-footer">
          <button 
            className="pro-status-toggle-btn w-full d-flex justify-center align-center gap-2" 
            style={{ color: '#ef4444', backgroundColor: '#fef2f2', borderColor: '#fee2e2' }}
            onClick={handleLogout}
          >
            <LogOut size={18} /> Log Out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div className="search-bar">
            <Search size={18} className="text-muted" />
            <input disabled title="Unavailable in preview" type="text" placeholder="Global search..." />
          </div>
          <div className="header-actions">
            <button disabled title="Unavailable in preview" className="icon-btn"><Bell size={20} /><span className="badge-dot"></span></button>
            <div className="user-profile">
              <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100" alt="Admin" />
              <div className="user-info">
                <span className="name">Super Admin</span>
                <span className="role">System Administrator</span>
              </div>
            </div>
          </div>
        </header>

        <div className="admin-content">
          {activeTab === 'overview' && renderOverviewTab()}
          {activeTab === 'users' && renderUsersTab()}
          {activeTab === 'services' && renderServicesTab()}
          {/* Mock placeholders for others */}
          {activeTab === 'analytics' && (
             <div className="fade-in text-center p-8 glass-panel mt-6">
                <Activity size={48} className="text-muted mx-auto mb-4" />
                <h2 className="fw-bold mb-2">Analytics Dashboard</h2>
                <p className="text-muted">Detailed platform analytics will appear here.</p>
             </div>
          )}
          {activeTab === 'settings' && (
             <div className="fade-in text-center p-8 glass-panel mt-6">
                <Settings size={48} className="text-muted mx-auto mb-4" />
                <h2 className="fw-bold mb-2">System Settings</h2>
                <p className="text-muted">Global configuration settings will appear here.</p>
             </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
