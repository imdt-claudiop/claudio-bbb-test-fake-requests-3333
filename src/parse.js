// Parses a request line like "Team sync | 2026-01-15 14:00 | 30 | ana, bruno".
// Returns { title, start, minutes, attendees } or null when the line is not a request.
export function parseRequest(line) {
  const parts = String(line).split('|').map((p) => p.trim());
  if (parts.length < 3) return null;
  const [title, when, minutes, people = ''] = parts;
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(when)) return null;
  const start = new Date(when.replace(' ', 'T') + ':00Z');
  if (Number.isNaN(start.getTime())) return null;
  const mins = Number(minutes);
  if (!Number.isInteger(mins) || mins <= 0) return null;
  const attendees = people.split(',').map((p) => p.trim()).filter(Boolean);
  return { title, start, minutes: mins, attendees };
}

export function parseRequests(text) {
  return String(text).split('\n').map(parseRequest).filter(Boolean);
}

// Like parseRequests, but a request with no attendees is rejected and reported instead of accepted.
// Returns { requests, errors }, where each error is { line, message } with a 1-based line number.
// Blank lines and lines that are not requests at all are skipped silently, as in parseRequests.
export function parseRequestsWithErrors(text) {
  const requests = [];
  const errors = [];
  String(text).split('\n').forEach((raw, i) => {
    const request = parseRequest(raw);
    if (!request) return;
    if (request.attendees.length === 0) {
      const line = i + 1;
      errors.push({ line, message: `line ${line}: missing attendee (request "${request.title}" has no attendees)` });
      return;
    }
    requests.push(request);
  });
  return { requests, errors };
}
