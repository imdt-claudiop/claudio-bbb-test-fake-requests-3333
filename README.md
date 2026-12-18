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

Prints every request and every conflict. Exits with 1 when there is at least one conflict.

## Development

```
npm ci
npm run lint
npm test
```

## Contributing

Run the checks described in [Development](#development) locally before opening a pull request. They are the same ones the CI runs (Node 22).

To open a pull request:

1. Create a branch from the target branch.
2. Make small, focused commits.
3. Push the branch and open a pull request against the target branch.
4. Wait for the `ci` check to pass: it runs lint and tests on every pull request.
