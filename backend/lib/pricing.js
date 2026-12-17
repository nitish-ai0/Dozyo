const { check } = require('./http');
function paise(value) {
  check(
    typeof value === 'number' &&
      value > 0 &&
      value <= 1e8 &&
      /^\d+(\.\d{1,2})?$/.test(String(value)),
    'Invalid price',
  );
  return Math.round(value * 100);
}
function price(service, body, config) {
  const { quantity = 1, extras = [] } = body;
  check(
    Number.isInteger(quantity) && quantity >= 1 && quantity <= 99,
    'Invalid quantity',
  );
  check(
    Array.isArray(extras) &&
      extras.length <= 100 &&
      new Set(extras).size === extras.length,
    'Invalid or duplicate add-ons',
  );
  check(
    body.coupon === undefined &&
      body.couponCode === undefined &&
      body.discount === undefined,
    'Coupons and discounts unavailable',
    422,
  );
  const basePaise = paise(service.price) * quantity;
  const extrasPaise = extras.reduce((sum, name) => {
    const option = service.addons?.find((o) => o.name === name);
    check(
      option &&
        Number.isSafeInteger(option.pricePaise) &&
        option.pricePaise >= 0,
      'Invalid add-on',
    );
    return sum + option.pricePaise * quantity;
  }, 0);
  const subtotal = basePaise + extrasPaise;
  check(Number.isSafeInteger(subtotal) && subtotal <= 1e12, 'Invalid subtotal');
  // Configured tax is on service and options only, rounded once to whole rupees.
  const taxPaise =
    config.taxBps === null
      ? 0
      : Number(
          (BigInt(subtotal) * BigInt(config.taxBps) + 500000n) / 1000000n,
        ) * 100;
  const totalPaise = subtotal + taxPaise + config.fee;
  return { basePaise, extrasPaise, feePaise: config.fee, taxPaise, totalPaise };
}
module.exports = { price, paise };
