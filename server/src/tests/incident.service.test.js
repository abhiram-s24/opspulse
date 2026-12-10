const { decideIncidentAction } = require('../services/incident.service');

describe('decideIncidentAction', () => {
  test('does nothing below the failure threshold', () => {
    expect(decideIncidentAction(2, false, 'down')).toBe('none');
  });
  test('opens an incident at 3 consecutive failures', () => {
    expect(decideIncidentAction(3, false, 'down')).toBe('open');
  });
  test('does not open a duplicate when one is already open', () => {
    expect(decideIncidentAction(5, true, 'down')).toBe('none');
  });
  test('closes the open incident when the service recovers', () => {
    expect(decideIncidentAction(0, true, 'up')).toBe('close');
  });
  test('does nothing when up and no incident is open', () => {
    expect(decideIncidentAction(0, false, 'up')).toBe('none');
  });
});