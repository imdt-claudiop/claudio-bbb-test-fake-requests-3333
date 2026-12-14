#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { parseRequestsDetailed } from './parse.js';
import { conflicts } from './schedule.js';
import { formatRequest, formatConflict } from './format.js';

const file = process.argv[2];
if (!file) {
  console.error('usage: fake-requests <file>');
  process.exit(2);
}
const { requests: reqs, refusals } = parseRequestsDetailed(readFileSync(file, 'utf8'));
for (const f of refusals) {
  console.error(`line ${f.line}: rejected "${f.title}": no attendees (at least one is required)`);
}
for (const r of reqs) console.log(formatRequest(r));
const cs = conflicts(reqs);
for (const c of cs) console.log(formatConflict(c));
process.exitCode = cs.length ? 1 : 0;
