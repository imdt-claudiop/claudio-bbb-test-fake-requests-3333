# Design notes

- `parseRequest` returns a request object or `null` for a malformed line. It throws
  `MissingAttendeesError` when an otherwise valid request has no attendees.
- `parseRequests` skips invalid lines and reports missing attendees through the optional
  `onError(error, line)` callback. The CLI uses this callback to print the error to stderr.
- `schedule.js` holds the conflict rules: two requests conflict when they overlap in time and share
  at least one attendee.
- `format.js` is presentation only.
- The CLI exit code is part of the contract: 0 without conflicts, 1 with conflicts, 2 on usage error.
  Requests without attendees are reported on stderr and do not change the exit code.
