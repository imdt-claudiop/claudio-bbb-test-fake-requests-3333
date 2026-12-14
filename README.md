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

1. Crie uma branch a partir da `main`. Use Node.js 22, a mesma versão do CI, e rode
   `npm ci` para instalar as dependências.
2. Depois de fazer suas alterações, rode `npm run lint` e `npm test`. Se ambos passarem,
   faça o commit e envie a branch para o GitHub. Abra um PR com base na `main` e espere
   o check `ci / check` ficar verde.
