import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRequest, parseRequests, parseRequestDetailed, parseRequestsWithErrors } from '../src/parse.js';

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

test('rejects a request without attendees, with the reason', () => {
  const missing = parseRequestDetailed('Team sync | 2026-01-15 14:00 | 30');
  assert.equal(missing.request, undefined);
  assert.match(missing.error, /^missing attendee: /);
  for (const people of ['', '  ', ' , ,']) {
    const r = parseRequestDetailed(`Team sync | 2026-01-15 14:00 | 30 | ${people}`);
    assert.match(r.error, /^missing attendee: /);
  }
  assert.equal(parseRequest('Team sync | 2026-01-15 14:00 | 30'), null);
});

test('a valid request still passes the detailed parser', () => {
  const r = parseRequestDetailed('a | 2026-01-15 14:00 | 30 | ana');
  assert.deepEqual(r.request.attendees, ['ana']);
  assert.equal(r.error, undefined);
});

test('other invalid lines stay silent, even without attendees', () => {
  assert.deepEqual(parseRequestDetailed('junk'), { request: null });
  assert.deepEqual(parseRequestDetailed('x | not a date | 30'), { request: null });
  assert.deepEqual(parseRequestDetailed('x | 2026-01-15 14:00 | -5'), { request: null });
});

test('junk plus a no-attendee line yields exactly one error with its line number', () => {
  const text = [
    'a | 2026-01-15 14:00 | 30 | ana',
    '',
    'junk',
    'b | 2026-01-15 15:00 | 30',
    'c | 2026-01-15 16:00 | 30 | bruno',
  ].join('\n');
  const { requests, errors } = parseRequestsWithErrors(text);
  assert.equal(requests.length, 2);
  assert.deepEqual(errors, [
    { line: 4, error: 'missing attendee: a request needs at least one attendee' },
  ]);
  assert.equal(parseRequests(text).length, 2);
});
