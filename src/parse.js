export class ParseError extends Error {
  constructor(message, line) {
    super(message);
    this.name = 'ParseError';
    this.line = line;
  }
}

// Parses a request line like "Team sync | 2026-01-15 14:00 | 30 | ana, bruno".
// Returns { title, start, minutes, attendees } or null when the line is not a request.
// Throws ParseError when an otherwise valid request has no attendees.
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
  if (attendees.length === 0) {
    throw new ParseError(`request "${title}" has no attendees (at least one is required)`);
  }
  return { title, start, minutes: mins, attendees };
}

export function parseRequests(text) {
  const { requests, errors } = collectRequests(text);
  if (errors.length > 0) {
    const { line, message } = errors[0];
    throw new ParseError(message, line);
  }
  return requests;
}

export function collectRequests(text) {
  const requests = [];
  const errors = [];
  const lines = String(text).split('\n');
  for (const [index, line] of lines.entries()) {
    try {
      const request = parseRequest(line);
      if (request) requests.push(request);
    } catch (error) {
      if (!(error instanceof ParseError)) throw error;
      errors.push({ line: index + 1, message: error.message });
    }
  }
  return { requests, errors };
}
