import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRequest, parseRequests, parseRequestsWithErrors } from '../src/parse.js';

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
  for (const suffix of ['', ' | ', ' |  , , ']) {
    assert.equal(parseRequest(request + suffix), null, JSON.stringify(suffix));
  }
});

test('keeps only valid requests when a batch includes a request without attendees', () => {
  const valid = 'Team sync | 2026-01-15 14:00 | 30 | ana';
  const missing = 'Solo | 2026-01-15 14:00 | 30';
  assert.deepEqual(parseRequests(valid + '\n' + missing), [parseRequest(valid)]);
});

test('reports missing attendees with the original line number and title', () => {
  const valid = 'Team sync | 2026-01-15 14:00 | 30 | ana';
  const input = [
    'Solo | 2026-01-15 14:00 | 30',
    '',
    'Bad date | not a date | 30 | ana',
    'Empty | 2026-01-15 14:00 | 30 | ',
    'Bad duration | 2026-01-15 14:00 | -5 | ana',
    'Commas | 2026-01-15 14:00 | 30 | , ,',
    valid,
  ].join('\n');
  assert.deepEqual(parseRequestsWithErrors(input), {
    requests: [parseRequest(valid)],
    errors: [
      { line: 1, message: 'missing attendees (Solo)' },
      { line: 4, message: 'missing attendees (Empty)' },
      { line: 6, message: 'missing attendees (Commas)' },
    ],
  });
});
