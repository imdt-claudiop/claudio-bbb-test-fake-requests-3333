// Parses a request line like "Team sync | 2026-01-15 14:00 | 30 | ana, bruno".
// Only the date and the duration are validated; their error messages are in Portuguese.
// Returns { ok: true, erros: [], request } or { ok: false, erros: [string, ...] }.
// A line with fewer than 3 fields is dropped silently: ok false with no errors.
export function validateRequest(line) {
  const parts = String(line).split('|').map((p) => p.trim());
  if (parts.length < 3) {
    return { ok: false, erros: [] };
  }
  const [title, when, minutes, people = ''] = parts;
  const erros = [];

  let start = null;
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(when)) {
    erros.push(`data deve estar no formato AAAA-MM-DD HH:MM, recebido '${when}'`);
  } else {
    const iso = `${when.replace(' ', 'T')}:00.000Z`;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime()) || d.toISOString() !== iso) {
      erros.push(`data ou hora inexistente: '${when}'`);
    } else {
      start = d;
    }
  }

  let mins = null;
  if (!/^\d+$/.test(minutes)) {
    erros.push(`duração deve conter apenas dígitos (minutos inteiros), recebido '${minutes}'`);
  } else if (Number(minutes) <= 0) {
    erros.push(`duração deve ser maior que zero, recebido '${minutes}'`);
  } else {
    mins = Number(minutes);
  }

  const attendees = people.split(',').map((a) => a.trim()).filter(Boolean);

  if (erros.length) return { ok: false, erros };
  return { ok: true, erros: [], request: { title, start, minutes: mins, attendees } };
}

// Returns { title, start, minutes, attendees } or null when the line is not a valid request.
export function parseRequest(line) {
  const r = validateRequest(line);
  return r.ok ? r.request : null;
}

// Blank lines are ignored. Returns { requests, erros: [{ linha (1-based), mensagens }] }.
export function parseRequestsDetailed(text) {
  const requests = [];
  const erros = [];
  String(text).split('\n').forEach((line, i) => {
    if (line.trim() === '') return;
    const r = validateRequest(line);
    if (r.ok) requests.push(r.request);
    else if (r.erros.length) erros.push({ linha: i + 1, mensagens: r.erros });
  });
  return { requests, erros };
}

export function parseRequests(text) {
  return parseRequestsDetailed(text).requests;
}
