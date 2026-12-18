# fake-requests

A small library and command line tool that reads fake meeting requests and reports scheduling
conflicts. It exists as a test fixture for an automation project: the code is real and tested, the
requests are not.

## Request format

One request per line, fields separated by `|`:

```
Team sync | 2026-01-15 14:00 | 30 | ana, bruno
```

title, start time (UTC), duration in minutes, and a comma-separated list with at least one attendee.

## Usage

```
npx fake-requests requests.txt
```

Prints every valid request and every conflict. For a request with missing attendees, it prints
the line number and title to stderr. Exits with 1 when there is at least one conflict.

## Development

```
npm ci
npm run lint
npm test
```
