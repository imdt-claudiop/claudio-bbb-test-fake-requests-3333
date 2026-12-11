// Parses a request line like "Team sync | 2026-01-15 14:00 | 30 | ana, bruno".
// Returns { title, start, minutes, attendees } or null when the line is not a request.
export function parseRequest(line) {
  return classifyLine(line)?.request ?? null;
}

function classifyLine(line) {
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
    return { error: `"${title}": missing attendees: a request needs at least one attendee` };
  }
  return { request: { title, start, minutes: mins, attendees } };
}

export function parseRequests(text) {
  return String(text).split('\n').map(parseRequest).filter(Boolean);
}

export function parseRequestsDetailed(text) {
  const requests = [];
  const errors = [];
  const lines = String(text).split('\n');
  for (const [index, line] of lines.entries()) {
    const result = classifyLine(line);
    if (!result) continue;
    if (result.error) {
      errors.push({ line: index + 1, message: result.error });
    } else {
      requests.push(result.request);
    }
  }
  return { requests, errors };
}
