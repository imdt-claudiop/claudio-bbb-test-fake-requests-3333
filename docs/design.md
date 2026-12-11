# Design notes

- `parse.js` turns text into request objects. Invalid lines are skipped. A request without
  attendees is rejected during parsing. Both parser functions accept an optional error callback
  for this case, which the CLI uses to write the diagnostic to stderr.
- `schedule.js` holds the conflict rules: two requests conflict when they overlap in time and share
  at least one attendee.
- `format.js` is presentation only.
- The CLI exit code is part of the contract: 0 without conflicts, 1 with conflicts, 2 on usage error.
