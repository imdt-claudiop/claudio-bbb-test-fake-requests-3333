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
const { requests: reqs, erros } = parseRequestsDetailed(readFileSync(file, 'utf8'));
for (const e of erros) {
  for (const m of e.mensagens) console.error(`linha ${e.linha}: ${m}`);
}
for (const r of reqs) console.log(formatRequest(r));
const cs = conflicts(reqs);
for (const c of cs) console.log(formatConflict(c));
process.exit(cs.length ? 1 : 0);
