import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));

function run(text) {
  const dir = mkdtempSync(join(tmpdir(), 'fake-requests-'));
  try {
    const file = join(dir, 'requests.txt');
    writeFileSync(file, text);
    return spawnSync(process.execPath, [cli, file], { encoding: 'utf8' });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('refused requests are reported on stderr and skipped on stdout', () => {
  const r = run('Solo | 2026-01-15 14:00 | 30 |\nOk | 2026-01-15 15:00 | 30 | ana\n');
  assert.equal(r.status, 0);
  assert.equal(r.stderr, 'line 1: rejected "Solo": no attendees (at least one is required)\n');
  assert.match(r.stdout, /Ok - ana/);
  assert.doesNotMatch(r.stdout, /Solo/);
});

test('exit code is still 1 when there is a conflict', () => {
  const r = run([
    'Solo | 2026-01-15 14:00 | 30',
    'Sync | 2026-01-15 14:00 | 60 | ana',
    'Review | 2026-01-15 14:30 | 30 | ana',
  ].join('\n'));
  assert.equal(r.status, 1);
  assert.match(r.stderr, /line 1: rejected "Solo"/);
});
