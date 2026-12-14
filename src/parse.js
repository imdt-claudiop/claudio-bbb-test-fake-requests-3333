export const MISSING_ATTENDEE = 'missing attendee: a request needs at least one attendee';

// Parses a request line like "Team sync | 2026-01-15 14:00 | 30 | ana, bruno".
// Returns { request } for a valid request, { error } for a request whose attendee list is
// missing or empty, and { request: null } for any other line that is not a request.
export function parseRequestDetailed(line) {
  const parts = String(line).split('|').map((p) => p.trim());
  if (parts.length < 3) return { request: null };
  const [title, when, minutes, people = ''] = parts;
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(when)) return { request: null };
  const start = new Date(when.replace(' ', 'T') + ':00Z');
  if (Number.isNaN(start.getTime())) return { request: null };
  const mins = Number(minutes);
  if (!Number.isInteger(mins) || mins <= 0) return { request: null };
  const attendees = people.split(',').map((p) => p.trim()).filter(Boolean);
  if (attendees.length === 0) return { error: MISSING_ATTENDEE };
  return { request: { title, start, minutes: mins, attendees } };
}

// Returns { title, start, minutes, attendees }, or null when the line is not a request or is a
// request without attendees (use parseRequestsWithErrors to get the reason).
export function parseRequest(line) {
  return parseRequestDetailed(line).request ?? null;
}

// Returns the valid requests plus { line, error } for each request rejected for a missing
// attendee list. `line` is 1-based and counts blank lines.
export function parseRequestsWithErrors(text) {
  const requests = [];
  const errors = [];
  String(text).split('\n').forEach((raw, i) => {
    const { request, error } = parseRequestDetailed(raw);
    if (request) requests.push(request);
    else if (error) errors.push({ line: i + 1, error });
  });
  return { requests, errors };
}

// Returns only the valid requests. Requests without attendees are left out; parseRequestsWithErrors
// reports them with their line number.
export function parseRequests(text) {
  return parseRequestsWithErrors(text).requests;
}
