import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));
const missing = 'Solo | 2026-01-15 14:00 | 30';
const valid = 'Sync | 2026-01-15 14:00 | 30 | ana';
const conflict = 'Review | 2026-01-15 14:15 | 30 | ana';

test('reports a skipped request without changing conflict exit codes', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'fake-requests-'));
  t.after(() => rmSync(dir, { recursive: true }));
  const file = join(dir, 'requests.txt');

  for (const extra of ['', conflict]) {
    writeFileSync(file, ['', missing, valid, extra].join('\n'));
    const result = spawnSync(process.execPath, [cli, file], { encoding: 'utf8' });
    assert.equal(result.status, extra ? 1 : 0);
    assert.equal(result.stderr, 'line 2: "Solo": no attendees (at least one is required)\n');
    assert.match(result.stdout, /Sync - ana/);
    assert.doesNotMatch(result.stdout, /Solo/);
    if (extra) assert.match(result.stdout, /conflict: "Sync" x "Review"/);
  }
});

test('keeps exit code 2 when the input file argument is missing', () => {
  const result = spawnSync(process.execPath, [cli], { encoding: 'utf8' });
  assert.equal(result.status, 2);
  assert.equal(result.stderr, 'usage: fake-requests <file>\n');
});
