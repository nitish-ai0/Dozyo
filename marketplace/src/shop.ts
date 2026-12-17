import { optionsFor } from './data/addons.ts';
import { createContext, useContext } from 'react';
import { categories, trendingServices } from './data/mockData.ts';
export const api =
  import.meta.env?.VITE_API_URL ||
  (import.meta.env?.DEV ? 'http://localhost:5000/api' : '/api');
export type Service = Omit<(typeof trendingServices)[number], 'duration'> & {
  duration?: string;
};
// Older local builds linked to this package. Keep the link without adding a duplicate listing.
const legacySalon: Service = {
  id: 's3',
  title: 'Salon Prime',
  price: 799,
  category: '1',
  description: 'At-home beauty and grooming for women.',
  rating: 4.9,
  reviews: 15200,
  image: categories[0].image,
};
export const previewById = new Map<string, Service>(
  [...trendingServices, legacySalon].map((s) => [s.id, s]),
);
export type Item = {
  id: string;
  date: string;
  slot: string;
  qty: number;
  extras: string[];
};
export const slots = ['09:00', '11:00', '14:00'];
export function india(now = new Date()) {
  return new Date(now.getTime() + 330 * 60000).toISOString().slice(0, 16);
}
export function future(date: string, slot: string, now = india()) {
  const d = new Date(date + 'T00:00Z');
  return (
    slots.includes(slot) &&
    Number.isFinite(+d) &&
    d.toISOString().slice(0, 10) === date &&
    date + 'T' + slot > now
  );
}
function validExtras(id: string, extras: unknown): extras is string[] {
  const options = optionsFor(id);
  return (
    Array.isArray(extras) &&
    extras.length <= options.length &&
    new Set(extras).size === extras.length &&
    extras.every((name) => options.some((o) => o.name === name))
  );
}
export function validItems(data: unknown): Item[] {
  if (!Array.isArray(data)) return [];
  const items: Item[] = [];
  for (const row of data) {
    if (!row || typeof row.id !== 'string') continue;
    const id = row.id === 'plumbing' ? 's-pl-1' : row.id;
    if (!/^[a-f0-9]{24}$/i.test(id) && !previewById.has(id)) continue;
    // Migrate carts saved before add-ons were available outside tap repair.
    const extras =
      row.extras ??
      (row.part === true && id === 's-pl-1'
        ? ['Brass Ceramic Tap Spindle']
        : row.part === false
          ? []
          : null);
    if (
      !validExtras(id, extras) ||
      !Number.isInteger(row.qty) ||
      row.qty < 1 ||
      row.qty > 99 ||
      typeof row.date !== 'string' ||
      !future(row.date, row.slot, '')
    )
      continue;
    items.push({ id, date: row.date, slot: row.slot, qty: row.qty, extras });
  }
  return items;
}
export const money = (value: number) =>
  value.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  });
export function quote(items: Item[], services: Service[]) {
  let subtotal = 0,
    previewPaise = 0;
  for (const item of items) {
    const service = services.find((s) => s.id === item.id);
    if (
      !Number.isInteger(item.qty) ||
      item.qty < 1 ||
      item.qty > 99 ||
      !validExtras(item.id, item.extras) ||
      !service ||
      !Number.isFinite(service.price) ||
      service.price <= 0
    )
      return null;
    const extras = optionsFor(item.id)
      .filter((o) => item.extras.includes(o.name))
      .reduce((sum, o) => sum + o.price * 100, 0);
    const line = (Math.round(service.price * 100) + extras) * item.qty;
    subtotal += line;
    if (previewById.has(item.id)) previewPaise += line;
  }
  // The published preview shows 5% of services and options rounded to rupees.
  // Live API rows have no tax configuration. Do not infer a rate for them.
  const tax = Math.round(previewPaise / 2000);
  const fee = items.length ? 49 : 0;
  return Number.isSafeInteger(subtotal + (tax + fee) * 100)
    ? {
        subtotal: subtotal / 100,
        tax,
        fee,
        total: (subtotal + (tax + fee) * 100) / 100,
      }
    : null;
}
const descriptions: Record<string, string> = {
  '1': 'At-home salon care for women.',
  '4': 'Haircuts and grooming for men.',
  '6': 'Appliance inspection and repair.',
  '7': 'Home cleaning and sanitization.',
  '8': 'Electrical fault checks and fitting repairs.',
  '9': 'Leak checks and plumbing repairs.',
  carpentry: 'Furniture repairs and fittings.',
  painting: 'Surface preparation and painting.',
  'water-purifier': 'Purifier servicing and filter checks.',
  'pest-control': 'Inspection and pest treatment.',
};
export const slug = (name: string) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-');
const aliases: Record<string, string> = {
  'cleaning-pest-control': '7',
  'cleaning-sanitization': '7',
  'salon-women': '1',
  'salon-men': '4',
  appliances: '6',
  'electricians-wiring': '8',
  'plumbers-sanitation': '9',
  'water-purifier-ro-service': 'water-purifier',
  'painting-waterproofing': 'painting',
  'pest-control-disinfection': 'pest-control',
  'carpentry-furniture-assembly': 'carpentry',
  plumbing: '9',
  plumber: '9',
  electrician: '8',
  electrical: '8',
  cleaning: '7',
  'house-cleaning': '7',
  'ac-repair': '6',
  'women-salon': '1',
  'men-salon': '4',
};
export const categoryId = (name: string) =>
  categories.find((c) => c.id === name || slug(c.name) === slug(name))?.id ||
  (Object.hasOwn(aliases, slug(name)) && aliases[slug(name)]) ||
  slug(name);
