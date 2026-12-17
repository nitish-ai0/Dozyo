const { randomBytes } = require('node:crypto');
function integer(value, min, max, key) {
  if (!/^\d+$/.test(value) || Number(value) < min || Number(value) > max)
    throw Error('Invalid ' + key);
  return Number(value);
}
function settings(env) {
  const production = env.NODE_ENV === 'production' || !!env.VERCEL;
  const uri = env.MONGO_URI;
  if (!/^mongodb(\+srv)?:\/\//.test(uri || ''))
    throw Error('Missing or invalid MONGO_URI');
  if (production && (!env.JWT_SECRET || Buffer.byteLength(env.JWT_SECRET) < 32))
    throw Error('JWT_SECRET must have at least 32 bytes');
  const origins = (
    env.CORS_ORIGINS ||
    (production
      ? ''
      : 'http://localhost:5173,http://127.0.0.1:5173,http://127.0.0.1:4183')
  )
    .split(',')
    .map((x) => x.trim());
  if (
    !origins.every((value) => {
      try {
        const u = new URL(value);
        return (
          u.origin === value &&
          (u.protocol === 'https:' || (!production && u.protocol === 'http:'))
        );
      } catch {
        return false;
      }
    })
  )
    throw Error('Invalid CORS_ORIGINS');
  if (production || env.OTP_WEBHOOK_URL || env.OTP_WEBHOOK_TOKEN) {
    if (
      !env.OTP_WEBHOOK_TOKEN ||
      !/^https:\/\//.test(env.OTP_WEBHOOK_URL || '') ||
      !URL.canParse(env.OTP_WEBHOOK_URL)
    )
      throw Error('Configure HTTPS OTP_WEBHOOK_URL and OTP_WEBHOOK_TOKEN');
  }
  return {
    production,
    uri,
    origins,
    port: integer(env.PORT || 5000, 1, 65535, 'PORT'),
    secret:
      env.JWT_SECRET && Buffer.byteLength(env.JWT_SECRET) >= 32
        ? env.JWT_SECRET
        : randomBytes(48).toString('hex'),
    fee: integer(
      env.PLATFORM_FEE_PAISE ?? 4900,
      0,
      10000000,
      'PLATFORM_FEE_PAISE',
    ),
    taxBps: env.TAX_BPS ? integer(env.TAX_BPS, 0, 10000, 'TAX_BPS') : null,
    deliver: env.OTP_WEBHOOK_URL
      ? async (phone, otp) => {
          const response = await fetch(env.OTP_WEBHOOK_URL, {
            method: 'POST',
            redirect: 'error',
            signal: AbortSignal.timeout(10000),
            headers: {
              'Content-Type': 'application/json',
              Authorization: 'Bearer ' + env.OTP_WEBHOOK_TOKEN,
            },
            body: JSON.stringify({ phone: '+91' + phone, otp }),
          });
          if (!response.ok) throw Error('Delivery failed');
        }
      : null,
  };
}
module.exports = settings;
