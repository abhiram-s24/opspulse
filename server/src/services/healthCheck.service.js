const axios = require('axios');

// Pings a URL once. Never throws: failures are returned as status "down".
async function checkUrl(service) {
  const started = Date.now();
  try {
    const res = await axios.get(service.url, {
      timeout: 10000,
      maxRedirects: 3,
      validateStatus: () => true, // we judge the status code ourselves
    });
    const responseMs = Date.now() - started;
    const up = res.status === service.expectedStatus;
    return {
      status: up ? 'up' : 'down',
      statusCode: res.status,
      responseMs,
      error: up ? null : `Unexpected status ${res.status}`,
    };
  } catch (err) {
    return { status: 'down', statusCode: null, responseMs: Date.now() - started, error: err.code || err.message };
  }
}

module.exports = { checkUrl };