# fake-requests

A small library and command line tool that reads fake meeting requests and reports scheduling
conflicts. It exists as a test fixture for an automation project: the code is real and tested, the
requests are not.

## Request format

One request per line, fields separated by `|`:

```
Team sync | 2026-01-15 14:00 | 30 | ana, bruno
```

title, start time (UTC), duration in minutes, and a comma separated list of attendees.

Attendees are required. A request without any is refused when it is read: it is left out of the
list of requests, so it no longer appears on stdout (which keeps its format for the accepted
requests), and the CLI prints `line N: missing attendee` to stderr. The exit code depends only on
conflicts between the accepted requests.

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
