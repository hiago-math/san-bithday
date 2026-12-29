# Implementation Plan: Mensagens de resumo nos alvos make

## Overview

Encadear mensagens de resumo com `&&` ao final dos alvos do `envio-email/Makefile` e atualizar o README. Sem testes automatizados.

## Tasks

- [x] 1. Adicionar resumo ao alvo `start`
  - Em `envio-email/Makefile`, usar `set -o pipefail` e encadear com `&&` após `docker compose up -d --build`: "Container no ar", remetente/destinatário/link via `docker compose exec -T $(SERVICE) printenv SENDER_EMAIL RECIPIENT_EMAIL GIFT_URL`, regra de envio (29/12 00:00:01, America/Sao_Paulo) e dica `make log` / `make test-now`
  - Manter as perguntas atuais (inclusive "Link do presente" → `GIFT_URL`) e nunca imprimir a senha
  - Validar com `make -n start`
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7_

- [x] 2. Adicionar resumo a `test-now`, `test-cron` e `restore-cron`
  - Encadear com `&&` as mensagens definidas no design após o comando principal de cada alvo; `log` fica inalterado
  - Validar com `make -n test-now REMETENTE=a@b.c DESTINATARIO=d@e.f`, `make -n test-cron HORA=20:50` e `make -n restore-cron`
  - _Requirements: 2.1, 2.2, 3.1, 3.2, 4.1, 4.2, 5.1_

- [x] 3. Atualizar o README
  - Em `envio-email/README.md`, descrever o resumo impresso por `start`, `test-now`, `test-cron` e `restore-cron`
  - _Requirements: 6.1_

## Notes

- Sem tasks opcionais nem testes automatizados; a validação é manual com `make -n`.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2"] },
    { "id": 2, "tasks": ["3"] }
  ]
}
```
