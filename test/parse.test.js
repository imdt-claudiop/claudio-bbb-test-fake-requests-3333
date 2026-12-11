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

test('rejects requests with missing or blank attendees', () => {
  for (const field of ['', ' |', ' |   ', ' | , , ']) {
    assert.throws(() => parseRequest(`Team sync | 2026-01-15 14:00 | 30${field}`), {
      name: 'MissingAttendeesError',
      message: /Team sync.*attendees/,
    });
  }
});

test('reports missing attendees and continues parsing subsequent requests', () => {
  const missingAttendees = 'Team sync | 2026-01-15 14:00 | 30 | ';
  const valid = 'Planning | 2026-01-15 15:00 | 30 | ana';
  const errors = [];
  const requests = parseRequests(['junk', '', missingAttendees, valid].join('\n'), {
    onError: (error, line, lineNumber) => errors.push({ error, line, lineNumber }),
  });

  assert.deepEqual(requests, [parseRequest(valid)]);
  assert.equal(errors.length, 1);
  assert.ok(errors[0].error instanceof MissingAttendeesError);
  assert.equal(errors[0].line, missingAttendees);
  assert.equal(errors[0].lineNumber, 3);
});

test('skips a request with no attendees when no callback is provided', () => {
  const valid = 'Planning | 2026-01-15 15:00 | 30 | ana';
  assert.deepEqual(parseRequests('Team sync | 2026-01-15 14:00 | 30\n' + valid), [parseRequest(valid)]);
});
