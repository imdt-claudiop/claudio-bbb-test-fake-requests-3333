import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

function runCli(t, lines) {
  const directory = mkdtempSync(join(tmpdir(), 'fake-requests-'));
  t.after(() => rmSync(directory, { recursive: true }));
  const file = join(directory, 'requests.txt');
  writeFileSync(file, lines.join('\n'));

  const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));
  const result = spawnSync(process.execPath, [cli, file], { encoding: 'utf8' });
  assert.ifError(result.error);
  return result;
}

test('reports rejected requests on stderr and prints valid requests on stdout', (t) => {
  const { status, stdout, stderr } = runCli(t, [
    'Solo | 2026-01-15 14:00 | 30',
    '',
    'Team sync | 2026-01-15 14:00 | 30 | ana, bruno',
    'Empty | 2026-01-15 14:00 | 30 |  , ',
  ]);
  assert.equal(status, 0);
  assert.equal(stderr, [
    'line 1: "Solo": missing attendees: a request needs at least one attendee',
    'line 4: "Empty": missing attendees: a request needs at least one attendee',
    '',
  ].join('\n'));
  assert.equal(stdout, '2026-01-15 14:00 (30 min) Team sync - ana, bruno\n');
});

test('exits with status 1 when valid requests conflict alongside a rejected request', (t) => {
  const { status, stdout, stderr } = runCli(t, [
    'Solo | 2026-01-15 14:00 | 30',
    'Team sync | 2026-01-15 14:00 | 30 | ana, bruno',
    'Review | 2026-01-15 14:15 | 30 | ana',
  ]);

  assert.equal(status, 1);
  assert.equal(stderr, 'line 1: "Solo": missing attendees: a request needs at least one attendee\n');
  assert.deepEqual(stdout.trimEnd().split('\n'), [
    '2026-01-15 14:00 (30 min) Team sync - ana, bruno',
    '2026-01-15 14:15 (30 min) Review - ana',
    'conflict: "Team sync" x "Review" (ana)',
  ]);
});
