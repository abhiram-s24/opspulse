const cron = require('node-cron');
const Service = require('../models/Service');
const CheckResult = require('../models/CheckResult');
const { checkUrl } = require('../services/healthCheck.service');
const { applyCheckResult } = require('../services/incident.service');

let isRunning = false; // overlap guard
let task = null; // prevents registering the job twice

async function runDueChecks() {
  if (isRunning) return;
  isRunning = true;
  try {
    const now = Date.now();
    const services = await Service.find({ isActive: true });
    const due = services.filter(
      (s) => !s.lastCheckedAt || now - s.lastCheckedAt.getTime() >= s.intervalMin * 60 * 1000
    );
    await Promise.allSettled(
      due.map(async (service) => {
        const result = await checkUrl(service);
        await CheckResult.create({ service: service._id, ...result });
        await applyCheckResult(service, result.status);
      })
    );
  } catch (err) {
    console.error('Health check run failed:', err.message);
  } finally {
    isRunning = false;
  }
}

function startHealthCheckJob() {
  if (task) return task;
  task = cron.schedule('* * * * *', runDueChecks); // every minute
  console.log('Health check job scheduled (every minute)');
  return task;
}

module.exports = { startHealthCheckJob, runDueChecks };