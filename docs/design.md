# Design notes

- `parse.js` turns text into request objects and requires at least one attendee per request.
  The CLI reports otherwise valid requests with no attendees on stderr, using the original line
  number. Other invalid lines are skipped silently.
- `schedule.js` holds the conflict rules: two requests conflict when they overlap in time and share
  at least one attendee.
- `format.js` is presentation only.
- The CLI exit code is part of the contract: 0 without conflicts, 1 with conflicts, 2 on usage error.
