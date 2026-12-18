# Design notes

- `parse.js` turns text into request objects. Invalid lines are skipped. The CLI reports
  missing attendees to stderr with the line number and request title. Blank lines and other invalid
  lines are skipped silently.
- `schedule.js` holds the conflict rules: two requests conflict when they overlap in time and share
  at least one attendee.
- `format.js` is presentation only.
- The CLI exit code is part of the contract: 0 without conflicts, 1 with conflicts, 2 on usage error.
  Requests rejected for missing attendees are reported on stderr and do not affect the exit code.
