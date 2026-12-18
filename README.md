# fake-requests

A small library and command line tool that reads fake meeting requests and reports scheduling
conflicts. It exists as a test fixture for an automation project: the code is real and tested, the
requests are not.

## Request format

One request per line, fields separated by `|`:

```
Team sync | 2026-01-15 14:00 | 30 | ana, bruno
```

title, start time (UTC), duration in minutes, and a comma separated list of attendees (optional).

Rules: the title cannot be empty; the date must be a real `YYYY-MM-DD HH:MM`; the duration is whole
minutes (digits only) greater than zero; attendee names may contain letters, digits, spaces and
`. _ ' @ -`, with no empty items; at most 4 fields. Invalid lines are skipped and reported on stderr
as `linha N: <mensagem em português>`; this does not change the exit code.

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
