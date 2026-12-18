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

Antes de abrir um PR, rode localmente o mesmo conjunto que o CI roda no job `check`:

```
npm ci
npm run lint
npm test
```

O CLI retorna código 1 quando detecta conflitos entre pedidos, e também pode retornar 1 por erro de leitura do arquivo. Confira as mensagens exibidas (a saída pode vir truncada em pipe) para saber qual dos dois casos ocorreu.

Para propor uma mudança:

1. Crie uma branch a partir da `main`.
2. Faça commits pequenos.
3. Abra o PR contra a `main`, com lint e testes passando.
