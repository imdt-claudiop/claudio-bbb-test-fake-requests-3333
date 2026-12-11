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

At least one attendee is required; a request without attendees is refused with an error.

## Usage

```
npx fake-requests requests.txt
```

Prints every request and every conflict after reading the file. Exits with 1 when there is at
least one conflict. If any request lacks attendees, the command reports the error to stderr
and exits with 2 without printing any results, even when other lines are valid.

## Development

```
npm ci
npm run lint
npm test
```
