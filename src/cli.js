#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { collectRequests } from './parse.js';
import { conflicts } from './schedule.js';
import { formatRequest, formatConflict } from './format.js';

const file = process.argv[2];
if (!file) {
  console.error('usage: fake-requests <file>');
  process.exit(2);
}
const { requests, errors } = collectRequests(readFileSync(file, 'utf8'));
for (const { line, message } of errors) console.error(`error: line ${line}: ${message}`);
for (const r of requests) console.log(formatRequest(r));
const cs = conflicts(requests);
for (const c of cs) console.log(formatConflict(c));
if (errors.length > 0) process.exitCode = 2;
else if (cs.length > 0) process.exitCode = 1;
