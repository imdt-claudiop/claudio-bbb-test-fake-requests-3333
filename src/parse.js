// Parses a request line like "Team sync | 2026-01-15 14:00 | 30 | ana, bruno".
// Returns { title, start, minutes, attendees } or null when the line is not a request.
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
    if (typeof onReject === 'function') {
      onReject('missing attendees: provide at least one name in the fourth field');
    }
    return null;
  }
  return { title, start, minutes: mins, attendees };
}

export function parseRequests(text, onReject) {
  const requests = [];
  const lines = String(text).split('\n');
  for (const [index, line] of lines.entries()) {
    const request = parseRequest(line, (message) => {
      if (typeof onReject === 'function') onReject(index + 1, message);
    });
    if (request) requests.push(request);
  }
  return requests;
}
