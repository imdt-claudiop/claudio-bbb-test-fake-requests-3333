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
const { requests, errors } = parseRequestsDetailed(readFileSync(file, 'utf8'));
for (const { line, title, message } of errors) {
  console.error(`line ${line}: "${title}": ${message}`);
}
for (const r of requests) console.log(formatRequest(r));
const cs = conflicts(requests);
for (const c of cs) console.log(formatConflict(c));
process.exitCode = cs.length ? 1 : 0;
