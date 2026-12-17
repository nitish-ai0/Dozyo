const { check, text } = require('./http');
const groups = [
  ['1', 'salon-women', 'Salon for Women', 'women-salon'],
  ['4', 'salon-men', 'Salon for Men', 'men-salon'],
  ['6', 'appliances', 'AC & Appliance Repair', 'AC Repair'],
  [
    '7',
    'cleaning',
    'House Cleaning',
    'Cleaning & Sanitization',
    'Cleaning & Pest Control',
  ],
  ['8', 'electricians', 'Electricians & Wiring', 'Electrical', 'Electrician'],
  ['9', 'plumbers', 'Plumbers & Sanitation', 'Plumbing', 'Plumber'],
  ['pest-control', 'Pest Control', 'Pest Control & Disinfection'],
  ['carpentry', 'Carpentry & Furniture Assembly'],
  ['painting', 'Painting & Waterproofing'],
  ['water-purifier', 'Water Purifier & RO Service'],
];
const slug = (value) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
function aliases(value) {
  const name = text(value);
  const group = groups.find((g) => g.some((key) => slug(key) === slug(name)));
  return group ? [...new Set([...group, ...group.map(slug)])] : [name];
}
const category = (value) => aliases(value)[0];
function city(value) {
  const name = text(value, 80, 2);
  check(/^[\p{L}\p{M} .'-]+$/u.test(name), 'Invalid city');
  return /^bengaluru$/i.test(name)
    ? 'Bangalore'
    : name.toLowerCase().replace(/(^|[ -])\p{L}/gu, (c) => c.toUpperCase());
}
function pin(value) {
  check(typeof value === 'string' && /^[1-9]\d{5}$/.test(value), 'Invalid PIN');
  return value;
}
function areaFilter(location, code) {
  const area = {};
  if (location !== undefined) area.city = city(location);
  if (code !== undefined) {
    const value = pin(code);
    if (location === undefined) area.pins = value;
    else
      area.$or = [
        { pins: value },
        { pins: { $size: 0 } },
        { pins: { $exists: false } },
      ];
  }
  return { $elemMatch: area };
}
function duration(value) {
  const match = /^(\d+)\s*(min(?:ute)?s?|hr?s?|hours?|days?)$/i.exec(
    text(value, 32),
  );
  check(match, 'Use minutes, hours or days for duration');
  const minutes =
    Number(match[1]) * { d: 1440, h: 60, m: 1 }[match[2][0].toLowerCase()];
  check(minutes >= 1 && minutes <= 10080, 'Invalid duration');
  return minutes;
}
const active = { active: { $ne: false }, available: { $ne: false } };
module.exports = { aliases, category, city, pin, areaFilter, duration, active };
