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

Use o Node.js 22 e rode os comandos da seção [Development](#development).

Para abrir um pull request (PR), crie uma branch a partir da `main` atualizada,
faça o commit das suas alterações, envie a branch com `git push -u origin HEAD` e abra o PR
com destino à `main`. Se você não tiver acesso de escrita ao repositório,
envie a branch para um fork e abra o PR do fork para a `main` do repositório
original.
