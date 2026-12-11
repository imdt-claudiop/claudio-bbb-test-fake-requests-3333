import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));
const sync = 'Sync | 2026-01-15 14:00 | 30 | ana';
const review = 'Review | 2026-01-15 14:15 | 30 | ana';
const conflictOutput = [
  '2026-01-15 14:00 (30 min) Sync - ana',
  '2026-01-15 14:15 (30 min) Review - ana',
  'conflict: "Sync" x "Review" (ana)',
  '',
].join('\n');

function runCli(t, lines) {
  const dir = mkdtempSync(join(tmpdir(), 'fake-requests-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'requests.txt');
  if (lines !== undefined) writeFileSync(file, lines.join('\n'));
  const { status, stdout, stderr, error } = spawnSync(process.execPath, [cli, file], { encoding: 'utf8' });
  assert.ifError(error);
  return { status, stdout, stderr };
}

test('reports every input error and still prints valid requests and conflicts', (t) => {
  const result = runCli(t, [sync, 'Missing | 2026-01-15 16:00 | 30', review, ' | 2026-01-15 17:00 | 30 | ,']);
  assert.equal(result.stderr, [
    'error: line 2: request "Missing" has no attendees (at least one is required)',
    'error: line 4: request "" has no attendees (at least one is required)',
    '',
  ].join('\n'));
  assert.equal(result.stdout, conflictOutput);
  assert.equal(result.status, 2);
});

test('exits with 1 on conflicts alone', (t) => {
  assert.deepEqual(runCli(t, [sync, review]), { status: 1, stdout: conflictOutput, stderr: '' });
});

test('exits with 0 on valid input without conflicts', (t) => {
  assert.deepEqual(runCli(t, [sync]), {
    status: 0, stdout: '2026-01-15 14:00 (30 min) Sync - ana\n', stderr: '',
  });
});

test('reports a missing input file as an input error', (t) => {
  const { status, stdout, stderr } = runCli(t);
  assert.equal(status, 2);
  assert.equal(stdout, '');
  assert.match(stderr, /^error: cannot read .*requests\.txt.*ENOENT[^\n]*\n$/);
});
