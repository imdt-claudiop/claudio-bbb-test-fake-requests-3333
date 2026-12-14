# Design notes

- `parse.js` turns text into request objects. Bad lines are skipped, never fatal. A request needs at
  least one attendee: a request without one is refused (`parseRequestsDetailed` lists it with its line
  number and the reason `missing attendees`) and the CLI reports it on stderr, still without failing.
- `schedule.js` holds the conflict rules: two requests conflict when they overlap in time and share
  at least one attendee.
- `format.js` is presentation only.
- The CLI exit code is part of the contract: 0 without conflicts, 1 with conflicts, 2 on usage error.
