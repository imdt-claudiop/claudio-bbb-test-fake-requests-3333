# Design notes

- `parse.js` turns text into request objects. Bad lines are skipped, never fatal. Requests
  with a valid date and duration but no attendees are rejected with a line-numbered
  message on stderr. Blank lines, short lines, and lines with an invalid date or duration
  are skipped silently.
- `schedule.js` holds the conflict rules: two requests conflict when they overlap in time and share
  at least one attendee.
- `format.js` is presentation only.
- The CLI exit code is part of the contract: 0 without conflicts, 1 with conflicts, 2 on usage error.
  Requests rejected for missing attendees are excluded from stdout and do not affect the exit
  code. A file containing only such requests produces empty stdout and exits with 0.
