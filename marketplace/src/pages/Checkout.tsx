import { optionsFor } from '../data/addons';
import { useState, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useShop, future, api, quote, money, catalog } from '../shop';
import Summary from '../components/Summary';
export default function Checkout() {
  const { pathname, search } = useLocation(),
    basket = pathname === '/cart';
  const { loading, services, cart, setCart, direct, setDirect, city } =
    useShop();
  const single = !basket && new URLSearchParams(search).get('direct') === '1';
  const items = single ? direct : cart,
    price = quote(items, services),
    first = items[0];
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    lock = useRef(false);
  const [receipt, confirm] = useState('');
  if (loading) return null;
  if (receipt)
    return (
      <section className="container section-padding">
        <h1>Booking request received</h1>
        <p>{receipt}</p>
        <Link to="/dashboard">My bookings</Link>
      </section>
    );
  const valid =
    price && items.length && items.every((x) => future(x.date, x.slot));
  const supported =
    valid &&
    items.length === 1 &&
    first.qty === 1 &&
    first.id.length === 24 &&
    !first.extras.length;
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lock.current || !supported || !price) return;
    const data = new FormData(e.currentTarget);
    const field = (name: string) => String(data.get(name) || '').trim();
    if (
      !/^[\p{L}\p{M} .'-]{2,80}$/u.test(field('name')) ||
      !hasTwoLetters(field('name'))
    )
      return setError('Enter your full name.');
    if (!/^[6-9]\d{9}$/.test(field('phone')))
      return setError('Enter a valid ten-digit Indian mobile number.');
    if (field('address').length < 10 || !/[\p{L}]/u.test(field('address')))
      return setError('Enter your house number, street and area.');
    if (!/^[1-9]\d{5}$/.test(field('pin')))
      return setError('Enter a valid six-digit PIN code.');
    lock.current = true;
    setBusy(true);
    setError('');
    let sent = false;
    try {
      const check = await fetch(api + '/services', {
        signal: AbortSignal.timeout(10000),
      });
      if (!check.ok) throw Error();
      const latest = quote(items, catalog(await check.json()));
      if (latest?.total !== price.total)
        return setError(
          'Service or price changed. Refresh to review your order.',
        );
      if (!future(first.date, first.slot))
        return setError('Appointment expired. Choose another time.');
      sent = true;
      const response = await fetch(api + '/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + sessionStorage.getItem('authToken'),
        },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          service: first.id,
          date: first.date + 'T' + first.slot + ':00+05:30',
          timeSlot: first.slot,
          city,
          address: [
            field('name'),
            field('phone'),
            field('address'),
            field('pin'),
          ].join(', '),
          totalAmount: price.total,
        }),
      });
      if (response.status === 401) {
        sessionStorage.removeItem('authToken');
        sessionStorage.removeItem('authRole');
        setError('Session expired. Sign in again.');
        return;
      }
      if (!response.ok) {
        setError('Request failed. Check your bookings before trying again.');
        return;
      }
      const result = await response.json();
      if (
        typeof result._id !== 'string' ||
        !result._id ||
        result.service !== first.id ||
        !Number.isFinite(result.totalAmount)
      )
        throw Error();
      confirm(
        result._id +
          ' · ' +
          money(result.totalAmount) +
          ' · ' +
          first.date +
          ' ' +
          first.slot +
          ' IST',
      );
      if (single) setDirect([]);
      else setCart([]);
    } catch {
      setError(
        sent
          ? 'Unable to verify the result. Check My bookings before retrying.'
          : 'Could not check the latest price. Please retry.',
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <section
      className="container section-padding stack"
      style={{ maxWidth: 760 }}
    >
      <h1>{basket ? 'Cart' : 'Checkout'}</h1>
      {!items.length && <p>Your cart is empty.</p>}
      {items.map((x, i) => {
        const service = services.find((s) => s.id === x.id);
        function update(qty: number) {
          setCart(
            qty
              ? items.map((y) => (x === y ? { ...x, qty } : y))
              : items.filter((y) => x !== y),
          );
        }
        return (
          <article className="card stack" key={i}>
            <Link state={single ? null : { line: i }} to={'/services/' + x.id}>
              {service?.title || 'Unavailable'}{' '}
              {service && money(service.price)}
            </Link>
            <p>
              {x.date} · {x.slot} IST · Qty {x.qty}{' '}
              {optionsFor(x.id)
                .filter((o) => x.extras.includes(o.name))
                .map((o) => (
                  <span key={o.name}>
                    {' '}
                    + {o.name} ({money(o.price)} each)
                  </span>
                ))}
            </p>
            {!future(x.date, x.slot) && (
              <p role="alert">
                Expired appointment. Select the service to choose a new time.
              </p>
            )}
            {basket && (
              <div className="d-flex gap-2">
                <button
                  disabled={x.qty === 1}
                  onClick={() => update(x.qty - 1)}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <button
                  disabled={x.qty === 99}
                  onClick={() => update(x.qty + 1)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
                <button onClick={() => update(0)}>Remove</button>
              </div>
            )}
          </article>
        );
      })}
      <Link to="/services">Browse services</Link>
      {!!items.length && <Summary items={items} />}
      {basket && valid ? (
        <Link className="btn btn-primary" to="/checkout">
          Checkout
        </Link>
      ) : null}
      {!basket && !!items.length && (
        <>
          {!single && <Link to="/cart">Edit cart</Link>}
          {!supported ? (
            <p role="alert">
              Only one live service with a future appointment can be submitted
              per booking. Examples are for preview only.
            </p>
          ) : !sessionStorage.getItem('authToken') ? (
            <Link
              className="btn btn-primary"
              to={'/auth?next=' + encodeURIComponent(pathname + search)}
            >
              Sign in to continue
            </Link>
          ) : (
            <form className="stack" onSubmit={submit}>
              <h2>Service address · {city}</h2>
              <fieldset disabled={busy} className="stack">
                <label>
                  Full name
                  <input
                    className="input"
                    name="name"
                    autoComplete="name"
                    required
                  />
                </label>
                <label>
                  Mobile number
                  <input
                    className="input"
                    name="phone"
                    type="tel"
                    maxLength={10}
                    required
                  />
                </label>
                <label>
                  House, street and area
                  <textarea
                    className="input"
                    name="address"
                    required
                    maxLength={300}
                  />
                </label>
                <label>
                  PIN code
                  <input
                    className="input"
                    name="pin"
                    inputMode="numeric"
                    maxLength={6}
                    required
                  />
                </label>
                <label>
                  <input type="radio" required name="payment" /> Cash on service
                </label>
                <button className="btn btn-primary">
                  {busy ? 'Submitting…' : 'Request booking'}
                </button>
              </fieldset>
            </form>
          )}
          <p role="alert">{error}</p>
          {error && <Link to="/dashboard">Check my bookings</Link>}
        </>
      )}
    </section>
  );
}
function hasTwoLetters(value: string) {
  return (value.match(/\p{L}/gu)?.length || 0) >= 2;
}
