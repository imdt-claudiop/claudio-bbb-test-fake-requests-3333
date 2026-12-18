import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cliPath = fileURLToPath(new URL('../src/cli.js', import.meta.url));

const input = [
  'Sync | 2026-01-15 14:00 | 30 | ana',
  'junk',
  'Other | 2026-01-15 15:00 | 30 |',
];
const missingAttendeeError = 'error on line 3: missing attendees: provide at least one name in the fourth field\n';

function writeRequests(t, lines) {
  const directory = mkdtempSync(join(tmpdir(), 'fake-requests-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const file = join(directory, 'requests.txt');
  writeFileSync(file, lines.join('\n'));
  return file;
}

function runCli(t, lines) {
  const file = writeRequests(t, lines);
  return spawnSync(process.execPath, [cliPath, file], { encoding: 'utf8' });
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

test('flushes all missing-attendee diagnostics through a pipe', { timeout: 10000 }, async (t) => {
  const count = 2000;
  const file = writeRequests(t, [input[0], ...Array(count).fill(input[2])]);
  const child = spawn(process.execPath, [cliPath, file], { stdio: ['ignore', 'pipe', 'pipe'] });
  t.after(() => child.kill());

  let stdout = '';
  let stderr = '';
  let resumeStderr;
  child.stderr.setEncoding('utf8').on('data', (chunk) => {
    stderr += chunk;
    if (resumeStderr) return;
    // Start draining only 500 ms after the first diagnostic, so the rest queues in the pipe.
    child.stderr.pause();
    resumeStderr = setTimeout(() => child.stderr.resume(), 500);
  });
  t.after(() => clearTimeout(resumeStderr));
  child.stdout.setEncoding('utf8').on('data', (chunk) => { stdout += chunk; });

  const [status] = await once(child, 'close');
  assert.equal(status, 0);
  assert.equal(stdout, '2026-01-15 14:00 (30 min) Sync - ana\n');
  const expected = Array.from({ length: count }, (_, index) =>
    missingAttendeeError.replace('line 3:', `line ${index + 2}:`));
  const diagnostics = stderr.match(/[^\n]*\n|[^\n]+$/g);
  assert.equal(diagnostics?.length, count);
  assert.deepEqual(diagnostics, expected);
});
