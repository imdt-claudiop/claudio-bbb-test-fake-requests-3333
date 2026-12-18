# Design notes

- `parse.js` turns text into request objects. Bad lines are skipped silently, never fatal. A request without attendees is rejected and reported with its line number: it must name at least one participant.
- `schedule.js` holds the conflict rules: two requests conflict when they overlap in time and share
  at least one attendee.
- `format.js` is presentation only.
- The CLI exit code is part of the contract: 0 without conflicts, 1 with conflicts, 2 on usage error.
- Requests rejected for having no attendees are printed to stderr by the CLI and do not change the exit code.
