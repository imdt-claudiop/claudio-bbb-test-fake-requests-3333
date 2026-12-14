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
  assert.equal(parseRequest('x | not a date | 30'), null);
  assert.equal(parseRequest('x | 2026-01-15 14:00 | -5'), null);
});

test('parses many and skips junk', () => {
  const { requests, errors } = parseRequests('a | 2026-01-15 14:00 | 30 | ana\n\njunk\nb | 2026-01-15 15:00 | 15 | bruno');
  assert.equal(requests.length, 2);
  assert.deepEqual(errors, []);
});

const noPeople = ['x | 2026-01-15 14:00 | 30', 'x | 2026-01-15 14:00 | 30 |', 'x | 2026-01-15 14:00 | 30 | , ,'];

test('refuses a request without attendees with a clear error', () => {
  for (const l of noPeople) {
    const r = parseRequest(l);
    assert.ok(r && 'error' in r, l);
    assert.match(r.error, /missing attendee/);
    assert.match(r.error, /x/);
  }
});

test('junk and blank stay null', () => {
  assert.equal(parseRequest('junk'), null);
  assert.equal(parseRequest(''), null);
});

test('parseRequests reports refused lines and never drops them silently', () => {
  const text = ['a | 2026-01-15 14:00 | 30 | ana', 'Solo | 2026-01-15 15:00 | 30 |', 'junk', '', 'b | 2026-01-15 16:00 | 15 | bruno'].join('\n');
  const { requests, errors } = parseRequests(text);
  assert.deepEqual(requests.map((r) => r.title), ['a', 'b']);
  assert.deepEqual(errors, [{ line: 2, title: 'Solo', message: 'missing attendee: Solo' }]);
});

test('only lines without attendees gives all errors and no requests', () => {
  const { requests, errors } = parseRequests(noPeople.join('\n'));
  assert.deepEqual(requests, []);
  assert.equal(errors.length, 3);
});

test('contract: requests + errors + junk equals non-blank lines', () => {
  const lines = ['a | 2026-01-15 14:00 | 30 | ana', ...noPeople, 'junk', '', '  '];
  const { requests, errors } = parseRequests(lines.join('\n'));
  const junk = 1;
  assert.equal(requests.length + errors.length + junk, lines.filter((l) => l.trim()).length);
});
