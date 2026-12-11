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

Siga a seção [Development](#development) para instalar as dependências e rodar o lint e os testes antes de abrir o PR.
Crie uma branch a partir de `main` e faça o commit. Se você tiver permissão de escrita, envie a branch ao repositório. Caso contrário, envie-a ao seu fork. Abra o PR a partir da branch enviada, com destino à `main`.
O CI roda o lint e os testes no PR.
