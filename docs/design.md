# Design notes

- `parse.js` turns text into request objects. Bad lines are skipped, never fatal, but each one is reported with its line number and reason. A request with no attendees is invalid: it must name at least one participant.
- `schedule.js` holds the conflict rules: two requests conflict when they overlap in time and share
  at least one attendee.
- `format.js` is presentation only.
- The CLI exit code is part of the contract: 0 without conflicts, 1 with conflicts, 2 on usage error.
- Rejected lines are printed to stderr by the CLI and do not change the exit code.
