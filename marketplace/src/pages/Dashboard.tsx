import { Link } from 'react-router-dom';
import { useAccount } from '../account';
import { money } from '../shop';
import { categories } from '../data/mockData';
import './Dashboard.css';
function bookings(data: unknown) {
  if (!Array.isArray(data)) throw Error();
  return data.map((b) => ({
    id: String(b._id),
    title: String(b.service?.title || 'Service unavailable'),
    date: new Date(b.date).toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
    }),
    slot: String(b.timeSlot),
    status: String(b.status),
    total: Number.isFinite(b.totalAmount) ? money(b.totalAmount) : 'Pending',
  }));
}
export default function Dashboard() {
  const { data, failed } = useAccount('/bookings/mybookings', bookings);
  return (
    <div className="container dashboard-container stack">
      <section className="dashboard-header">
        <div>
          <h1 className="dashboard-title">My bookings</h1>
          <Link to="/profile">Manage profile</Link>
        </div>
      </section>
      {failed ? (
        <p role="alert">
          Could not load bookings.{' '}
          <button onClick={() => location.reload()}>Retry</button>
        </p>
      ) : !data ? (
        <p role="status">Loading bookings…</p>
      ) : !data.length ? (
        <p>No bookings yet.</p>
      ) : (
        data.map((b) => (
          <article className="card stack" key={b.id}>
            <h2>{b.title}</h2>
            <p>
              {b.date} · {b.slot} IST · {b.status} · {b.total}
            </p>
            <small>Reference {b.id}</small>
            <Link to={'/services?q=' + encodeURIComponent(b.title)}>
              Book again
            </Link>
          </article>
        ))
      )}
      <h2>Explore categories</h2>
      <div className="dash-categories">
        {categories.map((c) => (
          <Link
            className="dash-cat-card"
            key={c.id}
            to={'/services?category=' + c.id}
          >
            {c.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
