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

test('rejects requests without attendees', () => {
  const request = 'Solo | 2026-01-15 14:00 | 30';
  for (const suffix of [' |', '', ' |   ', ' | , , ']) {
    assert.equal(parseRequest(request + suffix), null, JSON.stringify(suffix));
  }
});

test('detailed parsing reports missing attendees with their original line numbers', () => {
  const valid = 'Team sync | 2026-01-15 14:00 | 30 | ana, bruno';
  const text = [
    valid,
    ' ',
    'junk',
    'Invalid date | yesterday | 30 |',
    'Solo | 2026-01-15 14:00 | 30 | , ',
    'Another | 2026-01-15 14:00 | 30',
  ].join('\n');
  const requests = [parseRequest(valid)];
  const message = 'no attendees (at least one is required)';
  assert.deepEqual(parseRequests(text), requests);
  assert.deepEqual(parseRequestsDetailed(text), {
    requests,
    errors: [
      { line: 5, title: 'Solo', message },
      { line: 6, title: 'Another', message },
    ],
  });
});
