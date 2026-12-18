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

Para rodar os testes:

```
npm ci
npm test
```

O CI também roda `npm run lint`, então rode-o antes de abrir o PR.

Para abrir um PR:

1. Crie uma branch a partir da `main` e faça o commit das suas mudanças.
2. Envie a branch com `git push -u origin <sua-branch>`.
3. Abra um PR contra a `main`.
4. Aguarde o check `check` do workflow `ci` (lint e testes, Node 22) passar.
