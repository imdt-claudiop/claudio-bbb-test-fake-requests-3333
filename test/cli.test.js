import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));
const rejected = 'Team sync | 2026-01-15 14:00 | 30';
const planning = 'Planning | 2026-01-15 14:00 | 30 | ana';
const rejectionMessage = 'Request "Team sync" has no attendees: add at least one participant';

function runCli(t, lines) {
  const dir = mkdtempSync(join(tmpdir(), 'fake-requests-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const input = join(dir, 'requests.txt');
  writeFileSync(input, lines.join('\n'));
  return spawnSync(process.execPath, [cli, input], { encoding: 'utf8' });
}

test('reports and skips a request without attendees', (t) => {
  const { status, stdout, stderr } = runCli(t, [
    rejected,
    '',
    'junk',
    planning,
    `${rejected} |`,
    `${rejected} |   `,
    `${rejected} | , , `,
  ]);

  assert.deepEqual(stderr.trim().split('\n'), [1, 5, 6, 7].map((line) => `line ${line}: ${rejectionMessage}`));
  assert.match(stdout, /Planning/);
  assert.doesNotMatch(stdout, /Team sync/);
  assert.equal(status, 0);
});

test('reports missing attendees and exits with status 1 for overlapping requests', (t) => {
  const review = 'Review | 2026-01-15 14:15 | 30 | ana';
  const { status, stdout, stderr } = runCli(t, [rejected, planning, review]);

  assert.equal(stderr.trim(), `line 1: ${rejectionMessage}`);
  assert.match(stdout, /^conflict: "Planning" x "Review" \(ana\)$/m);
  assert.equal(status, 1);
});
