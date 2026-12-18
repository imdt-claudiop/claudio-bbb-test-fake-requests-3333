// Parses a request line like "Team sync | 2026-01-15 14:00 | 30 | ana, bruno".
// Returns { request } for a valid line, or { reason, title? } when it is refused.
// A line that is valid except for a missing attendee list is refused with the reason
// 'missing attendees' (and its title), so callers can tell it apart from other bad lines.
export function readRequest(line) {
  const invalid = { reason: 'invalid request' };
  const parts = String(line).split('|').map((p) => p.trim());
  if (parts.length < 3) return invalid;
  const [title, when, minutes, people = ''] = parts;
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(when)) return invalid;
  const start = new Date(when.replace(' ', 'T') + ':00Z');
  if (Number.isNaN(start.getTime())) return invalid;
  const mins = Number(minutes);
  if (!Number.isInteger(mins) || mins <= 0) return invalid;
  const attendees = people.split(',').map((p) => p.trim()).filter(Boolean);
  if (attendees.length === 0) return { reason: 'missing attendees', title };
  return { request: { title, start, minutes: mins, attendees } };
}

// Returns { title, start, minutes, attendees } or null when the line is not a request.
export function parseRequest(line) {
  return readRequest(line).request ?? null;
}

// Parses every line and skips the bad ones. `onReject(lineNumber, line, reason, title)` is called
// only for lines refused because they have no attendees; other bad lines are skipped silently.
export function parseRequests(text, onReject) {
  const out = [];
  String(text).split('\n').forEach((line, i) => {
    const r = readRequest(line);
    if (r.request) out.push(r.request);
    else if (r.reason === 'missing attendees' && typeof onReject === 'function') onReject(i + 1, line, r.reason, r.title);
  });
  return out;
}
