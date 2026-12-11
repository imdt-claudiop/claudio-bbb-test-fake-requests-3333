# Design notes

- `parse.js` turns text into request objects and ignores lines that are not requests. A request
  without attendees raises a `ParseError`. In a batch, `parseRequests` throws the first error
  with its 1-based line number, and `collectRequests` returns valid requests alongside all
  diagnostics with their line numbers.
- `schedule.js` holds the conflict rules: two requests conflict when they overlap in time and share
  at least one attendee.
- `format.js` is presentation only.
- The CLI exits with 0 for clean input without conflicts, 1 for conflicts only, and 2 for usage
  or input errors, including file read failures and requests without attendees. When input
  errors and conflicts coexist, status 2 takes precedence.
