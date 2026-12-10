const app = require('./app');
const connectDB = require('./config/db');
const { port } = require('./config/env');
const { startHealthCheckJob } = require('./jobs/healthCheck.job');

async function start() {
  try {
    await connectDB();
    app.listen(port, () => console.log(`Server running on port ${port}`));
    startHealthCheckJob();
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();