import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseRequest, parseRequests, parseRequestsDetailed, validateRequest } from '../src/parse.js';

const cli = new URL('../src/cli.js', import.meta.url).pathname;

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

const msgs = (line) => validateRequest(line).erros;

test('rejected inputs carry exact messages', () => {
  for (const m of ['1e2', '0x1E', '+30', '30.0']) {
    assert.deepEqual(msgs(`x | 2026-01-15 14:00 | ${m}`), [`duração deve conter apenas dígitos (minutos inteiros), recebido '${m}'`]);
  }
  assert.deepEqual(msgs('x | 2026-01-15 14:00 | 0'), ["duração deve ser maior que zero, recebido '0'"]);
  assert.deepEqual(msgs('x | 2026-01-15 14:00 | '), ["duração deve conter apenas dígitos (minutos inteiros), recebido ''"]);
  for (const d of ['2026-02-30 10:00', '2026-04-31 10:00', '2026-01-15 24:00', '2026-13-01 10:00', '2026-01-15 25:00']) {
    assert.deepEqual(msgs(`x | ${d} | 30`), [`data ou hora inexistente: '${d}'`]);
  }
  assert.deepEqual(msgs('x | 15/01/2026 14:00 | 30'), ["data deve estar no formato AAAA-MM-DD HH:MM, recebido '15/01/2026 14:00'"]);
  for (const l of ['1e2', '+30', '30.0', '0x1E']) assert.equal(parseRequest(`x | 2026-01-15 14:00 | ${l}`), null);
});

test('still accepts valid edge cases', () => {
  assert.equal(parseRequest('x | 2026-01-15 14:00 | 030').minutes, 30);
  assert.deepEqual(parseRequest('x | 2026-01-15 14:00 | 30').attendees, []);
  assert.ok(validateRequest('x | 2026-02-28 23:59 | 30').ok);
});

test('other fields keep the original lenient behavior', () => {
  assert.equal(parseRequest(' | 2026-01-15 14:00 | 30 | ana').title, '');
  assert.deepEqual(parseRequest('x | 2026-01-15 14:00 | 30 | a,,b').attendees, ['a', 'b']);
  assert.deepEqual(parseRequest('x | 2026-01-15 14:00 | 30 | ana!').attendees, ['ana!']);
  assert.equal(parseRequest('x | 2026-01-15 14:00 | 30 | ana | extra').minutes, 30);
  assert.deepEqual(validateRequest('x | 2026-01-15 14:00 | 30 | ana | extra').erros, []);
});

test('a line missing the duration is dropped silently', () => {
  const r = validateRequest('Reunião | 2026-01-15 14:00');
  assert.equal(r.ok, false);
  assert.deepEqual(r.erros, []);
  const d = parseRequestsDetailed('Reunião | 2026-01-15 14:00\nnope');
  assert.deepEqual(d, { requests: [], erros: [] });
});

test('accumulates date and duration errors on one line', () => {
  assert.deepEqual(msgs('x | 2026-02-30 10:00 | abc'), [
    "data ou hora inexistente: '2026-02-30 10:00'",
    "duração deve conter apenas dígitos (minutos inteiros), recebido 'abc'",
  ]);
});

test('detailed parsing reports 1-based line numbers and ignores blanks', () => {
  const { requests, erros } = parseRequestsDetailed('a | 2026-01-15 14:00 | 30\n\n   \nbad\nb | 2026-01-15 15:00 | 0');
  assert.equal(requests.length, 1);
  assert.deepEqual(erros.map((e) => e.linha), [5]);
  assert.equal(erros[0].mensagens[0], "duração deve ser maior que zero, recebido '0'");
});

test('CLI prints errors on stderr and keeps exit codes', () => {
  const dir = mkdtempSync(join(tmpdir(), 'fr-'));
  const run = (content) => {
    const f = join(dir, 'r.txt');
    writeFileSync(f, content);
    return spawnSync(process.execPath, [cli, f], { encoding: 'utf8' });
  };
  const bad = run('a | 2026-01-15 14:00 | 30 | ana\nb | 2026-02-30 10:00 | 1e2\n');
  assert.equal(bad.status, 0);
  assert.match(bad.stderr, /linha 2: data ou hora inexistente: '2026-02-30 10:00'/);
  assert.match(bad.stderr, /linha 2: duração deve conter apenas dígitos/);
  const conflict = run('a | 2026-01-15 14:00 | 30 | ana\nb | 2026-01-15 14:10 | 30 | ana\n');
  assert.equal(conflict.status, 1);
  assert.equal(conflict.stderr, '');
  assert.equal(spawnSync(process.execPath, [cli], { encoding: 'utf8' }).status, 2);
});
