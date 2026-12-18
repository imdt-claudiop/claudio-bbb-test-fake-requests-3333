# fake-requests

A small library and command line tool that reads fake meeting requests and reports scheduling
conflicts. It exists as a test fixture for an automation project: the code is real and tested, the
requests are not.

## Request format

One request per line, fields separated by `|`:

```
Team sync | 2026-01-15 14:00 | 30 | ana, bruno
```

title, start time (UTC), duration in minutes, and a comma separated list of attendees (at least one is required).

## Usage

```
npx fake-requests requests.txt
```

Prints every request and every conflict. Exits with 1 when there is at least one conflict. Lines that are not requests are skipped silently. A request with no attendees is rejected and reported on stderr as `line N: reason`.

## Development

```
npm ci
npm run lint
npm test
```
