import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRequest, parseRequests, parseRequestsDetailed, validateRequest } from '../src/parse.js';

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

const validLine = 'Team sync | 2026-01-15 14:00 | 30 | ana, bruno';
const fieldCountError = 'O pedido deve ter de 3 a 4 campos separados por "|".';
const titleError = 'O título da reunião é obrigatório.';
const dateError = 'Informe uma data e hora válidas no formato AAAA-MM-DD HH:MM (UTC).';
const durationError = 'A duração em minutos deve conter apenas dígitos e ser maior que zero.';
const attendeeError = 'A lista de participantes não pode conter nomes vazios.';

const invalidRequests = [
  ['too few fields', 'x | 2026-01-15 14:00', fieldCountError],
  ['an extra field', 'x | 2026-01-15 14:00 | 30 | ana | extra', fieldCountError],
  ['an empty title', ' | 2026-01-15 14:00 | 30', titleError],
  ['a malformed date', 'x | 2026-1-15 14:00 | 30', dateError],
  ['an impossible date', 'x | 2026-02-31 14:00 | 30', dateError],
  ['a leap day in a non-leap year', 'x | 2026-02-29 14:00 | 30', dateError],
  ['hour 24', 'x | 2026-01-15 24:00 | 30', dateError],
  ['minute 60', 'x | 2026-01-15 14:60 | 30', dateError],
  ...['', '0', '-5', '1e1', '0x10', '30.0', '+30'].map((duration) => [
    `invalid duration ${JSON.stringify(duration)}`,
    `x | 2026-01-15 14:00 | ${duration}`,
    durationError,
  ]),
  ['an empty attendee between commas', 'x | 2026-01-15 14:00 | 30 | ana,,bruno', attendeeError],
  ['a trailing attendee comma', 'x | 2026-01-15 14:00 | 30 | ana, bruno,', attendeeError],
];

for (const [label, line, message] of invalidRequests) {
  test(`rejects ${label} with a field-specific message`, () => {
    assert.equal(parseRequest(line), null);
    assert.deepEqual(validateRequest(line), { ok: false, request: null, errors: [message] });
  });
}

test('validates a complete request', () => {
  assert.deepEqual(validateRequest(validLine), {
    ok: true,
    request: {
      title: 'Team sync',
      start: new Date('2026-01-15T14:00:00.000Z'),
      minutes: 30,
      attendees: ['ana', 'bruno'],
    },
    errors: [],
  });
});

test('accepts an omitted or blank attendee field', () => {
  for (const line of ['x | 2026-01-15 14:00 | 30', 'x | 2026-01-15 14:00 | 30 | ']) {
    assert.deepEqual(validateRequest(line).request.attendees, []);
  }
});

test('accepts a leap day and long titles, durations, and attendee names', () => {
  const title = 'Offsite '.repeat(20).trim();
  const attendee = 'a'.repeat(60);
  assert.deepEqual(validateRequest(`${title} | 2028-02-29 00:00 | 2880 | ${attendee}`), {
    ok: true,
    request: {
      title,
      start: new Date('2028-02-29T00:00:00.000Z'),
      minutes: 2880,
      attendees: [attendee],
    },
    errors: [],
  });
});

test('collects multiple errors on one line', () => {
  assert.deepEqual(validateRequest(' | invalid | 0 | ana,,bruno'), {
    ok: false,
    request: null,
    errors: [titleError, dateError, durationError, attendeeError],
  });
});

test('reports one-based line numbers while skipping blank lines and preserving valid requests', () => {
  const text = `${validLine}\r\n  \r\ninvalid\r\n | invalid | 0\r\nLater | 2026-01-15 15:00 | 15\r\n`;
  const requests = [parseRequest(validLine), parseRequest('Later | 2026-01-15 15:00 | 15')];
  assert.deepEqual(parseRequests(text), requests);
  assert.deepEqual(parseRequestsDetailed(text), {
    requests,
    errors: [
      { line: 3, messages: [fieldCountError] },
      { line: 4, messages: [titleError, dateError, durationError] },
    ],
  });
});

test('rejects multiple lines passed to the single-line parser', () => {
  for (const newline of ['\n', '\r\n']) {
    const line = `First${newline}Second | 2026-01-15 14:00 | 30`;
    assert.deepEqual(validateRequest(line), {
      ok: false,
      request: null,
      errors: ['Informe um único pedido de reunião por linha.'],
    });
    assert.equal(parseRequest(line), null);
  }
});

test('accepts a single request with surrounding line terminators', () => {
  const expected = validateRequest(validLine);
  assert.equal(expected.ok, true);
  for (const line of [`${validLine}\n`, `${validLine}\r\n`, `\n${validLine}`]) {
    assert.deepEqual(validateRequest(line), expected);
    assert.notEqual(parseRequest(line), null);
  }
});
