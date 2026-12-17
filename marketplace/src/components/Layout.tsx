import { cities } from '../data/cities';
import { Outlet, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Header from './Header';
import Footer from './Footer';
import {
  api,
  Shop,
  catalog,
  validItems,
  previewById,
  type Service,
  type Item,
} from '../shop';
import { trendingServices } from '../data/mockData';
function useBasket(key: string, storage: 'sessionStorage' | 'localStorage') {
  const [items, set] = useState(() => {
    try {
      return validItems(JSON.parse(window[storage].getItem(key) || '[]'));
    } catch {
      return [];
    }
  });
  function update(next: Item[]) {
    set(next);
    try {
      window[storage].setItem(key, JSON.stringify(next));
    } catch {
      /* In-memory cart still works. */
    }
  }
  return [items, update] as const;
}
export default function Layout() {
  const [cart, setCart] = useBasket('dozyo.cart', 'localStorage');
  const [direct, setDirect] = useBasket('dozyo.direct', 'sessionStorage');
  const [city, setCity] = useState(() => {
    try {
      const saved = localStorage.getItem('dozyo.city');
      return saved && cities.includes(saved) ? saved : cities[0];
    } catch {
      return 'New Delhi';
    }
  });
  const [live, setLive] = useState<Service[] | null>(null);
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    try {
      localStorage.setItem('dozyo.city', city);
    } catch {
      /* Keep current selection. */
    }
  }, [city]);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    fetch(api + '/services', {
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]),
    })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(catalog)
      .catch(() => [])
      .then((rows) => {
        if (active) setLive(rows);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, []);
  const routeId = pathname.match(/^\/services\/([^/]+)\/?$/)?.[1];
  const detail = previewById.get(
    routeId === 'plumbing' ? 's-pl-1' : routeId || '',
  );
  const order =
    pathname === '/cart'
      ? cart
      : pathname === '/checkout'
        ? new URLSearchParams(search).get('direct') === '1'
          ? direct
          : cart
        : [];
  const base = live === null ? [] : live.length ? live : trendingServices;
  const services = [...base];
  // Preserve explicit preview links and saved lines without adding examples to live search results.
  for (const id of [...order.map((item) => item.id), detail?.id]) {
    const preview = id && previewById.get(id);
    if (preview && !services.some((s) => s.id === id)) services.push(preview);
  }
  const previewOnly = detail || order.some((item) => previewById.has(item.id));

  return (
    <Shop.Provider
      value={{
        services,
        loading: !live,
        city,
        setCity,
        cart,
        setCart,
        direct,
        setDirect,
      }}
    >
      <title>
        {(services.find((s) => pathname === '/services/' + s.id)?.title ||
          pathname.split('/')[1] ||
          'Home services') + ' | Dozyo'}
      </title>
      {(['/', '/services'].includes(pathname) ||
        services.some((s) => pathname === '/services/' + s.id)) && (
        <link rel="canonical" href={'https://dozyoin.vercel.app' + pathname} />
      )}
      <Header />
      <main
        style={{ flex: 1 }}
        onError={(e) => {
          const img = e.target;
          if (
            img instanceof HTMLImageElement &&
            !img.src.endsWith('/favicon.svg')
          )
            img.src = '/favicon.svg';
        }}
      >
        {!live ? (
          <p role="status" className="container">
            Loading services…
          </p>
        ) : !live.length ? (
          <p className="container" role="status">
            Live catalog unavailable. Showing examples only.{' '}
            <button onClick={() => location.reload()}>Retry</button>
          </p>
        ) : previewOnly ? (
          <p role="status" className="container">
            Preview service. Only live catalog services can be submitted.
          </p>
        ) : null}
        <Outlet key={pathname + (pathname === '/checkout' ? search : '')} />
      </main>
      <Footer />
    </Shop.Provider>
  );
}
