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
  assert.equal(parseRequest('x | not a date | 30'), null);
  assert.equal(parseRequest('x | 2026-01-15 14:00 | -5'), null);
});

test('parses many and skips junk', () => {
  const rs = parseRequests('a | 2026-01-15 14:00 | 30 | ana\n\njunk\nb | 2026-01-15 15:00 | 15 | bruno');
  assert.equal(rs.length, 2);
});

test('rejects requests without attendees', () => {
  const request = 'Team sync | 2026-01-15 14:00 | 30';
  for (const suffix of ['', ' |', ' |  ', ' | , , ']) {
    assert.equal(parseRequest(request + suffix), null);
  }
});

test('reports only missing attendees with original line numbers', () => {
  const valid = 'Team sync | 2026-01-15 14:00 | 30 | ana';
  const text = [
    'junk',
    'Missing | 2026-01-15 14:00 | 30',
    '',
    'Invalid date | not a date | 30',
    'Invalid duration | 2026-01-15 14:00 | -5',
    'Empty | 2026-01-15 14:00 | 30 | , ',
    valid,
  ].join('\n');

  const requests = [parseRequest(valid)];
  const message = 'missing attendees: at least one participant is required';
  assert.deepEqual(parseRequestsDetailed(text), {
    requests,
    errors: [{ line: 2, message }, { line: 6, message }],
  });
  assert.deepEqual(parseRequests(text), requests);
});
