import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collectRequests, ParseError, parseRequest, parseRequests } from '../src/parse.js';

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

const missingAttendeeFields = ['', ' |', ' | , ,'];
const request = 'Sync | 2026-01-15 14:00 | 30';
const message = 'request "Sync" has no attendees (at least one is required)';

test('rejects requests with a missing, empty, or comma-only attendee field', () => {
  for (const field of missingAttendeeFields) {
    assert.throws(() => parseRequest(request + field), (error) => {
      assert.ok(error instanceof ParseError);
      assert.equal(error.message, message);
      assert.equal(error.line, undefined);
      return true;
    });
  }
});

test('accepts an empty title only when attendees are present', () => {
  const untitled = ' | 2026-01-15 14:00 | 30';
  assert.equal(parseRequest(untitled + ' | ana').title, '');
  assert.throws(() => parseRequest(untitled), {
    name: 'ParseError',
    message: 'request "" has no attendees (at least one is required)',
  });
});

test('reports the first invalid request with its original line number', () => {
  for (const field of missingAttendeeFields) {
    const input = [request + ' | ana', '', 'junk', request + field, request].join('\n');
    assert.throws(() => parseRequests(input), { name: 'ParseError', message, line: 4 });
  }
});

test('collects valid requests and all missing-attendee diagnostics', () => {
  const valid = request + ' | ana';
  const input = [valid, '', request, 'junk', request + ' | ,', valid].join('\n');
  assert.deepEqual(collectRequests(input), {
    requests: [parseRequest(valid), parseRequest(valid)],
    errors: [{ line: 3, message }, { line: 5, message }],
  });
});
