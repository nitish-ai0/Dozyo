import { optionsFor } from '../data/addons';
import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import { useShop, india, future, slots, money } from '../shop';
import Summary from '../components/Summary';
import Missing from './Missing';
import './ServiceDetail.css';
export default function ServiceDetail() {
  const { id: routeId } = useParams(),
    id = routeId === 'plumbing' ? 's-pl-1' : routeId,
    navigate = useNavigate(),
    { search, state } = useLocation();
  const { services, cart, setCart, direct, setDirect, loading } = useShop();
  const s = services.find((x) => x.id === id);
  const [now, tick] = useState(() => india());
  useEffect(() => {
    const timer = setInterval(() => tick(india()), 15000);
    return () => clearInterval(timer);
  }, []);
  const index = state?.line;
  const editing = Number.isInteger(index) && cart[index]?.id === id;
  const saved = editing
    ? cart[index]
    : [...direct, ...cart].find((x) => x.id === id);
  const [date, setDate] = useState(saved?.date || now.slice(0, 10)),
    [slot, setSlot] = useState(saved?.slot || ''),
    [extras, setExtras] = useState<string[]>(saved?.extras || []),
    [message, report] = useState('');
  if (loading) return null;
  if (!s) return <Missing />;
  const item = { id: s.id, date, slot, extras, qty: 1 };
  function book(basket: boolean) {
    if (!future(date, slot)) {
      report('Choose a future time.');
      return;
    }
    if (basket) {
      if (editing) {
        setCart(
          cart.map((x, i) => (i === index ? { ...item, qty: x.qty } : x)),
        );
        navigate('/cart', { replace: true });
        return;
      }
      const match = cart.find(
        (x) =>
          x.id === id &&
          x.date === date &&
          x.slot === slot &&
          x.extras.length === extras.length &&
          extras.every((name) => x.extras.includes(name)),
      );
      if (match?.qty === 99) {
        report('Maximum quantity reached.');
        return;
      }
      setCart(
        match
          ? cart.map((x) => (x === match ? { ...x, qty: x.qty + 1 } : x))
          : [...cart, item],
      );
    } else setDirect([item]);
    navigate(basket ? '/cart' : '/checkout?direct=1');
  }
  return (
    <div className="container section-padding">
      <meta property="og:title" content={s.title} />
      <meta property="og:description" content={s.description} />
      <Link to={'/services' + search}>← Services</Link>
      <div className="detail-grid">
        <div className="stack">
          <img className="detail-hero-img" src={s.image} alt={s.title} />
          <h1>{s.title}</h1>
          <p>{s.description}</p>
          <p>
            {s.reviews
              ? s.rating + ' ★ · ' + s.reviews + ' reviews'
              : 'No reviews yet'}{' '}
            {s.duration}
          </p>
          <details>
            <summary>Are extra parts included?</summary>Only the items listed in
            the service description or selected separately are included in this
            estimate.
          </details>
          <button
            className="btn btn-outline"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  location.origin + location.pathname,
                );
                report('Link copied');
              } catch {
                report(location.href);
              }
            }}
          >
            Copy share link
          </button>
          {services
            .filter((x) => x.category === s.category && x.id !== id)
            .map((x) => (
              <Link key={x.id} to={'/services/' + x.id}>
                Related · {x.title}
              </Link>
            ))}
        </div>
        <aside>
          <form
            className="card booking-card stack"
            onSubmit={(e) => {
              e.preventDefault();
              book(false);
            }}
          >
            <strong>Base service {money(s.price)}</strong>
            {optionsFor(s.id).map((o) => (
              <label key={o.name}>
                <input
                  type="checkbox"
                  checked={extras.includes(o.name)}
                  onChange={(e) =>
                    setExtras(
                      e.target.checked
                        ? [...extras, o.name]
                        : extras.filter((name) => name !== o.name),
                    )
                  }
                />{' '}
                {o.name} +{money(o.price)}
              </label>
            ))}
            <label>
              Date (IST)
              <input
                className="input"
                type="date"
                min={now.slice(0, 10)}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setSlot('');
                }}
                required
              />
            </label>
            <label>
              Time (IST)
              <select
                className="input"
                required
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
              >
                <option value="">Choose time</option>
                {slots.map((t) => (
                  <option key={t} disabled={!future(date, t, now)}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <Summary items={[item]} />
            <button
              className="btn btn-primary"
              disabled={!future(date, slot, now)}
            >
              Book now
            </button>
            <button
              type="button"
              className="btn btn-outline"
              disabled={!future(date, slot, now)}
              onClick={() => book(true)}
            >
              {editing ? 'Update cart' : 'Add to cart'}
            </button>
            <div role="status">{message}</div>
          </form>
        </aside>
      </div>
    </div>
  );
}
