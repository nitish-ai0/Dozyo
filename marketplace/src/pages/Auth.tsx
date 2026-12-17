import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import '../components/Header.css'; // For logo styles
import './Auth.css';

import { api } from '../shop';
const Auth = () => {
  const [phone, setPhone] = useState('');
  const [delivery, setDelivery] = useState<'terminal' | 'sms' | null>(null);
  const [role, setRole] = useState<'customer' | 'professional'>(
    new URLSearchParams(location.search).get('role') === 'professional'
      ? 'professional'
      : 'customer',
  );
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    await request(fields.get('otp')?.toString());
  }

  async function request(otp?: string) {
    setBusy(true);
    setError('');
    try {
      const base = api;
      const response = await fetch(
        base + (otp ? '/auth/verify-otp' : '/auth/send-otp'),
        {
          method: 'POST',
          signal: AbortSignal.timeout(15000),
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone, otp, role }),
        },
      );
      const data = await response.json();
      if (response.ok && !otp) {
        setDelivery(data.local ? 'terminal' : 'sms');
        return;
      }
      if (
        !response.ok ||
        typeof data.token !== 'string' ||
        !data.token ||
        !['customer', 'professional', 'admin'].includes(data.role)
      ) {
        setError(
          response.status === 429
            ? 'Too many attempts. Wait and try again.'
            : typeof data.message === 'string'
              ? data.message
              : 'Sign-in failed. Please try again.',
        );
        return;
      }
      sessionStorage.setItem('authToken', data.token);
      sessionStorage.setItem('authRole', data.role);
      const next = new URLSearchParams(location.search).get('next');
      if (
        next === '/profile' ||
        next === '/dashboard' ||
        next === '/checkout' ||
        next === '/checkout?direct=1'
      ) {
        navigate(next, { replace: true });
        return;
      }
      navigate(
        data.role === 'admin'
          ? '/admin-dashboard'
          : data.role === 'professional'
            ? '/pro-dashboard'
            : '/dashboard',
      );
    } catch {
      setError('Unable to reach the server. Please try again later.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-layout">
      <title>Sign in | Dozyo</title>
      <div className="auth-form-side">
        <div className="auth-form-wrapper">
          <Link to="/" className="auth-logo logo-container">
            <div className="logo-mark">
              <div className="logo-mark-inner"></div>
            </div>
            <span className="logo-text">Dozyo</span>
          </Link>

          <div className="auth-step animate-fade-in">
            <div className="auth-header">
              <h2>{delivery ? 'Enter your OTP' : 'Sign in or join'}</h2>
              <p>
                {delivery === 'terminal'
                  ? 'Check the backend terminal for your development code.'
                  : delivery
                    ? 'Check your SMS for the code.'
                    : 'Choose your account type if you are new.'}
              </p>
            </div>
            {!delivery && (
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
            )}
            <form onSubmit={submit} className="auth-form">
              <label className="input-group">
                Phone number
                <span className="phone-input-wrapper">
                  <span className="country-code">+91</span>
                  <input
                    type="tel"
                    name="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    readOnly={busy || !!delivery}
                    autoComplete="username"
                    placeholder="10-digit number"
                    pattern="[6-9][0-9]{9}"
                    maxLength={10}
                    required
                  />
                </span>
              </label>
              {delivery && (
                <label className="input-group">
                  Six-digit code (valid for 5 minutes)
                  <span className="phone-input-wrapper">
                    <input
                      name="otp"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      autoFocus
                      required
                    />
                  </span>
                </label>
              )}
              {error && <p role="alert">{error}</p>}
              <button className="auth-submit-btn" disabled={busy}>
                {busy
                  ? 'Please wait...'
                  : delivery
                    ? 'Verify and sign in'
                    : 'Send OTP'}
              </button>
              {delivery && (
                <>
                  <button
                    className="auth-switch"
                    type="button"
                    disabled={busy}
                    onClick={() => request()}
                  >
                    Resend OTP
                  </button>
                  <button
                    className="auth-switch"
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setDelivery(null);
                      setError('');
                    }}
                  >
                    Change number
                  </button>
                </>
              )}
            </form>
          </div>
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
            <h2>
              Premium services,
              <br />
              delivered to your doorstep.
            </h2>
            <p>
              Join thousands of users who trust Dozyo for their daily home
              service needs.
            </p>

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
