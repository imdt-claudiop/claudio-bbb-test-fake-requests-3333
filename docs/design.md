# Design notes

- `parse.js` turns text into request objects. Bad lines are skipped, never fatal.
  `validateRequest` checks every field and returns all errors (in Portuguese) for a line;
  `parseRequestsDetailed` returns the valid requests plus the errors with 1-based line numbers.
  The CLI prints them on stderr as `linha N: ...`.
- `schedule.js` holds the conflict rules: two requests conflict when they overlap in time and share
  at least one attendee.
- `format.js` is presentation only.
- The CLI exit code is part of the contract: 0 without conflicts, 1 with conflicts, 2 on usage error.
