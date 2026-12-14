# Design notes

- `parse.js` turns text into request objects. Junk and blank lines are ignored. A valid request without attendees is refused at parse time with
  an error returned to the caller (`parseRequests` returns `{ requests, errors }`), never dropped silently.
- `schedule.js` holds the conflict rules: two requests conflict when they overlap in time and share
  at least one attendee.
- `format.js` is presentation only.
- The CLI exit code is part of the contract: 0 without conflicts, 1 with conflicts, 2 on usage error.
