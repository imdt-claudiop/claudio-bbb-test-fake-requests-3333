import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));

function run(lines) {
  const dir = mkdtempSync(join(tmpdir(), 'fake-requests-'));
  try {
    const file = join(dir, 'requests.txt');
    writeFileSync(file, lines.join('\n') + '\n');
    return spawnSync(process.execPath, [cli, file], { encoding: 'utf8' });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('a rejected line goes to stderr, valid lines to stdout, exit 0 without conflicts', () => {
  const r = run([
    'A | 2026-01-15 14:00 | 60 | ana',
    'B | 2026-01-15 14:30 | 30 |',
    'C | 2026-01-15 14:30 | 30',
  ]);
  assert.equal(r.stdout, '2026-01-15 14:00 (60 min) A - ana\n');
  assert.equal(
    r.stderr,
    'line 2: missing attendee (request "B" has no attendees)\n' +
      'line 3: missing attendee (request "C" has no attendees)\n',
  );
  assert.equal(r.status, 0);
});

test('a rejected line does not change the exit code when there is a conflict', () => {
  const r = run([
    'A | 2026-01-15 14:00 | 60 | ana',
    'B | 2026-01-15 14:30 | 30 | ana',
    'C | 2026-01-15 14:30 | 30 |',
  ]);
  assert.equal(
    r.stdout,
    '2026-01-15 14:00 (60 min) A - ana\n2026-01-15 14:30 (30 min) B - ana\nconflict: "A" x "B" (ana)\n',
  );
  assert.equal(r.stderr, 'line 3: missing attendee (request "C" has no attendees)\n');
  assert.equal(r.status, 1);
});
