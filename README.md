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

At least one attendee is required. A request without attendees is refused and skipped, and the CLI
prints a message such as `line 3: rejected "Solo": no attendees (at least one is required)` on
stderr. Refused requests do not change the exit code. The library follows the same rule: `parseRequest` returns `null` and `parseRequests` drops a request without attendees, while `parseRequestsDetailed` also lists the refusals.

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
