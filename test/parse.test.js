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

test('rejects requests without attendees', () => {
  const request = 'Rev | 2026-01-15 14:00 | 30';
  for (const suffix of ['', ' | ', ' | , , ']) {
    assert.throws(() => parseRequest(request + suffix), {
      name: 'Error',
      code: 'MISSING_ATTENDEES',
      message: 'missing attendees: "Rev"',
    });
  }
});

test('warns about a request without attendees and keeps parsing', (t) => {
  const warn = t.mock.method(console, 'warn', () => {});
  const requests = parseRequests([
    'First | 2026-01-15 14:00 | 30 | ana',
    'Rev | 2026-01-15 14:00 | 30',
    'Last | 2026-01-15 15:00 | 15 | bruno',
  ].join('\n'));

  assert.deepEqual(requests.map(({ title }) => title), ['First', 'Last']);
  assert.deepEqual(warn.mock.calls.map(({ arguments: args }) => args), [
    ['missing attendees: "Rev"'],
  ]);
});

test('propagates unexpected parser errors', (t) => {
  const split = String.prototype.split;
  const failure = new Error('unexpected parser error');
  t.mock.method(String.prototype, 'split', function (separator, limit) {
    if (separator === ',' && String(this) === 'ana') throw failure;
    return split.call(this, separator, limit);
  });
  const warn = t.mock.method(console, 'warn', () => {});

  assert.throws(
    () => parseRequests('Rev | 2026-01-15 14:00 | 30 | ana'),
    (error) => error === failure,
  );
  assert.equal(warn.mock.callCount(), 0);
});
