import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));

for (const hasConflict of [false, true]) {
  test(`reports a rejected request on stderr ${hasConflict ? 'with' : 'without'} a conflict`, (t) => {
    const dir = mkdtempSync(join(tmpdir(), 'fake-requests-'));
    t.after(() => rmSync(dir, { recursive: true }));
    const file = join(dir, 'requests.txt');
    const secondAttendee = hasConflict ? 'ana' : 'bruno';
    writeFileSync(file, [
      'Solo | 2026-01-15 14:00 | 30',
      'Sync | 2026-01-15 14:00 | 30 | ana',
      `Review | 2026-01-15 14:15 | 30 | ${secondAttendee}`,
    ].join('\n'));

    const result = spawnSync(process.execPath, [cli, file], { encoding: 'utf8' });
    const requests = [
      '2026-01-15 14:00 (30 min) Sync - ana\n',
      `2026-01-15 14:15 (30 min) Review - ${secondAttendee}\n`,
    ].join('');
    const conflict = hasConflict ? 'conflict: "Sync" x "Review" (ana)\n' : '';

    assert.ifError(result.error);
    assert.equal(result.status, hasConflict ? 1 : 0);
    assert.equal(result.stdout, requests + conflict);
    assert.equal(result.stderr, 'line 1: missing attendees (Solo)\n');
  });
}
