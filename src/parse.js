const MISSING_ATTENDEES = 'missing attendees';

// Parses one line. Returns { request } for a valid request, { refusal } when the line is a
// request that lacks attendees, and {} when the line is not a request at all.
function parseLine(line) {
  const parts = String(line).split('|').map((p) => p.trim());
  if (parts.length < 3) return {};
  const [title, when, minutes, people = ''] = parts;
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(when)) return {};
  const start = new Date(when.replace(' ', 'T') + ':00Z');
  if (Number.isNaN(start.getTime())) return {};
  const mins = Number(minutes);
  if (!Number.isInteger(mins) || mins <= 0) return {};
  const attendees = people.split(',').map((p) => p.trim()).filter(Boolean);
  if (attendees.length === 0) return { refusal: { title, reason: MISSING_ATTENDEES } };
  return { request: { title, start, minutes: mins, attendees } };
}

// Parses a request line like "Team sync | 2026-01-15 14:00 | 30 | ana, bruno".
// Returns { title, start, minutes, attendees } or null when the line is not a valid request
// (including a request with no attendees).
export function parseRequest(line) {
  return parseLine(line).request ?? null;
}

// Returns { requests, refusals }. `refusals` lists requests refused for missing attendees as
// { line, title, reason }, with `line` counted from 1. Other invalid lines are skipped silently.
export function parseRequestsDetailed(text) {
  const requests = [];
  const refusals = [];
  String(text).split('\n').forEach((raw, i) => {
    const { request, refusal } = parseLine(raw);
    if (request) requests.push(request);
    else if (refusal) refusals.push({ line: i + 1, ...refusal });
  });
  return { requests, refusals };
}

export function parseRequests(text) {
  return parseRequestsDetailed(text).requests;
}
