const mongoose = require('mongoose');
const models = ['User', 'Service', 'Booking', 'Challenge', 'Throttle'].map(
  (name) => require('../models/' + name),
);
async function up() {
  for (const model of models) await model.createIndexes();
}
async function verify() {
  for (const model of models) {
    const current = await model.listIndexes();
    for (const [keys, options] of model.schema.indexes()) {
      const index = current.find(
        (i) => JSON.stringify(i.key) === JSON.stringify(keys),
      );
      if (
        !index ||
        !!index.unique !== !!options.unique ||
        JSON.stringify(index.partialFilterExpression) !==
          JSON.stringify(options.partialFilterExpression) ||
        index.expireAfterSeconds !== options.expireAfterSeconds
      )
        throw Error('Missing or incompatible index on ' + model.modelName);
    }
  }
}
async function down() {
  for (const model of models) {
    const current = await model.listIndexes();
    for (const [, options] of model.schema.indexes()) {
      // The phone uniqueness constraint predates this migration.
      if (options.name && current.some((i) => i.name === options.name))
        await model.collection.dropIndex(options.name);
    }
  }
}
if (require.main === module) {
  require('dotenv').config({ quiet: true });
  const mode = process.argv[2];
  async function run() {
    if (!['up', 'down', 'verify'].includes(mode) || !process.env.MONGO_URI)
      throw Error();
    await require('../config/db')(process.env.MONGO_URI);
    await { up, down, verify }[mode]();
    console.log('Index operation completed');
  }
  run()
    .catch(() => {
      console.error(
        'Index operation failed. Check configuration, database permissions, duplicate values and existing index definitions.',
      );
      process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
}
module.exports = { up, down, verify };
