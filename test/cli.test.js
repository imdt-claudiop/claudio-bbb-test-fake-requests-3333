import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const input = [
  'Sync | 2026-01-15 14:00 | 30 | ana',
  'junk',
  'Other | 2026-01-15 15:00 | 30 |',
];
const missingAttendeeError = 'error on line 3: missing attendees: provide at least one name in the fourth field\n';

function runCli(t, lines) {
  const directory = mkdtempSync(join(tmpdir(), 'fake-requests-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const file = join(directory, 'requests.txt');
  writeFileSync(file, lines.join('\n'));
  return spawnSync(process.execPath, ['src/cli.js', file], { encoding: 'utf8' });
}

test('reports a request without attendees and prints the valid request', (t) => {
  const result = runCli(t, input);

  assert.equal(result.status, 0);
  assert.equal(result.stdout, '2026-01-15 14:00 (30 min) Sync - ana\n');
  assert.equal(result.stderr, missingAttendeeError);
});

test('reports a request without attendees and exits with 1 for a conflict', (t) => {
  const result = runCli(t, [...input, 'Overlap | 2026-01-15 14:15 | 30 | ana']);

  assert.equal(result.status, 1);
  assert.equal(result.stdout, [
    '2026-01-15 14:00 (30 min) Sync - ana',
    '2026-01-15 14:15 (30 min) Overlap - ana',
    'conflict: "Sync" x "Overlap" (ana)',
    '',
  ].join('\n'));
  assert.equal(result.stderr, missingAttendeeError);
});
