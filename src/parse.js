// Parses a request line like "Team sync | 2026-01-15 14:00 | 30 | ana, bruno".
// Returns { title, start, minutes, attendees }, null when the line is junk or blank, or
// { error } when the line is a valid request but has no attendees.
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
  if (attendees.length === 0) return { error: `missing attendee: ${title}` };
  return { title, start, minutes: mins, attendees };
}

// Returns { requests, errors }. Junk and blank lines are ignored; refused lines are reported
// in errors as { line, title, message } (line is 1-based).
export function parseRequests(text) {
  const requests = [];
  const errors = [];
  String(text).split('\n').forEach((raw, i) => {
    const r = parseRequest(raw);
    if (r === null) return;
    if ('error' in r) {
      errors.push({ line: i + 1, title: raw.split('|')[0].trim(), message: r.error });
    } else {
      requests.push(r);
    }
  });
  return { requests, errors };
}
