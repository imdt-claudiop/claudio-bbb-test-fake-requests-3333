import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRequest, parseRequests } from '../src/parse.js';

test('parses a full line', () => {
  const r = parseRequest('Team sync | 2026-01-15 14:00 | 30 | ana, bruno');
  assert.equal(r.title, 'Team sync');
  assert.equal(r.minutes, 30);
  assert.deepEqual(r.attendees, ['ana', 'bruno']);
  assert.equal(r.start.toISOString(), '2026-01-15T14:00:00.000Z');
});

test('rejects bad lines', () => {
  assert.equal(parseRequest('nope'), null);
  assert.equal(parseRequest('x | not a date | 30 | ana'), null);
  assert.equal(parseRequest('x | 2026-01-15 14:00 | -5 | ana'), null);
});

test('parses many and skips junk', () => {
  const rs = parseRequests('a | 2026-01-15 14:00 | 30 | ana\n\njunk\nb | 2026-01-15 15:00 | 15 | bruno');
  assert.equal(rs.length, 2);
});

test('rejects requests without attendees and reports why', () => {
  assert.deepEqual(['Team sync | 2026-01-15 14:00 | 30'].map(parseRequest), [null]);
  const request = 'Team sync | 2026-01-15 14:00 | 30';
  for (const suffix of ['', ' |   ', ' | , , ']) {
    const errors = [];
    assert.equal(parseRequest(request + suffix, (message) => errors.push(message)), null);
    assert.deepEqual(errors, ['Team sync: at least one attendee is required.']);
  }
});

test('reports requests without attendees and continues parsing other lines', () => {
  const errors = [];
  const requests = parseRequests(
    'Empty meeting | 2026-01-15 14:00 | 30\nValid meeting | 2026-01-15 15:00 | 30 | ana',
    (message) => errors.push(message),
  );
  assert.deepEqual(requests.map(({ title }) => title), ['Valid meeting']);
  assert.deepEqual(errors, ['Empty meeting: at least one attendee is required.']);
});
