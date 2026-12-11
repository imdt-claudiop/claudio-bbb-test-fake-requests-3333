#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { parseRequests } from './parse.js';
import { conflicts } from './schedule.js';
import { formatRequest, formatConflict } from './format.js';

const file = process.argv[2];
if (!file) {
  console.error('usage: fake-requests <file>');
  process.exit(2);
}
const reqs = parseRequests(readFileSync(file, 'utf8'), {
  onError: (error, _line, lineNumber) => console.error(`line ${lineNumber}: ${error.message}`),
});
for (const r of reqs) console.log(formatRequest(r));
const cs = conflicts(reqs);
for (const c of cs) console.log(formatConflict(c));
process.exitCode = cs.length ? 1 : 0;
