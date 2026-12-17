const express = require('express');
const cors = require('cors');
const { check, handleError } = require('./lib/http');
const { protect, authorize } = require('./middleware/authMiddleware');
const services = require('./controllers/serviceController');
function createApp(config, ready) {
  const app = express();
  app.locals.config = config;
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    const start = Date.now();
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
      'Referrer-Policy': 'no-referrer',
      'Cache-Control': 'no-store',
    });
    if (config.production)
      res.set('Strict-Transport-Security', 'max-age=31536000');
    if (config.production)
      res.on('finish', () =>
        console.info(
          JSON.stringify({
            method: req.method,
            status: res.statusCode,
            ms: Date.now() - start,
            route: req.route?.path,
          }),
        ),
      );
    next();
  });
  app.use(
    cors({
      origin(origin, done) {
        try {
          check(
            !origin || config.origins.includes(origin),
            'Origin not allowed',
            403,
            'FORBIDDEN',
          );
          done(null, true);
        } catch (err) {
          done(err);
        }
      },
      exposedHeaders: ['X-Total-Count'],
    }),
  );
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api', express.json({ limit: '32kb' }), async (req, res, next) => {
    if (
      ['POST', 'PUT', 'PATCH'].includes(req.method) &&
      !['/auth/logout'].includes(req.path) &&
      !(
        req.method === 'PUT' &&
        /^\/bookings\/[^/]+\/cancel$/.test(req.path) &&
        !req.body
      )
    ) {
      check(
        req.is('application/json'),
        'JSON required',
        415,
        'UNSUPPORTED_MEDIA',
      );
      check(
        req.body && typeof req.body === 'object' && !Array.isArray(req.body),
        'JSON object required',
      );
    }
    req.body ??= {};
    if (!(await ready(req.path === '/ready'))) {
      res.set('Retry-After', '10');
      check(false, 'Database unavailable', 503, 'UNAVAILABLE');
    }
    next();
  });
  app.get('/api/ready', (req, res) => res.json({ status: 'ready' }));
  app.use('/api/auth', require('./routes/authRoutes'));
  app.use('/api/users', require('./routes/userRoutes'));
  app.use('/api/services', require('./routes/serviceRoutes'));
  app.get('/api/categories', services.categories);
  app.get('/api/categories/:categoryId/services', services.getServices);
  app.get(
    '/api/admin/overview',
    protect,
    authorize('admin'),
    require('./controllers/adminController').overview,
  );
  app.use('/api/bookings', require('./routes/bookingRoutes'));
  app.use((req, res) => check(false, 'Route not found', 404, 'NOT_FOUND'));
  app.use(handleError);
  return app;
}
module.exports = createApp;
