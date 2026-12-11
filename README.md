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

Use Node.js 22 to run the same checks as CI.

```sh
npm ci
npm run lint
npm test
```

## Contributing

Before opening a pull request, run the checks in [Development](#development).

Create a branch from `main`, commit your changes, and push your branch to GitHub. Open a pull
request against `main`. CI runs lint and tests on the pull request.
