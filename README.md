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

## Como contribuir

Use o Node.js 22 e siga os comandos em [Development](#development) para instalar as
dependências, rodar o lint e executar os testes. O CI executa os mesmos comandos.

Crie uma branch a partir da `main`, faça commits pequenos e abra um pull request
com a `main` como branch de destino.

## Development

```
npm ci
npm run lint
npm test
```
