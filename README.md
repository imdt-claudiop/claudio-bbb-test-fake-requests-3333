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

Use Node 22, the version CI runs. Before opening a PR, run the checks from the Development section:

```
npm ci
npm run lint
npm test
```

CI runs the same three commands on every pull request, so they should pass locally first.

To open a PR:

1. Create a branch from `main`.
2. Commit your change and push the branch.
3. Open a pull request against `main` and reference the issue it addresses.
