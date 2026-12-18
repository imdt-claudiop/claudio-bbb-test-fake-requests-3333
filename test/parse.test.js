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

test('rejects a request with an empty attendee field', () => {
  const { requests, errors } = parseRequestsWithErrors('B | 2026-01-15 14:30 | 30 |');
  assert.deepEqual(requests, []);
  assert.deepEqual(errors, [
    { line: 1, message: 'line 1: missing attendee (request "B" has no attendees)' },
  ]);
});

test('rejects a request with no attendee field at all', () => {
  const { requests, errors } = parseRequestsWithErrors('C | 2026-01-15 14:30 | 30');
  assert.deepEqual(requests, []);
  assert.equal(errors[0].message, 'line 1: missing attendee (request "C" has no attendees)');
});

test('rejects a request whose attendees are only separators', () => {
  const { errors } = parseRequestsWithErrors('D | 2026-01-15 14:30 | 30 | , ,');
  assert.equal(errors.length, 1);
});

test('reports 1-based line numbers and keeps processing the rest', () => {
  const text = [
    'A | 2026-01-15 14:00 | 60 | ana',
    '',
    'junk',
    'B | 2026-01-15 14:30 | 30 |',
    'E | 2026-01-15 15:00 | 15 | bruno',
  ].join('\n');
  const { requests, errors } = parseRequestsWithErrors(text);
  assert.deepEqual(requests.map((r) => r.title), ['A', 'E']);
  assert.deepEqual(errors.map((e) => e.line), [4]);
});

test('blank lines and junk produce no error', () => {
  const { requests, errors } = parseRequestsWithErrors('\n\njunk\nx | not a date | 30');
  assert.deepEqual(requests, []);
  assert.deepEqual(errors, []);
});

test('an invalid date or duration is junk, not a missing-attendee error', () => {
  const { errors } = parseRequestsWithErrors('x | 2026-01-15 14:00 | -5 |');
  assert.deepEqual(errors, []);
});

test('parseRequests drops a request without attendees', () => {
  const rs = parseRequests('A | 2026-01-15 14:00 | 60 | ana\nB | 2026-01-15 14:30 | 30 |\nC | 2026-01-15 14:30 | 30');
  assert.deepEqual(rs.map((r) => r.title), ['A']);
});