export function catalog(data: unknown): Service[] {
  if (!Array.isArray(data)) throw Error();
  const result = new Map<string, Service>();
  for (const row of data) {
    if (
      !row ||
      typeof row._id !== 'string' ||
      !/^[a-f0-9]{24}$/i.test(row._id) ||
      typeof row.title !== 'string' ||
      !row.title.trim() ||
      typeof row.category !== 'string' ||
      !Number.isFinite(row.price) ||
      row.price < 0.01 ||
      !Number.isSafeInteger(Math.round(row.price * 100))
    )
      continue;
    const category = categoryId(row.category);
    result.set(row._id, {
      id: row._id,
      title: row.title,
      category,
      price: row.price,
      description:
        (typeof row.description === 'string' && row.description.trim()) ||
        (Object.hasOwn(descriptions, category) && descriptions[category]) ||
        row.title,
      image:
        typeof row.image === 'string' && row.image.startsWith('https://')
          ? row.image
          : categories.find((c) => c.id === category)?.image || '/favicon.svg',
      duration: typeof row.duration === 'string' ? row.duration : '',
      rating:
        Number.isFinite(row.rating) && row.rating >= 0 && row.rating <= 5
          ? row.rating
          : 0,
      reviews:
        Number.isSafeInteger(row.reviews) && row.reviews > 0 ? row.reviews : 0,
    });
  }
  return [...result.values()];
}
export function filter(services: Service[], params: URLSearchParams) {
  const terms = (params.get('q') || '').trim().toLowerCase().split(/\s+/);
  const category = categoryId(params.get('category') || '');
  const sort = params.get('sort');
  const limit = Number(params.get('max') || Infinity);
  const rating = Number(params.get('rating'));
  const maximum = Number.isFinite(limit) && limit >= 0 ? limit : Infinity;
  const minimum =
    Number.isFinite(rating) && rating >= 0 && rating <= 5 ? rating : 0;
  return services
    .filter((s) => {
      const words = [
        s.title,
        s.description,
        ...Object.keys(aliases)
          .filter((key) => aliases[key] === s.category)
          .map((key) => key.replaceAll('-', ' ')),
        s.category,
        categories.find((c) => c.id === s.category)?.name,
      ]
        .join(' ')
        .toLowerCase();
      return (
        (!category || category === s.category) &&
        terms.every((t) => words.includes(t)) &&
        s.price <= maximum &&
        s.rating >= minimum
      );
    })
    .sort((a, b) =>
      sort === 'low'
        ? a.price - b.price
        : sort === 'high'
          ? b.price - a.price
          : sort === 'rating'
            ? b.rating - a.rating
            : sort === 'popular'
              ? b.reviews - a.reviews
              : 0,
    );
}
export const Shop = createContext<{
  services: Service[];
  loading: boolean;
  city: string;
  setCity: (city: string) => void;
  cart: Item[];
  setCart: (items: Item[]) => void;
  direct: Item[];
  setDirect: (items: Item[]) => void;
} | null>(null);
export function useShop() {
  return useContext(Shop)!;
}
