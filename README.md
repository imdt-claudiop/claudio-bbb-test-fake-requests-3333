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

Use o Node.js 22, a mesma versão do CI. Na raiz do repositório, instale as
dependências, rode o lint e execute os testes:

```sh
npm ci
npm run lint
npm test
```

Crie uma branch a partir da `main`, faça o commit das suas alterações e envie
sua branch para o GitHub. Abra o pull request com a `main` como branch de destino.
O CI roda o lint e os testes no pull request.
