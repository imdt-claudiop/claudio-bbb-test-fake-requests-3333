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
  assert.equal(parseRequest('x | not a date | 30'), null);
  assert.equal(parseRequest('x | 2026-01-15 14:00 | -5'), null);
});

test('parses many and skips junk', () => {
  const rs = parseRequests('a | 2026-01-15 14:00 | 30 | ana\n\njunk\nb | 2026-01-15 15:00 | 15 | bruno');
  assert.equal(rs.length, 2);
});

test('rejects a request without attendees', () => {
  assert.equal(parseRequest('x | 2026-01-15 14:00 | 30'), null);
  assert.equal(parseRequest('x | 2026-01-15 14:00 | 30 | '), null);
  assert.equal(parseRequest('x | 2026-01-15 14:00 | 30 | , ,'), null);
});

test('reports rejected lines with line number and a clear reason', () => {
  const { requests, errors } = parseRequestsWithErrors(
    'a | 2026-01-15 14:00 | 30 | ana\n\nb | 2026-01-15 15:00 | 30 |\njunk',
  );
  assert.equal(requests.length, 1);
  assert.equal(errors.length, 2);
  assert.equal(errors[0].line, 3);
  assert.match(errors[0].message, /no attendees.*participant is required/);
  assert.equal(errors[1].line, 4);
});
