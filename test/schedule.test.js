import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRequests } from '../src/parse.js';
import { conflicts, freeAttendees } from '../src/schedule.js';

const reqs = parseRequests([
  'Sync | 2026-01-15 14:00 | 60 | ana, bruno',
  'Review | 2026-01-15 14:30 | 30 | bruno, carla',
  'Lunch | 2026-01-15 16:00 | 60 | ana',
].join('\n')).requests;

test('finds overlapping requests with a shared attendee', () => {
  assert.deepEqual(conflicts(reqs), [{ a: 'Sync', b: 'Review', shared: ['bruno'] }]);
});

test('free attendees for a slot', () => {
  const slot = { start: new Date('2026-01-15T14:15:00Z'), minutes: 10, attendees: [] };
  assert.deepEqual(freeAttendees(reqs, slot, ['ana', 'bruno', 'carla', 'dani']), ['carla', 'dani']);
});
