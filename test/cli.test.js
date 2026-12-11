import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('reports rejected requests on stderr and prints valid requests', () => {
  const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));
  const fixture = fileURLToPath(new URL('./fixtures/missing-attendees.txt', import.meta.url));
  const result = spawnSync(process.execPath, [cli, fixture], { encoding: 'utf8' });

  assert.ifError(result.error);
  assert.equal(result.status, 0);
  assert.equal(result.stdout, '2026-01-15 14:00 (30 min) Team sync - ana\n');
  assert.equal(result.stderr, 'line 2: missing attendees: at least one participant is required\n');
});
