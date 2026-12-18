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

## How to contribute

Before opening a PR, run the checks in [Development](#development); they are the same ones the CI runs (Node 22). `npm test` runs the tests in `test/` with the Node test runner.

To open a PR:

1. Create a branch from `main`.
2. Commit your change and push the branch.
3. Open a PR against `main`.
