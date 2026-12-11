# Design notes

- `parse.js` turns text into request objects. Bad lines are skipped, never fatal.
  The CLI reports requests rejected for missing attendees on stderr with their line numbers.
- `schedule.js` holds the conflict rules: two requests conflict when they overlap in time and share
  at least one attendee.
- `format.js` is presentation only.
- The CLI exit code is part of the contract: 0 without conflicts, 1 with conflicts, 2 on usage error.
  Rejected requests do not affect the exit code. A file containing only rejected requests exits
  with 0 and produces no stdout.
