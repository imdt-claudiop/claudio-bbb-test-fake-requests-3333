import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cliPath = fileURLToPath(new URL('../src/cli.js', import.meta.url));

const validRequest = 'Team sync | 2026-01-15 14:00 | 30 | ana, bruno';

function runCli(t, input) {
  const directory = mkdtempSync(join(tmpdir(), 'fake-requests-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const file = join(directory, 'requests.txt');
  writeFileSync(file, input);

  return spawnSync(process.execPath, [cliPath, file], { encoding: 'utf8' });
}

test('fails the read when a request has no attendees', (t) => {
  const result = runCli(t, `${validRequest}\nPlanning | 2026-01-15 15:00 | 30`);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /line 2: request "Planning": no attendees/);
  assert.doesNotMatch(result.stderr, /^\s+at /m);
  assert.equal(result.stdout, '');
});

test('prints a valid request in the existing format', (t) => {
  const result = runCli(t, validRequest);
  assert.equal(result.status, 0);
  assert.equal(result.stderr, '');
  assert.equal(result.stdout, '2026-01-15 14:00 (30 min) Team sync - ana, bruno\n');
});
