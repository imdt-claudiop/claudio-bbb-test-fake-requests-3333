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

Use Node.js 22 to install dependencies, run the linter, and run the tests.

```
npm ci
npm run lint
npm test
```

Create a branch from `main` in this repository or in your fork. Push your branch and open a pull
request targeting `main` in this repository. CI runs lint and tests on every pull request.
