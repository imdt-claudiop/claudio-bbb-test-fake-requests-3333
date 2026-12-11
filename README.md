# fake-requests

A small library and command line tool that reads fake meeting requests and reports scheduling
conflicts. It exists as a test fixture for an automation project: the code is real and tested, the
requests are not.

## Request format

One request per line, fields separated by `|`:

```
Team sync | 2026-01-15 14:00 | 30 | ana, bruno
```

The fields are title, start time (UTC), duration in minutes, and a comma-separated list of
attendees. Each request must have at least one attendee.
Lines with an invalid date or duration are ignored, and the missing-attendee error applies to
otherwise valid requests.

## Usage

```
npx fake-requests requests.txt
```

The CLI prints valid requests and their conflicts to stdout. It reports each request without
attendees to stderr with its input line number, for example
`error: line 2: request "Team sync" has no attendees (at least one is required)`.

It exits with 0 for clean input without conflicts, 1 for conflicts only, and 2 for usage or
input errors, including unreadable files and requests without attendees. If there are both
input errors and conflicts, the exit status is 2.

## Development

```
npm ci
npm run lint
npm test
```
