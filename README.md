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

## Usage

```
npx fake-requests requests.txt
```

Prints valid requests and their conflicts. Each request must include at least one attendee.
For each request without attendees, the CLI prints the line number and a message on stderr,
then continues processing the file. Exits with 1 when there is at least one conflict.

## Development

```
npm ci
npm run lint
npm test
```
