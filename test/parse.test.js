import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseRequest, parseRequests, readRequest } from '../src/parse.js';

test('parses a full line', () => {
  const r = parseRequest('Team sync | 2026-01-15 14:00 | 30 | ana, bruno');
  assert.equal(r.title, 'Team sync');
  assert.equal(r.minutes, 30);
  assert.deepEqual(r.attendees, ['ana', 'bruno']);
  assert.equal(r.start.toISOString(), '2026-01-15T14:00:00.000Z');
});

test('rejects bad lines', () => {
  assert.equal(parseRequest('nope'), null);
  assert.equal(parseRequest('x | not a date | 30 | ana'), null);
  assert.equal(parseRequest('x | 2026-01-15 14:00 | -5 | ana'), null);
});

test('parses many and skips junk', () => {
  const rs = parseRequests('a | 2026-01-15 14:00 | 30 | ana\n\njunk\nb | 2026-01-15 15:00 | 15 | bruno');
  assert.equal(rs.length, 2);
});

test('rejects lines without attendees', () => {
  assert.equal(parseRequest('Sync | 2026-01-15 14:00 | 60'), null);
  assert.equal(parseRequest('Sync | 2026-01-15 14:00 | 60 | '), null);
  assert.equal(parseRequest('Sync | 2026-01-15 14:00 | 60 | , ,'), null);
});

test('readRequest reports the title when only attendees are missing', () => {
  assert.deepEqual(readRequest('Sync | 2026-01-15 14:00 | 60'), { reason: 'missing attendees', title: 'Sync' });
  assert.deepEqual(readRequest('nope'), { reason: 'invalid request' });
  assert.equal(readRequest('a | 2026-01-15 14:00 | 30 | ana').request.title, 'a');
});

test('onReject fires only for missing attendees', () => {
  const rejected = [];
  const text = [
    'ok | 2026-01-15 14:00 | 30 | ana',
    '',
    'junk',
    'Sync | 2026-01-15 15:00 | 60',
    'x | not a date | 30 | ana',
  ].join('\n');
  const rs = parseRequests(text, (...args) => rejected.push(args));
  assert.equal(rs.length, 1);
  assert.deepEqual(rejected, [[4, 'Sync | 2026-01-15 15:00 | 60', 'missing attendees', 'Sync']]);
});

test('CLI prints the refusal on stderr and keeps the exit code contract', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'fr-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'r.txt');
  writeFileSync(file, 'ok | 2026-01-15 14:00 | 30 | ana\nSync | 2026-01-15 15:00 | 60\n');
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('../src/cli.js', import.meta.url)), file], { encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /ok/);
  assert.doesNotMatch(r.stdout, /Sync/);
  assert.equal(r.stderr.trim(), 'error: line 2: request "Sync" has no attendees (skipped)');
});

test('skips a line without attendees when no callback is given', () => {
  const rs = parseRequests('Sync | 2026-01-15 15:00 | 60\nok | 2026-01-15 14:00 | 30 | ana');
  assert.deepEqual(rs.map((r) => r.title), ['ok']);
});

test('parseRequests ignores a non-function second argument (Array#map passes the index)', () => {
  const s = 'Sync | 2026-01-15 15:00 | 60';
  assert.deepEqual([s, s].map(parseRequests), [[], []]);
});

test('CLI keeps exit code 1 for conflicts and still reports the refusal', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'fr-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'r.txt');
  writeFileSync(file, [
    'Sync | 2026-01-15 14:00 | 60 | ana, bruno',
    'Review | 2026-01-15 14:30 | 30 | bruno',
    'Open | 2026-01-15 14:15 | 30',
  ].join('\n'));
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('../src/cli.js', import.meta.url)), file], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /conflict: "Sync" x "Review" \(bruno\)/);
  assert.equal(r.stderr.trim(), 'error: line 3: request "Open" has no attendees (skipped)');
});

test('onReject stays silent for bad lines that also lack attendees', () => {
  const rejected = [];
  const text = ['Sync | not a date | 60', 'Sync | 2026-01-15 14:00 | -5'].join('\n');
  assert.deepEqual(parseRequests(text, (...args) => rejected.push(args)), []);
  assert.deepEqual(rejected, []);
});
