// Parses a request line like "Team sync | 2026-01-15 14:00 | 30 | ana, bruno".
function parseRequestResult(line) {
  const parts = String(line).split('|').map((p) => p.trim());
  if (parts.length < 3) return null;
  const [title, when, minutes, people = ''] = parts;
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(when)) return null;
  const start = new Date(when.replace(' ', 'T') + ':00Z');
  if (Number.isNaN(start.getTime())) return null;
  const mins = Number(minutes);
  if (!Number.isInteger(mins) || mins <= 0) return null;
  const attendees = people.split(',').map((p) => p.trim()).filter(Boolean);
  if (!attendees.length) return { error: `missing attendees (${title})` };
  return { request: { title, start, minutes: mins, attendees } };
}

// Returns a request or null when the line is invalid.
export function parseRequest(line) {
  return parseRequestResult(line)?.request ?? null;
}

export function parseRequests(text) {
  return parseRequestsWithErrors(text).requests;
}

export function parseRequestsWithErrors(text) {
  const requests = [];
  const errors = [];
  for (const [index, line] of String(text).split('\n').entries()) {
    const result = parseRequestResult(line);
    if (!result) continue;
    if (result.request) {
      requests.push(result.request);
    } else {
      errors.push({ line: index + 1, message: result.error });
    }
  }
  return { requests, errors };
}
