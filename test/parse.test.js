import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRequest, parseRequests, parseRequestsDetailed } from '../src/parse.js';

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

test('rejects requests with an omitted, empty, or comma-only attendee list', () => {
  const line = 'Solo | 2026-01-15 14:00 | 30';
  assert.equal(parseRequest(line), null);
  assert.equal(parseRequest(line + ' | '), null);
  assert.equal(parseRequest(line + ' |  , '), null);
});

test('reports missing attendees by line and retains valid requests', () => {
  const valid = 'Team sync | 2026-01-15 14:00 | 30 | ana, bruno';
  const input = [
    '',
    'Solo | 2026-01-15 14:00 | 30',
    'junk',
    'Bad date | invalid | 30',
    'Empty | 2026-01-15 14:00 | 30 |  , ',
    valid,
  ].join('\r\n');

  assert.deepEqual(parseRequestsDetailed(input), {
    requests: [parseRequest(valid)],
    errors: [
      { line: 2, message: '"Solo": missing attendees: a request needs at least one attendee' },
      { line: 5, message: '"Empty": missing attendees: a request needs at least one attendee' },
    ],
  });
  assert.deepEqual(parseRequests(input), [parseRequest(valid)]);
});
