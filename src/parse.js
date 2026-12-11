export class MissingAttendeesError extends Error {
  constructor(title) {
    super(`Request "${title}" has no attendees: add at least one participant`);
    this.name = 'MissingAttendeesError';
  }
}

// Parses a request line like "Team sync | 2026-01-15 14:00 | 30 | ana, bruno".
// Returns { title, start, minutes, attendees } or null when the line is not a request.
// Throws MissingAttendeesError when an otherwise valid request has no attendees.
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
  if (attendees.length === 0) throw new MissingAttendeesError(title);
  return { title, start, minutes: mins, attendees };
}

export function parseRequests(text, { onError } = {}) {
  const requests = [];
  for (const [index, line] of String(text).split('\n').entries()) {
    try {
      const request = parseRequest(line);
      if (request) requests.push(request);
    } catch (error) {
      if (!(error instanceof MissingAttendeesError)) throw error;
      onError?.(error, line, index + 1);
    }
  }
  return requests;
}
