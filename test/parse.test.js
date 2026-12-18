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

const missingAttendeeMessage = 'missing attendees: provide at least one name in the fourth field';

test('rejects bad lines without reporting missing attendees', () => {
  const onReject = () => assert.fail('Unexpected rejection message');
  for (const line of [
    'nope',
    'x | not a date | 30',
    'x | 2026-13-15 14:00 | 30',
    'x | 2026-01-15 14:00 | -5',
  ]) {
    assert.equal(parseRequest(line, onReject), null);
  }
});

for (const [description, suffix] of [
  ['a missing field', ''],
  ['an empty field', ' |'],
  ['a field containing only commas and spaces', ' | , '],
]) {
  test(`rejects a request without attendees given ${description}`, () => {
    const line = 'Sync | 2026-01-15 14:00 | 30' + suffix;
    assert.equal(parseRequest(line), null);
    const messages = [];
    assert.equal(parseRequest(line, (message) => messages.push(message)), null);
    assert.deepEqual(messages, [missingAttendeeMessage]);
  });
}

test('parses many and skips junk', () => {
  const rs = parseRequests('a | 2026-01-15 14:00 | 30 | ana\n\njunk\nb | 2026-01-15 15:00 | 15 | bruno');
  assert.equal(rs.length, 2);
});

test('reports the original line number for a request without attendees', () => {
  const validLine = 'Sync | 2026-01-15 14:00 | 30 | ana';
  const text = [validLine, '', 'junk', 'Other | 2026-01-15 15:00 | 30 |'].join('\n');
  const rejections = [];
  const requests = parseRequests(text, (line, message) => rejections.push([line, message]));

  assert.deepEqual(requests, [parseRequest(validLine)]);
  assert.deepEqual(rejections, [[4, missingAttendeeMessage]]);
  assert.deepEqual(parseRequests(text), requests);
  assert.deepEqual([text, text].map(parseRequests), [requests, requests]);
});
