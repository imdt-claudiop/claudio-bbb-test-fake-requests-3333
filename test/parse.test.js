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
  const rs = parseRequests('a | 2026-01-15 14:00 | 30 | ana\n\njunk\nb | 2026-01-15 15:00 | 15 | bruno');
  assert.equal(rs.length, 2);
});

test('refuses a request without attendees and says why', () => {
  for (const line of ['a | 2026-01-15 14:00 | 30', 'a | 2026-01-15 14:00 | 30 | , ,', 'a | 2026-01-15 14:00 | 30 |']) {
    const msgs = [];
    assert.equal(parseRequest(line, (m) => msgs.push(m)), null);
    assert.deepEqual(msgs, ['missing attendee']);
  }
});

test('reports the line number and keeps the valid requests', () => {
  const msgs = [];
  const rs = parseRequests(
    'a | 2026-01-15 14:00 | 30 | ana\nb | 2026-01-15 15:00 | 15\n\njunk\nc | 2026-01-15 16:00 | 15 | , \nd | 2026-01-15 17:00 | 15 | bruno',
    (m) => msgs.push(m),
  );
  assert.deepEqual(rs.map((r) => r.title), ['a', 'd']);
  assert.deepEqual(msgs, ['line 2: missing attendee', 'line 5: missing attendee']);
});

test('both exports still work as Array.map callbacks', () => {
  const ok = 'a | 2026-01-15 14:00 | 30 | ana';
  const bad = 'b | 2026-01-15 14:00 | 30';
  assert.deepEqual(
    [ok, bad].map(parseRequest).map((r) => r && r.title),
    ['a', null],
  );
  const viaRequests = [ok, bad].map(parseRequests);
  assert.equal(viaRequests[0].length, 1);
  assert.equal(viaRequests[1].length, 0);
  const msgs = [];
  assert.equal(parseRequest(bad, (m) => msgs.push(m)), null);
  assert.deepEqual(parseRequests(`${ok}\n${bad}`, (m) => msgs.push(m)).length, 1);
  assert.deepEqual(msgs, ['missing attendee', 'line 2: missing attendee']);
});
