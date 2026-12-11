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
attendees. At least one attendee is required.

## Usage

```
npx fake-requests requests.txt
```

The CLI prints valid requests and conflicts to stdout. It rejects requests without attendees and
reports their line numbers on stderr.

The CLI exits with 1 if there is a conflict, 0 if there are no conflicts, and 2 on a usage error.
A file containing only rejected requests exits with 0 and produces no stdout.

## Development

```
npm ci
npm run lint
npm test
```
