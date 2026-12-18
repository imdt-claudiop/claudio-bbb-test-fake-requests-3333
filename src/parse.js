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
  if (attendees.length === 0) {
    return { error: { title, message: 'no attendees (at least one is required)' } };
  }
  return { request: { title, start, minutes: mins, attendees } };
}

// Returns a request, or null if the line is invalid or has no attendees.
export function parseRequest(line) {
  return parseLine(line)?.request ?? null;
}

export function parseRequests(text) {
  return String(text).split('\n').map(parseRequest).filter(Boolean);
}

// Returns valid requests and missing-attendee errors with one-based line numbers.
export function parseRequestsDetailed(text) {
  const requests = [];
  const errors = [];

  String(text).split('\n').forEach((line, index) => {
    const result = parseLine(line);
    if (result?.request) requests.push(result.request);
    if (result?.error) errors.push({ line: index + 1, ...result.error });
  });

  return { requests, errors };
}
