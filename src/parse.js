// Parses a request line like "Team sync | 2026-01-15 14:00 | 30 | ana, bruno".
// Returns { request } for a valid line, or { error } with a message saying what is wrong.
export function parseLine(line) {
  const parts = String(line).split('|').map((p) => p.trim());
  if (parts.length < 3) return { error: 'not a request (expected: title | date time | minutes | attendees)' };
  const [title, when, minutes, people = ''] = parts;
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(when)) return { error: `invalid start time "${when}"` };
  const start = new Date(when.replace(' ', 'T') + ':00Z');
  if (Number.isNaN(start.getTime())) return { error: `invalid start time "${when}"` };
  const mins = Number(minutes);
  if (!Number.isInteger(mins) || mins <= 0) return { error: `invalid duration "${minutes}"` };
  const attendees = people.split(',').map((p) => p.trim()).filter(Boolean);
  if (attendees.length === 0) return { error: `request "${title}" has no attendees: at least one participant is required` };
  return { request: { title, start, minutes: mins, attendees } };
}

// Returns the request, or null when the line is not a valid request.
export function parseRequest(line) {
  return parseLine(line).request ?? null;
}

// Returns { requests, errors }. Blank lines are ignored; every other rejected line
// is reported as { line, message } (line is 1-based) instead of being dropped silently.
export function parseRequestsWithErrors(text) {
  const requests = [];
  const errors = [];
  String(text).split('\n').forEach((raw, i) => {
    if (raw.trim() === '') return;
    const { request, error } = parseLine(raw);
    if (request) requests.push(request);
    else errors.push({ line: i + 1, message: error });
  });
  return { requests, errors };
}

export function parseRequests(text) {
  return parseRequestsWithErrors(text).requests;
}
