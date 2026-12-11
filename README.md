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

## Como contribuir

1. Install dependencies and run the same checks as CI with Node.js 22:

   ```sh
   npm ci
   npm run lint
   npm test
   ```

2. Create a branch from `main` in this repository or in your fork. Commit and push your changes, then open a pull request targeting this repository's `main` branch.
