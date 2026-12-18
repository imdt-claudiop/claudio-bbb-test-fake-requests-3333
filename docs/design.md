# Design notes

- `parse.js` turns text into request objects. Bad lines are nonfatal and are skipped by `parseRequests`.
  `validateRequest` reports field errors for a single line, and `parseRequestsDetailed` reports
  errors with 1-based line numbers. Blank lines count toward line numbers and produce no errors.
- `schedule.js` holds the conflict rules: two requests conflict when they overlap in time and share
  at least one attendee.
- `format.js` is presentation only.
- The CLI exit code is part of the contract: 0 without conflicts, 1 with conflicts, 2 on usage error.
