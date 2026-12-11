const MISSING_ATTENDEES = Symbol('missing attendees');

// Parses a request line like "Team sync | 2026-01-15 14:00 | 30 | ana, bruno".
function parseLine(line) {
  const parts = String(line).split('|').map((p) => p.trim());
  if (parts.length < 3) return null;
  const [title, when, minutes, people = ''] = parts;
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(when)) return null;
  const start = new Date(when.replace(' ', 'T') + ':00Z');
  if (Number.isNaN(start.getTime())) return null;
  const mins = Number(minutes);
  if (!Number.isInteger(mins) || mins <= 0) return null;
  const attendees = people.split(',').map((p) => p.trim()).filter(Boolean);
  if (attendees.length === 0) return MISSING_ATTENDEES;
  return { title, start, minutes: mins, attendees };
}

// Returns a request object or null for an invalid line.
export function parseRequest(line) {
  const result = parseLine(line);
  return result === MISSING_ATTENDEES ? null : result;
}

// Reports missing attendees in errors and silently skips other invalid lines.
export function parseRequestsDetailed(text) {
  const requests = [];
  const errors = [];
  for (const [index, line] of String(text).split('\n').entries()) {
    const result = parseLine(line);
    if (result === MISSING_ATTENDEES) {
      errors.push({
        line: index + 1,
        message: 'missing attendees: at least one participant is required',
      });
    } else if (result !== null) {
      requests.push(result);
    }
  }
  return { requests, errors };
}

export function parseRequests(text) {
  return parseRequestsDetailed(text).requests;
}
