# Design notes

- `parse.js` turns text into request objects. Bad lines are skipped, never fatal. A well-formed request without attendees is refused here too,
  with a `missing attendee` message. `parseRequests` adds the line number when it reads several
  lines (`line N: missing attendee`); the CLI prints it to stderr.
- `schedule.js` holds the conflict rules: two requests conflict when they overlap in time and share
  at least one attendee.
- `format.js` is presentation only.
- The CLI exit code is part of the contract: 0 without conflicts, 1 with conflicts, 2 on usage error.
