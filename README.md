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

Run the checks locally before opening a pull request. They are the same ones CI runs (Node 22), and the commands are listed in [Development](#development): `npm ci`, then `npm run lint` and `npm test`.

To open a pull request:

1. Create a branch from `main` (from a fork if you do not have write access to this repository).
2. Make your change, run the checks above, and commit.
3. Push the branch and open the pull request against `main`.
4. Wait for CI (`npm run lint` and `npm test`) to pass.
