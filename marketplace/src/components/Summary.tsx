import { money, quote, useShop, type Item } from '../shop';
export default function Summary({ items }: { items: Item[] }) {
  const { services } = useShop(),
    price = quote(items, services);
  if (!price)
    return <p role="alert">A service is unavailable. Please choose again.</p>;
  return (
    <section className="stack">
      <h2>Estimated total {money(price.total)}</h2>
      <p>Services and parts {money(price.subtotal)}</p>
      <p>Platform fee {money(price.fee)} · once per order</p>
      {price.tax > 0 && <p>Preview tax (5%) {money(price.tax)}</p>}
      <small>Final taxes and local availability require confirmation.</small>
    </section>
  );
}
