const Incident = require('../models/Incident');

const FAILURE_THRESHOLD = 3;

// Pure decision function: easy to unit test, no database access
function decideIncidentAction(consecutiveFailures, hasOpenIncident, checkStatus) {
  if (checkStatus === 'up') return hasOpenIncident ? 'close' : 'none';
  if (consecutiveFailures >= FAILURE_THRESHOLD && !hasOpenIncident) return 'open';
  return 'none';
}

// Updates the failure counter and opens/closes incidents as needed
async function applyCheckResult(service, checkStatus) {
  service.consecutiveFailures = checkStatus === 'up' ? 0 : service.consecutiveFailures + 1;
  service.lastCheckedAt = new Date();
  await service.save();

  const open = await Incident.findOne({ service: service._id, resolvedAt: null });
  const action = decideIncidentAction(service.consecutiveFailures, !!open, checkStatus);

  if (action === 'open') {
    await Incident.create({ service: service._id, owner: service.owner });
  } else if (action === 'close') {
    open.resolvedAt = new Date();
    await open.save();
  }
  return action;
}

module.exports = { decideIncidentAction, applyCheckResult, FAILURE_THRESHOLD };