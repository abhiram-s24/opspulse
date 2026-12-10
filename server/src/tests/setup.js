require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');

function testUri() {
  const u = new URL(process.env.MONGO_URI);
  u.pathname = '/opspulse_test';
  return u.toString();
}

exports.connect = async () => {
  await mongoose.connect(testUri());
  if (mongoose.connection.name !== 'opspulse_test') {
    await mongoose.disconnect();
    throw new Error('Refusing to run tests against database: ' + mongoose.connection.name);
  }
};

exports.clear = async () => {
  const { collections } = mongoose.connection;
  for (const key of Object.keys(collections)) await collections[key].deleteMany({});
};

exports.close = async () => {
    if (mongoose.connection.name === 'opspulse_test') {
      const { collections } = mongoose.connection;
      for (const key of Object.keys(collections)) await collections[key].deleteMany({});
    }
    await mongoose.disconnect();
  };