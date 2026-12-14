import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));

function run(text) {
  const dir = mkdtempSync(join(tmpdir(), 'fake-requests-'));
  try {
    const file = join(dir, 'requests.txt');
    writeFileSync(file, text);
    const r = spawnSync(process.execPath, [cli, file], { encoding: 'utf8' });
    return { out: r.stdout, err: r.stderr, code: r.status };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const sync = 'Sync | 2026-01-15 14:00 | 30 | ana, bruno';
const other = 'Other | 2026-01-15 14:15 | 30 | bruno';
const noOne = 'Ghost | 2026-01-15 14:00 | 30';

test('refuses a request without attendees: stderr message, not on stdout, exit 0', () => {
  const r = run(`${noOne}\n${sync}\n`);
  assert.equal(r.out, '2026-01-15 14:00 (30 min) Sync - ana, bruno\n');
  assert.equal(r.err, 'line 1: missing attendee\n');
  assert.equal(r.code, 0);
});

test('exit code still depends only on conflicts between accepted requests', () => {
  const r = run(`${noOne}\n${sync}\n${other}\n`);
  assert.equal(r.err, 'line 1: missing attendee\n');
  assert.match(r.out, /conflict: "Sync" x "Other" \(bruno\)/);
  assert.equal(r.code, 1);
});

test('stdout is the same with or without the refused lines', () => {
  assert.equal(run(`${noOne}\n${sync}\n${other}\n`).out, run(`${sync}\n${other}\n`).out);
});

test('usage error without a file keeps exit code 2', () => {
  const r = spawnSync(process.execPath, [cli], { encoding: 'utf8' });
  assert.equal(r.status, 2);
});
