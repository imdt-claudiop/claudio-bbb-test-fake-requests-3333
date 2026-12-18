// Validates a request line like "Team sync | 2026-01-15 14:00 | 30 | ana, bruno".
export function validateRequest(line) {
  const text = String(line).trim();
  if (text.includes('\n')) {
    return {
      ok: false,
      request: null,
      errors: ['Informe um único pedido de reunião por linha.'],
    };
  }

  const parts = text.split('|').map((part) => part.trim());
  if (parts.length < 3 || parts.length > 4) {
    return {
      ok: false,
      request: null,
      errors: ['O pedido deve ter de 3 a 4 campos separados por "|".'],
    };
  }

  const [title, when, duration, people = ''] = parts;
  const errors = [];
  if (!title) errors.push('O título da reunião é obrigatório.');

  const startTime = when.replace(' ', 'T');
  const start = new Date(startTime + ':00Z');
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(when)
    || Number.isNaN(start.getTime())
    || start.toISOString().slice(0, 16) !== startTime) {
    errors.push('Informe uma data e hora válidas no formato AAAA-MM-DD HH:MM (UTC).');
  }

  const minutes = Number(duration);
  if (!/^\d+$/.test(duration) || !Number.isInteger(minutes) || minutes <= 0) {
    errors.push('A duração em minutos deve conter apenas dígitos e ser maior que zero.');
  }

  const attendees = people ? people.split(',').map((name) => name.trim()) : [];
  if (attendees.includes('')) errors.push('A lista de participantes não pode conter nomes vazios.');

  if (errors.length) return { ok: false, request: null, errors };
  return { ok: true, request: { title, start, minutes, attendees }, errors };
}

export function parseRequest(line) {
  return validateRequest(line).request;
}

export function parseRequests(text) {
  return parseRequestsDetailed(text).requests;
}

export function parseRequestsDetailed(text) {
  const requests = [];
  const errors = [];
  const lines = String(text).split('\n');
  for (const [index, line] of lines.entries()) {
    if (!line.trim()) continue;
    const result = validateRequest(line);
    if (result.ok) {
      requests.push(result.request);
    } else {
      errors.push({ line: index + 1, messages: result.errors });
    }
  }
  return { requests, errors };
}
