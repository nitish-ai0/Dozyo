const mongoose = require('mongoose');
let pending;
function connectDB(uri) {
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose);
  if (!pending)
    pending = mongoose
      .connect(uri, {
        autoIndex: false,
        autoCreate: false,
        bufferCommands: false,
        maxPoolSize: 10,
        minPoolSize: 0,
        serverSelectionTimeoutMS: 5000,
        waitQueueTimeoutMS: 5000,
        socketTimeoutMS: 15000,
      })
      .finally(() => {
        pending = null;
      });
  return pending;
}
module.exports = connectDB;
