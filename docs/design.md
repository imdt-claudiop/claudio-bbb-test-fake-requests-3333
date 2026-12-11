# Design notes

- `parse.js` turns text into request objects. Malformed lines are skipped. A request
  without attendees is refused with an error.
- `schedule.js` holds the conflict rules: two requests conflict when they overlap in time and share
  at least one attendee.
- `format.js` is presentation only.
- The CLI exit code is part of the contract: 0 without conflicts, 1 with conflicts,
  2 on usage error or when a request without attendees is found while reading the file.
