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

Use o Node.js 22, a mesma versão do CI. Para instalar as dependências, rodar o
lint e executar os testes, siga os comandos em [Development](#development).

Crie uma branch a partir da `main` e faça o commit das suas alterações. Envie
a branch para este repositório se você tiver permissão de escrita, ou para
um fork na sua conta. Abra o pull request contra a `main` deste repositório.
O CI roda o lint e os testes no pull request.
