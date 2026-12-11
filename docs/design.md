# Design notes

- `parse.js` turns text into request objects. When reading multiple lines, it skips invalid ones.
  A request without attendees raises an error with code `MISSING_ATTENDEES` in `parseRequest`. The
  batch parser reports that error on standard error and continues. Unexpected errors propagate.
- `schedule.js` holds the conflict rules: two requests conflict when they overlap in time and share
  at least one attendee.
- `format.js` is presentation only.
- The CLI exit code is part of the contract: 0 without conflicts, 1 with conflicts, 2 on usage error.
  Rejected requests do not affect the exit code. If every request is rejected, the CLI still exits
  with 0. Check standard error for warnings.
