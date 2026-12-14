import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));

function run(text) {
  const file = join(mkdtempSync(join(tmpdir(), 'fr-')), 'requests.txt');
  writeFileSync(file, text);
  return spawnSync(process.execPath, [cli, file], { encoding: 'utf8' });
}

test('cli reports a request without attendees on stderr and keeps exit code 0', () => {
  const r = run('junk\na | 2026-01-15 14:00 | 30 | ana\nb | 2026-01-15 15:00 | 30\n');
  assert.equal(r.status, 0);
  assert.equal(r.stderr, 'line 3: missing attendee: a request needs at least one attendee\n');
  assert.equal(r.stdout, '2026-01-15 14:00 (30 min) a - ana\n');
  assert.doesNotMatch(r.stdout, /nobody/);
});

test('cli prints nothing on stderr for other invalid lines', () => {
  const r = run('junk\nx | not a date | 30\n');
  assert.equal(r.stderr, '');
  assert.equal(r.status, 0);
});

test('cli keeps exit code 1 on conflicts', () => {
  const r = run('a | 2026-01-15 14:00 | 30 | ana\nb | 2026-01-15 14:10 | 30 | ana\n');
  assert.equal(r.status, 1);
});
