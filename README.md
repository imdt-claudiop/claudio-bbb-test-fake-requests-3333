# fake-requests

A small library and command line tool that reads fake meeting requests and reports scheduling
conflicts. It exists as a test fixture for an automation project: the code is real and tested, the
requests are not.

## Request format

One request per line, fields separated by `|`:

```
Team sync | 2026-01-15 14:00 | 30 | ana, bruno
```

title, start time (UTC), duration in minutes, and a comma separated list of attendes.
The attendee list is required: a request without attendees is refused and skipped, and the CLI
reports it on stderr (`error: line 2: request "Sync" has no attendees (skipped)`). The exit code is
not affected by refused lines.

## Usage

```
npx fake-requests requests.txt
```

Prints every valid request and every conflict. Requests without attendees are refused and reported on stderr (see above). Exits with 1 when there is at least one conflict.

## Development

```
npm ci
npm run lint
npm test
```
