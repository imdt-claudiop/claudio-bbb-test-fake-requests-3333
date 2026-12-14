import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function run(content) {
  const f = join(mkdtempSync(join(tmpdir(), 'fr-')), 'r.txt');
  writeFileSync(f, content);
  return spawnSync(process.execPath, ['src/cli.js', f], { encoding: 'utf8' });
}

test('cli reports missing attendee on stderr and exits 0 without conflicts', () => {
  const r = run('a | 2026-01-15 14:00 | 30 | ana\nSolo | 2026-01-15 15:00 | 30 |\n');
  assert.match(r.stderr, /line 2: missing attendee: Solo/);
  assert.equal(r.status, 0);
});

test('cli still exits 1 with conflicts', () => {
  const r = run('a | 2026-01-15 14:00 | 30 | ana\nb | 2026-01-15 14:10 | 30 | ana\nSolo | 2026-01-15 15:00 | 30\n');
  assert.match(r.stderr, /line 3: missing attendee/);
  assert.equal(r.status, 1);
});
