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

O CLI sai com código 1 quando imprime ao menos uma linha de conflito entre pedidos; isso é esperado. Um código 1 sem nenhuma linha de conflito (por exemplo, erro ao ler o arquivo) é falha real.

Para propor uma mudança:

1. Crie uma branch a partir da `main`.
2. Faça commits pequenos.
3. Abra o PR contra a `main`, com lint e testes passando.
