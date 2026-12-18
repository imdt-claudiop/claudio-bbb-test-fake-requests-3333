# Design notes

- `parse.js` turns text into request objects. Bad lines are skipped, never fatal.
  A request with no attendees is also skipped: `parseRequests` drops it silently, and
  `parseRequestsWithErrors` returns `{ requests, errors }` so the CLI can print each error to stderr as
  `line <n>: missing attendee (request "<title>" has no attendees)`.
- `schedule.js` holds the conflict rules: two requests conflict when they overlap in time and share
  at least one attendee.
- `format.js` is presentation only.
- The CLI exit code is part of the contract: 0 without conflicts, 1 with conflicts, 2 on usage error.
  Rejected lines do not change the exit code.
