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

The CLI skips requests without attendees and reports the line number and reason on stderr.

## Usage

```
npx fake-requests requests.txt
```

Prints valid requests and conflicts. Exits with 0 without conflicts or 1 with conflicts.

## Development

```
npm ci
npm run lint
npm test
```
