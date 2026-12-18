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

const ok = ' | 2026-01-15 14:00 | 30 | ana';
const msgs = (line) => validateRequest(line).erros;

test('rejected inputs carry exact messages', () => {
  for (const m of ['1e2', '0x1E', '+30', '30.0']) {
    assert.deepEqual(msgs(`x | 2026-01-15 14:00 | ${m}`), [`duração deve conter apenas dígitos (minutos inteiros), recebido '${m}'`]);
  }
  assert.deepEqual(msgs('x | 2026-01-15 14:00 | 0'), ["duração deve ser maior que zero, recebido '0'"]);
  assert.deepEqual(msgs('x | 2026-01-15 14:00 | '), ["duração deve conter apenas dígitos (minutos inteiros), recebido ''"]);
  assert.deepEqual(msgs(ok), ['título não pode ser vazio']);
  for (const d of ['2026-02-30 10:00', '2026-04-31 10:00', '2026-01-15 24:00', '2026-13-01 10:00', '2026-01-15 25:00']) {
    assert.deepEqual(msgs(`x | ${d} | 30`), [`data ou hora inexistente: '${d}'`]);
  }
  assert.deepEqual(msgs('x | 15/01/2026 14:00 | 30'), ["data deve estar no formato AAAA-MM-DD HH:MM, recebido '15/01/2026 14:00'"]);
  assert.deepEqual(msgs('x | 2026-01-15 14:00 | 30 | a,,b'), ['participantes: item vazio na posição 2']);
  for (const n of ['ana!', 'a; b', '<x>']) {
    assert.deepEqual(msgs(`x | 2026-01-15 14:00 | 30 | ${n}`), [`participante inválido: '${n}' (use letras, números, espaço e . _ ' @ -)`]);
  }
  assert.deepEqual(msgs('x | 2026-01-15 14:00 | 30 | ana | extra'), ['campos demais: esperado título | data | duração | participantes']);
  assert.deepEqual(msgs('nope'), ['campos insuficientes: esperado título | data | duração | participantes']);
  for (const l of ['1e2', '+30', '30.0', '0x1E']) assert.equal(parseRequest(`x | 2026-01-15 14:00 | ${l}`), null);
});

test('still accepts valid edge cases', () => {
  assert.deepEqual(parseRequest('x | 2026-01-15 14:00 | 30 | joão, ana maria').attendees, ['joão', 'ana maria']);
  assert.deepEqual(parseRequest('x | 2026-01-15 14:00 | 30 | ana@x.com').attendees, ['ana@x.com']);
  assert.equal(parseRequest('x | 2026-01-15 14:00 | 030').minutes, 30);
  assert.deepEqual(parseRequest('x | 2026-01-15 14:00 | 30').attendees, []);
  assert.deepEqual(parseRequest('x | 2026-01-15 14:00 | 30 |').attendees, []);
  assert.ok(validateRequest('x | 2026-02-28 23:59 | 30').ok);
});

test('accumulates several errors on one line', () => {
  assert.deepEqual(msgs(' | 2026-02-30 10:00 | abc | ana!'), [
    'título não pode ser vazio',
    "data ou hora inexistente: '2026-02-30 10:00'",
    "duração deve conter apenas dígitos (minutos inteiros), recebido 'abc'",
    "participante inválido: 'ana!' (use letras, números, espaço e . _ ' @ -)",
  ]);
});

test('detailed parsing reports 1-based line numbers and ignores blanks', () => {
  const { requests, erros } = parseRequestsDetailed('a | 2026-01-15 14:00 | 30\n\n   \nbad\nb | 2026-01-15 15:00 | 0');
  assert.equal(requests.length, 1);
  assert.deepEqual(erros.map((e) => e.linha), [4, 5]);
  assert.equal(erros[1].mensagens[0], "duração deve ser maior que zero, recebido '0'");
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
