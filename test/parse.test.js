import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MissingAttendeesError, parseRequest, parseRequests } from '../src/parse.js';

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

for (const [label, suffix] of [
  ['a missing attendee field', ''],
  ['an empty attendee field', ' | '],
  ['an attendee field containing only separators', ' | , ,'],
]) {
  test(`rejects a request with ${label}`, () => {
    assert.throws(() => parseRequest(`x | 2026-01-15 14:00 | 30${suffix}`), {
      name: MissingAttendeesError.name,
      message: 'request "x": no attendees (at least one is required)',
    });
  });
}

test('reports the input line number for a request without attendees', () => {
  const input = 'a | 2026-01-15 14:00 | 30 | ana\n\njunk\nx | 2026-01-15 15:00 | 30';
  assert.throws(() => parseRequests(input), (error) => {
    assert.ok(error instanceof MissingAttendeesError);
    assert.equal(error.message, 'line 4: request "x": no attendees (at least one is required)');
    return true;
  });
});
