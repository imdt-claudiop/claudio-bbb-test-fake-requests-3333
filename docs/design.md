# Design notes

- `parse.js` turns text into request objects. Bad lines are skipped, never fatal.
  For requests without attendees, the CLI reports the line number and reason on stderr.
- `schedule.js` holds the conflict rules: two requests conflict when they overlap in time and share
  at least one attendee.
- `format.js` is presentation only.
- The CLI exit code is part of the contract: 0 without conflicts, 1 with conflicts, 2 on usage error.
