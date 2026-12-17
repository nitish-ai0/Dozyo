import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, ClipboardList, Wallet, Calendar as CalendarIcon, Settings, 
  Bell, Search, MapPin, CheckCircle2, XCircle, TrendingUp, Star, Phone,
  Clock, ArrowRight, Power, User, Shield, HelpCircle, Save, LogOut, Briefcase
} from 'lucide-react';
import './ProfessionalDashboard.css';

const ProfessionalDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isOnline, setIsOnline] = useState(true);
  const [activeSettingsTab, setActiveSettingsTab] = useState('personal');
  const [earningsTimeframe, setEarningsTimeframe] = useState('This Week');
  const [scheduleView, setScheduleView] = useState('Today');
  
  const [myServices] = useState([
    { id: 1, category: 'Plumbing', name: 'Pipe Leak Repair', price: '₹450', active: true },
    { id: 2, category: 'Plumbing', name: 'Water Heater Fix', price: '₹800', active: true },
    { id: 3, category: 'Plumbing', name: 'Kitchen Sink Unclog', price: '₹350', active: true },
    { id: 4, category: 'Electrician', name: 'Wiring & Fixes', price: '₹500', active: false }
  ]);
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('authRole');
    // Clear any authentication tokens/data here
    localStorage.removeItem('userRole');
    navigate('/auth');
  };
  
  const [requests, setRequests] = useState([
    {
      id: 1,
      customer: 'Anita Sharma',
      service: 'Pipe Leak Repair',
      payout: 450,
      time: 'Today, 4:00 PM',
      location: 'Andheri West (2.5 km)',
      initials: 'AS',
      color: 'bg-primary'
    },
    {
      id: 2,
      customer: 'Vikram Patel',
      service: 'Water Heater Fix',
      payout: 800,
      time: 'Tomorrow, 10:00 AM',
      location: 'Bandra East (5.1 km)',
      initials: 'VP',
      color: 'bg-dark'
    },
    {
      id: 3,
      customer: 'Priya Desai',
      service: 'Kitchen Sink Unclog',
      payout: 350,
      time: 'Today, 6:30 PM',
      location: 'Juhu (4.2 km)',
      initials: 'PD',
      color: 'bg-orange'
    }
  ]);

  const [schedule, setSchedule] = useState([
    {
      id: 101,
      title: 'Bathroom Fitting',
      time: '1:00 PM',
      location: 'Borivali East',
      status: 'In Progress'
    },
    {
      id: 102,
      title: 'Water Heater Repair',
      time: '5:30 PM',
      location: 'Kandivali West',
      status: 'Upcoming'
    }
  ]);

  const handleAccept = (reqId: number) => {
    const req = requests.find(r => r.id === reqId);
    if (req) {
      setRequests(requests.filter(r => r.id !== reqId));
      setSchedule([...schedule, {
        id: -req.id,
        title: req.service,
        time: req.time.split(',')[1]?.trim() || req.time,
        location: req.location.split('(')[0].trim(),
        status: 'Upcoming'
      }].sort((a, b) => a.time.localeCompare(b.time)));
    }
  };

  const handleDecline = (reqId: number) => {
    setRequests(requests.filter(r => r.id !== reqId));
  };

  const renderDashboardTab = () => (
    <>
      <div className="welcome-banner glass-panel fade-in">
        <div>
          <h1 className="welcome-title">Overview</h1>
          <p className="welcome-subtitle">Here's what's happening with your business today.</p>
        </div>
        <div className="banner-actions">
          <button 
            className="btn-primary" 
            onClick={() => setIsOnline(!isOnline)}
            style={{backgroundColor: isOnline ? '#ef4444' : 'var(--primary)', boxShadow: isOnline ? '0 4px 15px rgba(239, 68, 68, 0.3)' : ''}}
          >
            {isOnline ? 'Pause Incoming Requests' : 'Resume Taking Requests'}
          </button>
        </div>
      </div>

      <div className="stats-row fade-in" style={{animationDelay: '0.1s'}}>
        <div className="stat-card glass-panel">
          <div className="stat-icon bg-green"><Wallet size={24} className="text-green-600" /></div>
          <div className="stat-details">
            <span className="label">Today's Earnings</span>
            <span className="value">₹3,450 <TrendingUp size={16} className="text-green-500" /></span>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon bg-blue"><ClipboardList size={24} className="text-blue-600" /></div>
          <div className="stat-details">
            <span className="label">Active Jobs</span>
            <span className="value">{schedule.length}</span>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon bg-orange"><Star size={24} className="text-orange-600" /></div>
          <div className="stat-details">
            <span className="label">Average Rating</span>
            <span className="value">4.9</span>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon bg-purple"><TrendingUp size={24} className="text-purple-600" /></div>
          <div className="stat-details">
            <span className="label">Completion Rate</span>
            <span className="value">98%</span>
          </div>
        </div>
      </div>

      <div className="content-grid fade-in" style={{animationDelay: '0.2s'}}>
        <div className="grid-col-left">
          <div className="section-header">
            <h2>New Service Requests</h2>
            <button className="link-view-all btn-text" onClick={() => setActiveTab('requests')}>View All</button>
          </div>

          <div className="request-list">
            {!isOnline && requests.length > 0 && (
              <div className="offline-overlay glass-panel mb-4">
                <Power size={32} className="text-muted mb-2" />
                <h4>You are currently offline</h4>
                <p>Go online to accept {requests.length} pending request{requests.length > 1 ? 's' : ''}.</p>
                <button className="btn-primary mt-3" onClick={() => setIsOnline(true)}>Go Online</button>
              </div>
            )}
            
            {requests.length === 0 ? (
              <div className="empty-state glass-panel">
                <CheckCircle2 size={48} className="text-green-500 mb-3" />
                <h3>You're all caught up!</h3>
                <p>No new service requests at the moment.</p>
              </div>
            ) : (
              requests.slice(0, 2).map(req => (
                <div key={req.id} className={`request-card glass-panel ${!isOnline ? 'blurred' : ''}`}>
                  <div className="req-header">
                    <div className="d-flex align-center gap-3">
                      <div className={`req-avatar ${req.color === 'bg-dark' ? 'bg-dark' : req.color === 'bg-orange' ? 'bg-orange' : ''}`}>{req.initials}</div>
                      <div>
                        <h4>{req.customer}</h4>
                        <span className="service-tag">{req.service}</span>
                      </div>
                    </div>
                    <div className="req-payout">₹{req.payout}</div>
                  </div>
                  <div className="req-body">
                    <div className="req-detail"><Clock size={18}/> {req.time}</div>
                    <div className="req-detail"><MapPin size={18}/> {req.location}</div>
                  </div>
                  <div className="req-actions">
                    <button className="btn-accept" onClick={() => handleAccept(req.id)} disabled={!isOnline}>
                      <CheckCircle2 size={18}/> Accept
                    </button>
                    <button className="btn-decline" onClick={() => handleDecline(req.id)} disabled={!isOnline}>
                      <XCircle size={18}/> Decline
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="grid-col-right">
          <div className="section-header">
            <h2>Today's Schedule</h2>
            <button className="link-view-all btn-text" onClick={() => setActiveTab('schedule')}>View All <ArrowRight size={16}/></button>
          </div>

          <div className="schedule-panel glass-panel">
            <div className="timeline">
              {schedule.length === 0 ? (
                <div className="py-4 text-center">
                  <CalendarIcon size={32} className="text-muted mb-2 mx-auto" />
                  <p className="text-muted fw-semibold">Your schedule is clear.</p>
                </div>
              ) : (
                schedule.map((job) => (
                  <div key={job.id} className={`timeline-event ${job.status === 'In Progress' ? 'ongoing' : ''}`}>
                    <div className="time">{job.time}</div>
                    <div className="event-content">
                      {job.status === 'In Progress' && <div className="status-tag">In Progress</div>}
                      <h4>{job.title}</h4>
                      <p><MapPin size={14}/> {job.location}</p>
                    </div>
                    <button disabled title="Unavailable in preview" className={`btn-call ${job.status !== 'In Progress' ? 'outline' : ''}`}>
                      <Phone size={16}/>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );

  const renderRequestsTab = () => (
    <div className="tab-page fade-in">
      <div className="section-header mb-6">
        <h1 className="welcome-title">All Service Requests</h1>
        <span className="badge-pill bg-blue text-blue-600">{requests.length} Pending</span>
      </div>
      
      {!isOnline && requests.length > 0 && (
        <div className="offline-overlay glass-panel mb-6">
          <Power size={32} className="text-muted mb-2" />
          <h4>You are currently offline</h4>
          <p>Go online to accept pending requests.</p>
          <button className="btn-primary mt-3" onClick={() => setIsOnline(true)}>Go Online</button>
        </div>
      )}

      {requests.length === 0 ? (
        <div className="empty-state glass-panel">
          <CheckCircle2 size={48} className="text-green-500 mb-3" />
          <h3>No Pending Requests</h3>
          <p>Check back later or ensure your availability is set to Online.</p>
        </div>
      ) : (
        <div className="requests-grid-layout">
          {requests.map(req => (
            <div key={req.id} className={`request-card glass-panel ${!isOnline ? 'blurred' : ''}`}>
              <div className="req-header">
                <div className="d-flex align-center gap-3">
                  <div className={`req-avatar ${req.color === 'bg-dark' ? 'bg-dark' : req.color === 'bg-orange' ? 'bg-orange' : ''}`}>{req.initials}</div>
                  <div>
                    <h4>{req.customer}</h4>
                    <span className="service-tag">{req.service}</span>
                  </div>
                </div>
                <div className="req-payout">₹{req.payout}</div>
              </div>
              <div className="req-body">
                <div className="req-detail"><Clock size={18}/> {req.time}</div>
                <div className="req-detail"><MapPin size={18}/> {req.location}</div>
              </div>
              <div className="req-actions">
                <button className="btn-accept" onClick={() => handleAccept(req.id)} disabled={!isOnline}>
                  <CheckCircle2 size={18}/> Accept
                </button>
                <button className="btn-decline" onClick={() => handleDecline(req.id)} disabled={!isOnline}>
                  <XCircle size={18}/> Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderScheduleTab = () => (
    <div className="tab-page fade-in">
      <div className="section-header mb-6">
        <h1 className="welcome-title">My Schedule</h1>
        <div style={{display: 'flex', gap: '0.5rem'}}>
          <select className="chart-select" value={scheduleView} onChange={(e) => setScheduleView(e.target.value)}>
            <option>Today</option>
            <option>Tomorrow</option>
            <option>This Week</option>
          </select>
          <button disabled title="Unavailable in preview" className="btn-outline">Download PDF</button>
        </div>
      </div>

      <div className="schedule-panel glass-panel large-timeline">
        <h3 className="mb-6 fw-bold">{scheduleView}</h3>
        <div className="timeline">
          {schedule.length === 0 ? (
            <div className="py-8 text-center">
              <CalendarIcon size={48} className="text-muted mb-4 mx-auto" />
              <h3 className="text-muted">Your schedule is clear</h3>
              <p className="text-muted">Accept some requests to fill your day.</p>
            </div>
          ) : (
            schedule.map((job) => (
              <div key={job.id} className={`timeline-event ${job.status === 'In Progress' ? 'ongoing' : ''}`}>
                <div className="time large-time">{job.time}</div>
                <div className="event-content large-event">
                  <div className="d-flex justify-between align-start">
                    <div>
                      {job.status === 'In Progress' && <div className="status-tag">In Progress</div>}
                      <h4 style={{fontSize: '1.25rem'}}>{job.title}</h4>
                      <p className="mt-2"><MapPin size={16}/> {job.location}</p>
                    </div>
                    <div className="d-flex gap-2">
                       <button disabled title="Unavailable in preview" className={`btn-call outline`}><MapPin size={16}/></button>
                       <button disabled title="Unavailable in preview" className={`btn-call ${job.status !== 'In Progress' ? 'outline' : ''}`}><Phone size={16}/></button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );

  const renderEarningsTab = () => (
    <div className="tab-page fade-in">
      <div className="section-header mb-6">
        <h1 className="welcome-title">Earnings & Revenue</h1>
        <button disabled title="Unavailable in preview" className="btn-primary"><Wallet size={18} className="mr-2"/> Withdraw Funds</button>
      </div>

      <div className="stats-row mb-6">
        <div className="stat-card glass-panel">
          <div className="stat-details">
            <span className="label">Total Balance</span>
            <span className="value" style={{fontSize: '2rem'}}>₹12,450</span>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-details">
            <span className="label">This Week</span>
            <span className="value text-green-600">₹3,450</span>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-details">
            <span className="label">Pending Clearance</span>
            <span className="value text-orange-500">₹800</span>
          </div>
        </div>
      </div>

      <div className="earnings-chart glass-panel">
         <div className="d-flex justify-between align-center mb-6">
           <h3 className="fw-bold" style={{fontSize: '1.25rem'}}>Revenue Analytics</h3>
           <select className="chart-select" value={earningsTimeframe} onChange={(e) => setEarningsTimeframe(e.target.value)}>
             <option>This Week</option>
             <option>This Month</option>
             <option>This Year</option>
           </select>
         </div>
         <div className="chart-placeholder large">
            {earningsTimeframe === 'This Week' && (
              <>
                <div className="bar-wrapper"><div className="bar" style={{height: '40%'}}></div><span>Mon</span></div>
                <div className="bar-wrapper"><div className="bar" style={{height: '60%'}}></div><span>Tue</span></div>
                <div className="bar-wrapper"><div className="bar" style={{height: '90%', background: 'var(--primary)'}}></div><span>Wed</span></div>
                <div className="bar-wrapper"><div className="bar" style={{height: '30%'}}></div><span>Thu</span></div>
                <div className="bar-wrapper"><div className="bar" style={{height: '50%'}}></div><span>Fri</span></div>
                <div className="bar-wrapper"><div className="bar" style={{height: '80%'}}></div><span>Sat</span></div>
                <div className="bar-wrapper"><div className="bar" style={{height: '70%'}}></div><span>Sun</span></div>
              </>
            )}
            {earningsTimeframe === 'This Month' && (
              <>
                <div className="bar-wrapper" style={{width: '20%'}}><div className="bar" style={{height: '50%'}}></div><span>Week 1</span></div>
                <div className="bar-wrapper" style={{width: '20%'}}><div className="bar" style={{height: '70%'}}></div><span>Week 2</span></div>
                <div className="bar-wrapper" style={{width: '20%'}}><div className="bar" style={{height: '85%', background: 'var(--primary)'}}></div><span>Week 3</span></div>
                <div className="bar-wrapper" style={{width: '20%'}}><div className="bar" style={{height: '60%'}}></div><span>Week 4</span></div>
              </>
            )}
            {earningsTimeframe === 'This Year' && (
              <>
                <div className="bar-wrapper" style={{width: '20%'}}><div className="bar" style={{height: '40%'}}></div><span>Q1</span></div>
                <div className="bar-wrapper" style={{width: '20%'}}><div className="bar" style={{height: '60%'}}></div><span>Q2</span></div>
                <div className="bar-wrapper" style={{width: '20%'}}><div className="bar" style={{height: '90%', background: 'var(--primary)'}}></div><span>Q3</span></div>
                <div className="bar-wrapper" style={{width: '20%'}}><div className="bar" style={{height: '80%'}}></div><span>Q4</span></div>
              </>
            )}
         </div>
      </div>

      <h3 className="fw-bold mt-8 mb-4">Recent Transactions</h3>
      <div className="glass-panel p-0 overflow-hidden">
        <table className="transaction-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Today, 2:30 PM</td>
              <td>Payout for Bathroom Fitting</td>
              <td className="text-green-600 fw-bold">+₹1,200</td>
              <td><span className="badge-pill bg-green text-green-600">Completed</span></td>
            </tr>
            <tr>
              <td>Yesterday, 6:00 PM</td>
              <td>Payout for Water Heater Fix</td>
              <td className="text-green-600 fw-bold">+₹800</td>
              <td><span className="badge-pill bg-green text-green-600">Completed</span></td>
            </tr>
            <tr>
              <td>Mon, 10:15 AM</td>
              <td>Bank Withdrawal</td>
              <td className="fw-bold">-₹5,000</td>
              <td><span className="badge-pill bg-blue text-blue-600">Processing</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderSettingsTab = () => (
    <div className="tab-page fade-in">
      <h1 className="welcome-title mb-6">Account Settings</h1>
      
      <div className="settings-grid">
        <div className="settings-nav glass-panel">
           <button className={`settings-nav-item ${activeSettingsTab === 'personal' ? 'active' : ''}`} onClick={() => setActiveSettingsTab('personal')}><User size={18}/> Personal Info</button>
           <button className={`settings-nav-item ${activeSettingsTab === 'preferences' ? 'active' : ''}`} onClick={() => setActiveSettingsTab('preferences')}><Settings size={18}/> Service Preferences</button>
           <button className={`settings-nav-item ${activeSettingsTab === 'security' ? 'active' : ''}`} onClick={() => setActiveSettingsTab('security')}><Shield size={18}/> Security</button>
           <button className={`settings-nav-item ${activeSettingsTab === 'support' ? 'active' : ''}`} onClick={() => setActiveSettingsTab('support')}><HelpCircle size={18}/> Help & Support</button>
        </div>
        
        <div className="settings-content glass-panel p-6">
           {activeSettingsTab === 'personal' && (
             <div className="fade-in">
               <h3 className="fw-bold mb-6">Personal Information</h3>
               
               <div className="profile-edit-header mb-8">
                  <img src="https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=100" alt="Rajesh" className="profile-edit-img" />
                  <div>
                    <button disabled title="Unavailable in preview" className="btn-outline btn-sm mb-2">Change Photo</button>
                    <p className="text-muted text-sm">JPG, GIF or PNG. Max size of 800K</p>
                  </div>
               </div>

               <form className="settings-form">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input disabled title="Unavailable in preview" type="text" className="form-control" defaultValue="Rajesh Kumar" />
                  </div>
                  <div className="form-group">
                    <label>Email Address</label>
                    <input disabled title="Unavailable in preview" type="email" className="form-control" defaultValue="rajesh.pro@example.com" />
                  </div>
                  <div className="form-group">
                    <label>Phone Number</label>
                    <input disabled title="Unavailable in preview" type="text" className="form-control" defaultValue="+91 98765 43210" />
                  </div>
                  <div className="form-group">
                    <label>Service Area / City</label>
                    <input disabled title="Unavailable in preview" type="text" className="form-control" defaultValue="Mumbai, MH" />
                  </div>
                  <div className="form-group full-width">
                    <label>Professional Bio</label>
                    <textarea disabled className="form-control" rows={4} defaultValue="Expert plumber with 10+ years of experience in residential and commercial pipe fitting, leak repair, and water heater installations."></textarea>
                  </div>

                  <div className="form-actions mt-6">
                    <button disabled title="Unavailable in preview" type="button" className="btn-primary d-flex align-center gap-2"><Save size={18}/> Save Changes</button>
                    <button disabled title="Unavailable in preview" type="button" className="btn-outline">Cancel</button>
                  </div>
               </form>
             </div>
           )}

           {activeSettingsTab === 'preferences' && (
             <div className="fade-in">
               <h3 className="fw-bold mb-6">Service Preferences</h3>
               <form className="settings-form">
                  <div className="form-group full-width">
                    <label>Working Hours</label>
                    <div style={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
                      <input disabled title="Unavailable in preview" type="time" className="form-control" style={{flex: 1}} defaultValue="09:00" />
                      <span className="text-muted fw-bold">to</span>
                      <input disabled title="Unavailable in preview" type="time" className="form-control" style={{flex: 1}} defaultValue="18:00" />
                    </div>
                  </div>
                  <div className="form-group full-width" style={{marginTop: '1rem'}}>
                    <label>Service Radius (km): <span className="text-primary fw-bold">15 km</span></label>
                    <input disabled title="Unavailable in preview" type="range" style={{width: '100%', marginTop: '0.5rem', accentColor: 'var(--primary)'}} min="1" max="50" defaultValue="15" />
                    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#64748b', marginTop: '0.25rem'}}>
                      <span>1 km</span>
                      <span>50 km</span>
                    </div>
                  </div>
                  <div className="form-group full-width" style={{marginTop: '1rem', gap: '1rem'}}>
                    <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '1rem'}}>
                      <input disabled title="Unavailable in preview" type="checkbox" defaultChecked style={{width: '18px', height: '18px', accentColor: 'var(--primary)'}} /> Auto-accept jobs from repeat customers
                    </label>
                    <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '1rem'}}>
                      <input disabled title="Unavailable in preview" type="checkbox" defaultChecked style={{width: '18px', height: '18px', accentColor: 'var(--primary)'}} /> Receive SMS notifications for new requests
                    </label>
                  </div>
                  <div className="form-actions mt-6">
                    <button disabled title="Unavailable in preview" type="button" className="btn-primary d-flex align-center gap-2"><Save size={18}/> Save Preferences</button>
                  </div>
               </form>
             </div>
           )}

           {activeSettingsTab === 'security' && (
             <div className="fade-in">
               <h3 className="fw-bold mb-6">Security Settings</h3>
               <form className="settings-form">
                  <div className="form-group full-width">
                    <label>Current Password</label>
                    <input disabled title="Unavailable in preview" type="password" className="form-control" placeholder="••••••••" />
                  </div>
                  <div className="form-group">
                    <label>New Password</label>
                    <input disabled title="Unavailable in preview" type="password" className="form-control" placeholder="Enter new password" />
                  </div>
                  <div className="form-group">
                    <label>Confirm Password</label>
                    <input disabled title="Unavailable in preview" type="password" className="form-control" placeholder="Confirm new password" />
                  </div>
                  <div className="form-group full-width mt-4 pt-4" style={{borderTop: '1px solid #e2e8f0'}}>
                    <h4 className="fw-bold mb-2">Two-Factor Authentication</h4>
                    <p className="text-muted text-sm mb-4">Add an extra layer of security to your account. We'll send a code to your phone number when you sign in.</p>
                    <button disabled title="Unavailable in preview" type="button" className="btn-outline">Enable 2FA via SMS</button>
                  </div>
                  <div className="form-actions mt-6">
                    <button disabled title="Unavailable in preview" type="button" className="btn-primary d-flex align-center gap-2"><Save size={18}/> Update Password</button>
                  </div>
               </form>
             </div>
           )}

           {activeSettingsTab === 'support' && (
             <div className="fade-in">
               <h3 className="fw-bold mb-6">Help & Support</h3>
               <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                 <div className="glass-panel" style={{padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid #e2e8f0'}}>
                   <div className="bg-blue" style={{padding: '0.75rem', borderRadius: '50%'}}><Phone size={24} className="text-blue-600"/></div>
                   <div>
                     <h4 className="fw-bold">Contact Support</h4>
                     <p className="text-muted text-sm mt-1">Available 24/7 for urgent issues</p>
                     <p className="fw-bold mt-1" style={{fontSize: '1.1rem', color: 'var(--text-main)'}}>1800-123-4567</p>
                   </div>
                 </div>
                 <div className="glass-panel" style={{padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid #e2e8f0'}}>
                   <div className="bg-orange" style={{padding: '0.75rem', borderRadius: '50%'}}><HelpCircle size={24} className="text-orange-600"/></div>
                   <div>
                     <h4 className="fw-bold">FAQ & Knowledge Base</h4>
                     <p className="text-muted text-sm mt-1">Find answers to common questions about payouts, jobs, etc.</p>
                     <button disabled title="Unavailable in preview" className="btn-text fw-bold mt-2" style={{color: 'var(--primary)'}}>Browse Articles →</button>
                   </div>
                 </div>
                 <div className="glass-panel" style={{padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid #e2e8f0'}}>
                   <div className="bg-purple" style={{padding: '0.75rem', borderRadius: '50%'}}><Shield size={24} className="text-purple-600"/></div>
                   <div>
                     <h4 className="fw-bold">Report an Issue</h4>
                     <p className="text-muted text-sm mt-1">Have a problem with a customer or a job?</p>
                     <button disabled title="Unavailable in preview" className="btn-text fw-bold mt-2" style={{color: 'var(--primary)'}}>Submit Ticket →</button>
                   </div>
                 </div>
               </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );

  const renderServicesTab = () => (
    <div className="tab-page fade-in">
      <div className="section-header mb-6">
        <h1 className="welcome-title">My Service Listings</h1>
        <button disabled title="Unavailable in preview" className="btn-primary"><Briefcase size={18} className="mr-2" style={{display: 'inline-block', verticalAlign: 'text-bottom'}} /> Add New Service</button>
      </div>

      <div className="glass-panel p-6">
        <h3 className="fw-bold mb-4">Service Categories You Offer</h3>
        <p className="text-muted mb-4">Select the broad categories of work you are equipped to handle.</p>
        
        <div style={{display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '3rem'}}>
          <div className="badge-pill" style={{background: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)', fontSize: '1rem', padding: '0.75rem 1.25rem', border: '1px solid var(--primary)', cursor: 'pointer'}}>💧 Plumbing</div>
          <div className="badge-pill" style={{background: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)', fontSize: '1rem', padding: '0.75rem 1.25rem', border: '1px solid var(--primary)', cursor: 'pointer'}}>⚡ Electrician</div>
          <div className="badge-pill" style={{background: '#f8fafc', color: '#64748b', fontSize: '1rem', padding: '0.75rem 1.25rem', border: '1px solid #e2e8f0', cursor: 'pointer'}}>✂️ Beauty & Salon</div>
          <div className="badge-pill" style={{background: '#f8fafc', color: '#64748b', fontSize: '1rem', padding: '0.75rem 1.25rem', border: '1px solid #e2e8f0', cursor: 'pointer'}}>🧹 Cleaning</div>
          <div className="badge-pill" style={{background: '#f8fafc', color: '#64748b', fontSize: '1rem', padding: '0.75rem 1.25rem', border: '1px solid #e2e8f0', cursor: 'pointer'}}>🛠️ Carpentry</div>
        </div>

        <h3 className="fw-bold mb-4">Your Specific Work Listings</h3>
        <table className="transaction-table">
          <thead>
            <tr>
              <th>Service Name</th>
              <th>Category</th>
              <th>Base Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {myServices.map(svc => (
              <tr key={svc.id}>
                <td className="fw-bold">{svc.name}</td>
                <td><span className="service-tag">{svc.category}</span></td>
                <td className="text-green-600 fw-bold">{svc.price}</td>
                <td>
                  <span className={`badge-pill`} style={{background: svc.active ? '#f0fdf4' : '#f1f5f9', color: svc.active ? '#16a34a' : '#64748b'}}>
                    {svc.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <button disabled title="Unavailable in preview" className="btn-text text-primary fw-bold" style={{marginRight: '1.5rem'}}>Edit</button>
                  <button disabled title="Unavailable in preview" className="btn-text fw-bold" style={{color: '#ef4444'}}>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="pro-web-wrapper">
      {/* Web Sidebar */}
      <aside className="pro-web-sidebar"><p style={{padding:"1rem",background:"#e0f2fe",color:"#075985"}}>Preview only. Sample data and local actions. Disabled controls are unavailable.</p>
        <div className="pro-web-logo">
          <div className="logo-mark" style={{width: '32px', height: '32px', position: 'relative'}}><div className="logo-mark-inner"></div></div>
          <span>Dozyo Pro</span>
        </div>
        <nav className="pro-web-nav">
          <button className={`nav-item btn-text ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            <LayoutDashboard size={20} /> Dashboard
          </button>
          <button className={`nav-item btn-text ${activeTab === 'requests' ? 'active' : ''}`} onClick={() => setActiveTab('requests')}>
            <ClipboardList size={20} /> Requests 
            {requests.length > 0 && <span className="badge">{requests.length}</span>}
          </button>
          <button className={`nav-item btn-text ${activeTab === 'schedule' ? 'active' : ''}`} onClick={() => setActiveTab('schedule')}>
            <CalendarIcon size={20} /> Schedule
          </button>
          <button className={`nav-item btn-text ${activeTab === 'services' ? 'active' : ''}`} onClick={() => setActiveTab('services')}>
            <Briefcase size={20} /> My Services
          </button>
          <button className={`nav-item btn-text ${activeTab === 'earnings' ? 'active' : ''}`} onClick={() => setActiveTab('earnings')}>
            <Wallet size={20} /> Earnings
          </button>
          <button className={`nav-item btn-text ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
            <Settings size={20} /> Settings
          </button>
        </nav>
        <div className="pro-web-sidebar-footer">
          <button 
            className={`pro-status-toggle-btn ${isOnline ? 'online' : 'offline'}`}
            onClick={() => setIsOnline(!isOnline)}
            style={{ marginBottom: '1rem' }}
          >
             <Power size={18} />
             {isOnline ? 'Go Offline' : 'Go Online'}
          </button>
          <button 
            className="pro-status-toggle-btn" 
            style={{ color: '#ef4444', backgroundColor: '#fef2f2', borderColor: '#fee2e2' }}
            onClick={handleLogout}
          >
            <LogOut size={18} /> Log Out
          </button>
        </div>
      </aside>

      {/* Web Main Content */}
      <main className="pro-web-main">
        {/* Top Header */}
        <header className="pro-web-header">
          <div className="search-bar">
            <Search size={18} className="text-muted" />
            <input disabled title="Unavailable in preview" type="text" placeholder="Search requests, customers..." />
          </div>
          <div className="header-actions">
            <div className={`global-status-badge ${isOnline ? 'online' : 'offline'}`}>
               <span className="status-dot"></span> {isOnline ? 'Accepting Jobs' : 'Offline Mode'}
            </div>
            <button disabled title="Unavailable in preview" className="icon-btn"><Bell size={20} /><span className="badge-dot"></span></button>
            <div className="user-profile">
              <img src="https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=100" alt="Rajesh" />
              <div className="user-info">
                <span className="name">Rajesh Kumar</span>
                <span className="role">Plumbing Expert</span>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="pro-web-content">
          {activeTab === 'dashboard' && renderDashboardTab()}
          {activeTab === 'requests' && renderRequestsTab()}
          {activeTab === 'schedule' && renderScheduleTab()}
          {activeTab === 'services' && renderServicesTab()}
          {activeTab === 'earnings' && renderEarningsTab()}
          {activeTab === 'settings' && renderSettingsTab()}
        </div>
      </main>
    </div>
  );
};

export default ProfessionalDashboard;
