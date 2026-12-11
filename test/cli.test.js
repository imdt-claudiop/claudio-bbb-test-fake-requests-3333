import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

test('reports missing attendees on stderr and preserves conflict output', (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'fake-requests-'));
  t.after(() => rmSync(directory, { recursive: true }));
  const input = join(directory, 'requests.txt');
  writeFileSync(input, [
    'Planning | 2026-01-15 14:00 | 30 | ana, bruno',
    'Empty meeting | 2026-01-15 14:05 | 30',
    'Review | 2026-01-15 14:15 | 15 | ana',
  ].join('\n'));

  const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));
  const result = spawnSync(process.execPath, [cli, input], { encoding: 'utf8' });
  assert.ifError(result.error);
  assert.equal(result.status, 1);
  assert.equal(result.stderr, 'Empty meeting: at least one attendee is required.\n');
  assert.equal(result.stdout, [
    '2026-01-15 14:00 (30 min) Planning - ana, bruno',
    '2026-01-15 14:15 (15 min) Review - ana',
    'conflict: "Planning" x "Review" (ana)',
    '',
  ].join('\n'));
});
