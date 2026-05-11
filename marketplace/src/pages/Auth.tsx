import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import '../components/Header.css'; // For logo styles
import './Auth.css';

// Custom SVG Icons for Social Login
const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" xmlns="http://www.w3.org/2000/svg">
    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.05 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.61 1.54-1.45 3.09-2.53 4.08z" fill="#000"/>
    <path d="M12.03 7.25c-.15-3.47 2.73-6.28 6.16-6.25.22 3.46-2.92 6.45-6.16 6.25z" fill="#000"/>
  </svg>
);

const Auth = () => {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [role, setRole] = useState<'customer' | 'professional'>('customer');
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const navigate = useNavigate();

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length === 10) {
      setStep('otp');
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value && !/^\d+$/.test(value)) return;
    if (value.length <= 1) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
    }
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.join('').length === 6) {
      if (role === 'professional') {
        navigate('/pro-dashboard');
      } else {
        navigate('/dashboard');
      }
    }
  };

  return (
    <div className="auth-layout">
      {/* Left side: Form */}
      <div className="auth-form-side">
        <div className="auth-form-wrapper" style={{ position: 'relative' }}>
          {!isAdminLogin ? (
            <button 
              type="button"
              className="btn-text" 
              style={{ position: 'absolute', top: '0', right: '0', color: 'var(--primary)', fontWeight: 700, width: 'auto' }}
              onClick={() => setIsAdminLogin(true)}
            >
              Admin Login →
            </button>
          ) : (
            <button 
              type="button"
              className="btn-text" 
              style={{ position: 'absolute', top: '0', right: '0', color: '#64748b', fontWeight: 700, width: 'auto' }}
              onClick={() => setIsAdminLogin(false)}
            >
              ← User Login
            </button>
          )}

          <Link to="/" className="auth-logo logo-container">
            <div className="logo-mark">
              <div className="logo-mark-inner"></div>
            </div>
            <span className="logo-text">Dozyo</span>
          </Link>

          {isAdminLogin ? (
            <div className="auth-step animate-fade-in">
              <div className="auth-header">
                <h2>Admin Login</h2>
                <p>Secure access for platform administrators.</p>
              </div>
              <form className="auth-form" onSubmit={(e) => { e.preventDefault(); navigate('/admin-dashboard'); }}>
                <div className="input-group">
                  <label>User ID</label>
                  <input type="text" placeholder="Enter admin user ID" style={{width: '100%', padding: '1rem 1.25rem', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '1.05rem', outline: 'none'}} required />
                </div>
                <div className="input-group">
                  <label>Password</label>
                  <input type="password" placeholder="Enter admin password" style={{width: '100%', padding: '1rem 1.25rem', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '1.05rem', outline: 'none'}} required />
                </div>
                <button type="submit" className="auth-submit-btn" style={{marginTop: '0.5rem'}}>
                  Login to Dashboard
                </button>
              </form>
            </div>
          ) : step === 'phone' ? (
            <div className="auth-step animate-fade-in">
              <div className="auth-header">
                <h2>Welcome Back</h2>
                <p>Login or create an account to get started.</p>
              </div>

              <div className="role-selector" data-active={role}>
                <div className="role-slider"></div>
                <button 
                  type="button" 
                  className={`role-btn ${role === 'customer' ? 'active' : ''}`}
                  onClick={() => setRole('customer')}
                >
                  Customer
                </button>
                <button 
                  type="button" 
                  className={`role-btn ${role === 'professional' ? 'active' : ''}`}
                  onClick={() => setRole('professional')}
                >
                  Professional
                </button>
              </div>

              <form onSubmit={handlePhoneSubmit} className="auth-form">
                <div className="input-group">
                  <label>Phone Number</label>
                  <div className="phone-input-wrapper">
                    <div className="country-code">
                      <img src="https://flagcdn.com/w20/in.png" alt="India flag" />
                      <span>+91</span>
                    </div>
                    <input 
                      type="tel" 
                      placeholder="Enter 10-digit number" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      autoFocus
                    />
                  </div>
                </div>
                
                <button 
                  type="submit" 
                  className="auth-submit-btn" 
                  disabled={phone.length !== 10}
                >
                  Send OTP
                </button>
              </form>

              <div className="auth-divider">
                <span>or continue with</span>
              </div>

              <div className="social-logins">
                <button className="social-btn" title="Continue with Google">
                  <GoogleIcon />
                </button>
                <button className="social-btn" title="Continue with Apple">
                  <AppleIcon />
                </button>
                <button className="social-btn" title="Continue with Email">
                  <Mail size={22} color="#64748b" />
                </button>
              </div>

              <p className="auth-terms">
                By continuing, you agree to our <Link to="#">Terms of Service</Link> and <Link to="#">Privacy Policy</Link>.
              </p>
            </div>
          ) : (
            <div className="auth-step animate-fade-in">
              <button className="back-btn" onClick={() => setStep('phone')}>
                <ArrowLeft size={18} /> Back
              </button>
              
              <div className="auth-header">
                <h2>Verify your number</h2>
                <p>
                  We've sent a 6-digit verification code to<br/>
                  <span className="highlight-phone">+91 {phone}</span>
                </p>
              </div>

              <form onSubmit={handleOtpSubmit} className="auth-form">
                <div className="otp-container">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => {
                        handleOtpChange(index, e.target.value);
                        if (e.target.value && index < 5) {
                          document.getElementById(`otp-${index + 1}`)?.focus();
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Backspace' && !digit && index > 0) {
                          document.getElementById(`otp-${index - 1}`)?.focus();
                        }
                      }}
                      className={`otp-input ${digit ? 'filled' : ''}`}
                    />
                  ))}
                </div>
                
                <button 
                  type="submit" 
                  className="auth-submit-btn" 
                  disabled={otp.join('').length !== 6}
                >
                  Verify & Proceed
                </button>
              </form>

              <p className="resend-text">
                Didn't receive the OTP? <button className="resend-btn">Resend</button>
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Right side: Image/Marketing */}
      <div className="auth-image-side">
        <div className="auth-image-bg"></div>
        <div className="auth-image-overlay">
          <div className="marketing-content">
            <div className="badge-pill glass-pill mb-4">
              <Zap size={16} className="text-accent" /> Fast & Reliable
            </div>
            <h2>Premium services,<br/>delivered to your doorstep.</h2>
            <p>Join thousands of users who trust Dozyo for their daily home service needs.</p>
            
            <div className="trust-badges">
              <div className="trust-badge">
                <ShieldCheck size={28} />
                <span>Verified Pros</span>
              </div>
              <div className="trust-badge">
                <CheckCircle2 size={28} />
                <span>Quality Assured</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
