const Service = require('../models/Service');
const { check, id, text, page } = require('../lib/http');
const {
  aliases,
  category,
  city,
  pin,
  areaFilter,
  duration,
  active,
} = require('../lib/catalog');
const { paise } = require('../lib/pricing');
function number(value, max) {
  check(
    typeof value === 'string' &&
      /^\d+(\.\d{1,2})?$/.test(value) &&
      Number(value) <= max,
    'Invalid filter',
  );
  return Number(value);
}
function filters(q, categoryId) {
  const where = { ...active };
  const group = categoryId ?? q.category;
  if (group !== undefined) where.category = { $in: aliases(group) };
  if (q.city !== undefined || q.pin !== undefined || q.pinCode !== undefined)
    where.areas = areaFilter(q.city, q.pin ?? q.pinCode);
  const min = number(q.minPrice ?? '0', 1e8),
    max = number(q.maxPrice ?? q.max ?? '100000000', 1e8);
  check(min <= max, 'Invalid price range');
  where.price = { $gte: Math.max(0.01, min), $lte: max };
  if (q.rating !== undefined || q.minRating !== undefined)
    where.rating = { $gte: number(q.minRating ?? q.rating, 5) };
  if (q.available !== undefined) {
    check(['true', 'false'].includes(q.available));
    if (q.available === 'false') where.available = false;
  }
  const terms = q.q ?? q.search;
  if (terms !== undefined)
    where.$and = text(terms, 100)
      .split(/\s+/)
      .map((term) => {
        const pattern = new RegExp(
          term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
          'i',
        );
        return {
          $or: [
            { title: pattern },
            { description: pattern },
            { category: pattern },
            { category: { $in: aliases(term) } },
          ],
        };
      });
  return where;
}
const sorts = {
  low: { price: 1 },
  high: { price: -1 },
  rating: { rating: -1 },
  popular: { reviews: -1 },
  recommended: { createdAt: -1 },
};
const publicFields =
  'title description category price image duration rating reviews addons durationMinutes available';
async function getServices(req, res) {
  const q = req.query,
    where = filters(q, req.params.categoryId);
  const sort = q.sort ?? 'recommended';
  check(typeof sort === 'string' && Object.hasOwn(sorts, sort), 'Invalid sort');
  const { limit, skip } = page(q);
  const read = Service.find(where)
    .maxTimeMS(5000)
    .collation({ locale: 'en', strength: 2 })
    .select(publicFields)
    .sort({ ...sorts[sort], _id: 1 })
    .skip(skip)
    .limit(limit)
    .lean();
  if (limit)
    res.set(
      'X-Total-Count',
      String(
        await Service.countDocuments(where)
          .maxTimeMS(5000)
          .collation({ locale: 'en', strength: 2 }),
      ),
    );
  res.json(await read);
}
async function categories(req, res) {
  const rows = await Service.aggregate([
    { $match: filters(req.query) },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]).collation({ locale: 'en', strength: 2 });
  const result = new Map();
  for (const row of rows) {
    const key = category(row._id);
    const item = result.get(key) || {
      id: key,
      name: aliases(key).find((v) => /[A-Z]/.test(v)) || key,
      count: 0,
    };
    item.count += row.count;
    result.set(key, item);
  }
  res.json([...result.values()].sort((a, b) => a.name.localeCompare(b.name)));
}
async function getServiceById(req, res) {
  const record = await Service.findOne({
    _id: id(req.params.id),
    ...active,
    price: { $gt: 0 },
  })
    .select(publicFields)
    .lean();
  check(record, 'Service not found', 404, 'NOT_FOUND');
  res.json(record);
}
function list(value) {
  check(Array.isArray(value) && value.length <= 100);
  return value;
}
async function createService(req, res) {
  const b = req.body;
  const image = text(b.image ?? '', 2048, 0);
  check(
    !image || (URL.canParse(image) && new URL(image).protocol === 'https:'),
    'Invalid image URL',
  );
  const areas = list(b.areas ?? []).map((a) => ({
    city: city(a?.city),
    pins: list(a.pins ?? []).map(pin),
  }));
  const addons = list(b.addons ?? []).map((o) => ({
    name: text(o?.name),
    pricePaise: paise(o.price),
  }));
  check(
    new Set(addons.map((o) => o.name.toLowerCase())).size === addons.length,
    'Duplicate option',
  );
  const service = await Service.create({
    title: text(b.title, 180),
    description: text(b.description, 3000),
    category: category(b.category),
    price: paise(b.price) / 100,
    image,
    duration: b.duration ?? '1 hr',
    durationMinutes: duration(b.duration ?? '1 hr'),
    areas,
    addons,
  });
  res.status(201).json(service);
}
module.exports = { getServices, getServiceById, createService, categories };
