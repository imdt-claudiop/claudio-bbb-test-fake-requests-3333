# fake-requests

A small library and command line tool that reads fake meeting requests and reports scheduling
conflicts. It exists as a test fixture for an automation project: the code is real and tested, the
requests are not.

## Request format

One request per line, fields separated by `|`:

```
Team sync | 2026-01-15 14:00 | 30 | ana, bruno
```

Each line has three required fields and an optional fourth field:

1. A non-empty meeting title.
2. A valid calendar date and time in UTC, written as `YYYY-MM-DD HH:MM`.
3. A positive duration in minutes, written using digits only.
4. An optional comma-separated list of attendee names. Omit the field or leave it blank for
   no attendees. Each entry in a non-empty list must have a name.

When using the parser as a library, call `validateRequest(line)` for one line or
`parseRequestsDetailed(text)` for a file's contents. Both report errors in Portuguese, and
`parseRequestsDetailed` includes the 1-based line number for each invalid request.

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
