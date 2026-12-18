// Finds requests that overlap in time and share at least one attendee.
export function conflicts(requests) {
  const out = [];
  for (let i = 0; i < requests.length; i++) {
    for (let j = i + 1; j < requests.length; j++) {
      const a = requests[i];
      const b = requests[j];
      if (!overlaps(a, b)) continue;
      const shared = a.attendees.filter((x) => b.attendees.includes(x));
      if (shared.length > 0) out.push({ a: a.title, b: b.title, shared });
    }
  }
  return out;
}

export function overlaps(a, b) {
  const aEnd = a.start.getTime() + a.minutes * 60000;
  const bEnd = b.start.getTime() + b.minutes * 60000;
  return a.start.getTime() < bEnd && b.start.getTime() < aEnd;
}

// Free attendees for a slot: everyone in `people` with no request overlapping it.
// Known gap: a request with no attendees is treated as blocking nobody. parse.js now rejects such requests, so this only applies to requests built without it.
export function freeAttendees(requests, slot, people) {
  const busy = new Set();
  for (const r of requests) {
    if (overlaps(r, slot)) r.attendees.forEach((x) => busy.add(x));
  }
  return people.filter((p) => !busy.has(p));
}
