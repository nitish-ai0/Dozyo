const mongoose = require('mongoose');
if (process.env.NODE_ENV !== 'test')
  require('dotenv').config({
    path: require('node:path').join(__dirname, '.env'),
    quiet: true,
  });
const config = require('./config/settings')(process.env);
const connect = require('./config/db');
const indexes = require('./migrations/indexes');
const createApp = require('./app');
let initializing,
  stopping = false;
async function ready(probe = false) {
  if (stopping) return false;
  try {
    if (!initializing)
      initializing = (async () => {
        await connect(config.uri);
        if (!config.production) await indexes.up();
        await indexes.verify();
      })();
    await initializing;
    if (mongoose.connection.readyState !== 1) {
      initializing = null;
      return false;
    }
    if (probe) await mongoose.connection.db.admin().ping();
    return true;
  } catch {
    initializing = null;
    return false;
  }
}
const app = createApp(config, ready);
if (require.main === module && !process.env.VERCEL) {
  const server = app.listen(
    config.port,
    config.production ? '0.0.0.0' : '127.0.0.1',
    () => console.info('API listening on port ' + config.port),
  );
  server.requestTimeout = 30000;
  server.headersTimeout = 15000;
  server.on('error', () => {
    console.error('Unable to start HTTP listener');
    process.exitCode = 1;
  });
  ready(true).then((ok) => {
    if (!ok)
      console.warn('Database not ready. Check configuration and migrations.');
  });
  const shutdown = () => {
    if (stopping) return;
    stopping = true;
    const timer = setTimeout(() => server.closeAllConnections(), 10000);
    timer.unref();
    server.close(async () => {
      clearTimeout(timer);
      await mongoose.disconnect();
    });
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}
module.exports = app;
