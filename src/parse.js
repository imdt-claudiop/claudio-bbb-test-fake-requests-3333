// Parses a request line like "Team sync | 2026-01-15 14:00 | 30 | ana, bruno".
// Returns { title, start, minutes, attendees } or null when the line is not a request.
// A well-formed request without attendees is refused too: it returns null and reports
// "missing attendee" through the optional onReject callback. Only a function is used as the
// callback, so both exports keep working as Array.map callbacks (whose 2nd argument is the index).
export function parseRequest(line, onReject) {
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
    if (typeof onReject === 'function') onReject('missing attendee');
    return null;
  }
  return { title, start, minutes: mins, attendees };
}

// onReject(message) is called as "line N: <reason>" for each refused request (N is 1-based).
export function parseRequests(text, onReject) {
  const report = typeof onReject === 'function' ? onReject : () => {};
  return String(text)
    .split('\n')
    .map((line, i) => parseRequest(line, (reason) => report(`line ${i + 1}: ${reason}`)))
    .filter(Boolean);
}
