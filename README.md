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

A request without any attendee is rejected: the CLI skips it and prints
`line <n>: missing attendee (request "<title>" has no attendees)` to stderr. The other lines are still
processed, and the exit code is not affected. As a library, `parseRequests` silently drops such a
request, and `parseRequestsWithErrors` returns it as an error in `errors`.

## Usage

```
npx fake-requests requests.txt
```

Prints every request and every conflict. Exits with 1 when there is at least one conflict.

## Development

```
npm ci
npm run lint
npm test
```
