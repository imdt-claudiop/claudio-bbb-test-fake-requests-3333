// Formats a request for the terminal.
export function formatRequest(r) {
  const hh = String(r.start.getUTCHours()).padStart(2, '0');
  const mm = String(r.start.getUTCMinutes()).padStart(2, '0');
  const day = r.start.toISOString().slice(0, 10);
  const who = r.attendees.length ? r.attendees.join(', ') : 'nobody';
  return `${day} ${hh}:${mm} (${r.minutes} min) ${r.title} - ${who}`;
}

export function formatConflict(c) {
  return `conflict: "${c.a}" x "${c.b}" (${c.shared.join(', ')})`;
}
