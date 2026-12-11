// Parses a request line like "Team sync | 2026-01-15 14:00 | 30 | ana, bruno".
// Returns { title, start, minutes, attendees } or null when the line is not a request.
// Calls reportError, if provided, when a request has no attendees.
export function parseRequest(line, reportError) {
  const parts = String(line).split('|').map((p) => p.trim());
  if (parts.length < 3) return null;
  const [title, when, minutes, people = ''] = parts;
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(when)) return null;
  const start = new Date(when.replace(' ', 'T') + ':00Z');
  if (Number.isNaN(start.getTime())) return null;
  const mins = Number(minutes);
  if (!Number.isInteger(mins) || mins <= 0) return null;
  const attendees = people.split(',').map((p) => p.trim()).filter(Boolean);
  if (attendees.length === 0) {
    if (typeof reportError === 'function') reportError(`${title || 'Meeting request'}: at least one attendee is required.`);
    return null;
  }
  return { title, start, minutes: mins, attendees };
}

export function parseRequests(text, reportError) {
  return String(text).split('\n').map((line) => parseRequest(line, reportError)).filter(Boolean);
}
