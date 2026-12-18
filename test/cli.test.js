import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));

function run(content) {
  const dir = mkdtempSync(join(tmpdir(), 'fake-requests-'));
  try {
    const file = join(dir, 'requests.txt');
    writeFileSync(file, content);
    return spawnSync(process.execPath, [cli, file], { encoding: 'utf8' });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('reports a request without attendees on stderr and keeps the valid one', () => {
  const r = run('a | 2026-01-15 14:00 | 30 | ana\nb | 2026-01-15 15:00 | 30 |\n');
  assert.match(r.stderr, /line 2: request "b" has no attendees: at least one participant is required/);
  assert.equal(r.stdout, '2026-01-15 14:00 (30 min) a - ana\n');
  assert.equal(r.status, 0);
});

test('valid requests without conflicts leave stderr empty', () => {
  const r = run('a | 2026-01-15 14:00 | 30 | ana\nb | 2026-01-15 15:00 | 30 | bruno\n');
  assert.equal(r.stderr, '');
  assert.equal(r.status, 0);
});

test('junk lines are skipped silently', () => {
  const r = run('junk\na | 2026-01-15 14:00 | 30 | ana\n');
  assert.equal(r.stderr, '');
  assert.equal(r.stdout, '2026-01-15 14:00 (30 min) a - ana\n');
});

test('conflicts give status 1 while rejections stay on stderr', () => {
  const r = run([
    'a | 2026-01-15 14:00 | 60 | ana',
    'b | 2026-01-15 14:30 | 30 | ana',
    'c | 2026-01-15 16:00 | 30 |',
    '',
  ].join('\n'));
  assert.match(r.stdout, /conflict: "a" x "b" \(ana\)/);
  assert.match(r.stderr, /line 3: request "c" has no attendees/);
  assert.equal(r.status, 1);
});
