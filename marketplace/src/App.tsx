import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import Layout from './components/Layout';
const Home = lazy(() => import('./pages/Home'));
const Services = lazy(() => import('./pages/Services'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ProfessionalDashboard = lazy(
  () => import('./pages/ProfessionalDashboard'),
);
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const Profile = lazy(() => import('./pages/Profile'));
const Auth = lazy(() => import('./pages/Auth'));

import { lazy, Suspense, Component } from 'react';
import Missing from './pages/Missing';
function Protected({ children }: { children: React.ReactNode }) {
  return sessionStorage.getItem('authToken') ? (
    children
  ) : (
    <Navigate
      replace
      to={'/auth?next=' + encodeURIComponent(location.pathname)}
    />
  );
}
function RoleDashboard({ role }: { role: 'professional' | 'admin' }) {
  if (
    !sessionStorage.getItem('authToken') ||
    sessionStorage.getItem('authRole') !== role
  ) {
    return <Navigate to="/auth" replace />;
  }
  return role === 'admin' ? <AdminDashboard /> : <ProfessionalDashboard />;
}

class Boundary extends Component<{ children: React.ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <section className="container section-padding stack">
        <h1>Unable to display this page</h1>
        <button onClick={() => location.reload()}>Reload</button>
        <a href="/">Back to home</a>
      </section>
    ) : (
      this.props.children
    );
  }
}
function App() {
  return (
    <Boundary>
      <Router>
        <Suspense fallback={<p role="status">Loading…</p>}>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="services" element={<Services />} />
              <Route path="services/:id" element={<ServiceDetail />} />
              <Route path="*" element={<Missing />} />
              <Route path="cart" element={<Checkout />} />
              <Route path="checkout" element={<Checkout />} />
              <Route
                path="dashboard"
                element={
                  <Protected>
                    <Dashboard />
                  </Protected>
                }
              />
              <Route
                path="pro-dashboard"
                element={<RoleDashboard role="professional" />}
              />
              <Route
                path="admin-dashboard"
                element={<RoleDashboard role="admin" />}
              />
              <Route
                path="profile"
                element={
                  <Protected>
                    <Profile />
                  </Protected>
                }
              />
            </Route>
            <Route path="/auth" element={<Auth />} />
          </Routes>
        </Suspense>
      </Router>
    </Boundary>
  );
}

export default App;
