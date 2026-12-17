import { optionsFor } from '../src/data/addons.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  catalog,
  filter,
  future,
  india,
  quote,
  validItems,
} from '../src/shop.ts';
import { trendingServices as services } from '../src/data/mockData.ts';
const tap = {
  id: 's-pl-1',
  qty: 1,
  extras: [],
  date: '2099-01-01',
  slot: '09:00',
};
test('tap labour and optional spindle', () => {
  assert.equal(quote([tap], services).total, 184);
  assert.equal(
    quote([{ ...tap, extras: ['Brass Ceramic Tap Spindle'] }], services).total,
    341,
  );
});
test('one fee per order and safe missing service', () => {
  assert.equal(quote([tap, { ...tap, id: 's1' }], services).total, 708);
  assert.equal(quote([], services).total, 0);
  assert.equal(quote([tap], []), null);
});
test('reject malformed cart data', () => {
  assert.deepEqual(
    validItems([
      null,
      {},
      tap,
      { ...tap, qty: -1 },
      { ...tap, qty: 0.5 },
      { ...tap, date: '2026-02-29' },
      { ...tap, slot: '00:00' },
    ]),
    [tap],
  );
  assert.deepEqual(validItems('bad'), []);
});
test('IST rollover and expired slots', () => {
  assert.equal(india(new Date('2026-12-31T18:30Z')), '2027-01-01T00:00');
  assert.equal(future('2027-01-01', '09:00', '2027-01-01T09:00'), false);
  assert.equal(future('2027-01-01', '11:00', '2027-01-01T09:00'), true);
});
test('category aliases, keywords, price, rating and review order', () => {
  for (const category of ['7', 'cleaning-pest-control']) {
    const params = new URLSearchParams({
      category,
      q: 'CLEA',
      max: '550',
      rating: '4.7',
      sort: 'popular',
    });
    assert.deepEqual(
      filter(services, params).map((s) => s.id),
      ['s2', 's4'],
    );
    params.set('max', '400');
    assert.deepEqual(
      filter(services, params).map((s) => s.id),
      ['s2'],
    );
  }
});
test('deduplicate backend rows and reject invalid prices', () => {
  const row = {
    _id: 'a'.repeat(24),
    title: 'Tap',
    price: 10.25,
    category: 'Plumbers',
  };
  const result = catalog([
    row,
    row,
    { ...row, _id: 'b'.repeat(24), price: -1 },
    null,
  ]);
  assert.equal(result.length, 1);
  assert.equal(quote([{ ...tap, id: row._id, qty: 3 }], result).total, 79.75);
});
test('published catalog, service prices, aliases and valid add-ons', () => {
  assert.equal(new Set(services.map((s) => s.id)).size, 44);
  for (const category of [
    'salon-women',
    'salon-men',
    'appliances',
    'cleaning',
    'pest-control',
    'electricians',
    'plumbers',
    'carpentry',
    'painting',
    'water-purifier',
  ]) {
    assert.ok(
      filter(services, new URLSearchParams({ category })).length > 0,
      category,
    );
  }
  for (const s of services) {
    const options = optionsFor(s.id);
    const item = { ...tap, id: s.id, extras: options.map((o) => o.name) };
    assert.deepEqual(validItems([item]), [item]);
    const base = s.price + options.reduce((sum, o) => sum + o.price, 0);
    assert.equal(
      quote([item], services).total,
      base + 49 + Math.round(base * 0.05),
    );
  }
  assert.equal(quote([{ ...tap, id: 's-pt-3' }], services).total, 8448);
});
test('legacy cart migration and invalid add-ons', () => {
  const old = {
    id: 'plumbing',
    part: true,
    qty: 1,
    date: tap.date,
    slot: tap.slot,
  };
  assert.equal(quote(validItems([old]), services).total, 341);
  const name = optionsFor(tap.id)[0].name;
  assert.deepEqual(
    validItems([
      { ...tap, extras: [name, name] },
      { ...tap, extras: ['unknown'] },
    ]),
    [],
  );
  assert.equal(quote([{ ...tap, extras: [name, name] }], services), null);
});
test('malformed filter values cannot hide the entire catalog', () => {
  assert.equal(
    filter(services, new URLSearchParams('max=bad&rating=-1')).length,
    44,
  );
});
