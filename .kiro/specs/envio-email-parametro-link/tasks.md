# Implementation Plan: envio-email-parametro-link

## Overview

Adicionar o parâmetro `LINK` ao `make start` e repassar `GIFT_URL` ao container via Compose, com documentação atualizada. As alterações ficam em `envio-email/`.

## Tasks

- [x] 1. Adicionar o parâmetro `LINK` ao alvo `start` do Makefile
  - Em `envio-email/Makefile`, ler `l="$(LINK)"` junto de `r`, `d` e `s`.
  - Adicionar `[ -z "$$l" ] && read -r -p "Link do presente: " l;` após a pergunta do destinatário.
  - Adicionar `[ -n "$$l" ] && export GIFT_URL="$$l";` antes de `docker compose up -d --build`.
  - Atualizar o comentário do alvo para citar `LINK`.
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [x] 2. Repassar `GIFT_URL` no docker-compose
  - Em `envio-email/docker-compose.yml`, adicionar `- GIFT_URL` (sem valor) após `- APP_PASSWORD` na lista `environment`.
  - _Requirements: 2.1, 2.2, 2.3_

- [x] 3. Atualizar a documentação
  - Em `envio-email/README.md`, documentar `make start` com `LINK`, incluindo `make start LINK=https://hiago-math.github.io/san-bithday/`.
  - Opcional: em `envio-email/.env.example`, usar `GIFT_URL=https://hiago-math.github.io/san-bithday/` como exemplo.
  - _Requirements: 3.1, 3.2_

- [x] 4. Validação final
  - Executar `make -n start LINK=x REMETENTE=a DESTINATARIO=b SENHA=c` e confirmar o export de `GIFT_URL`.
  - Executar `GIFT_URL=x docker compose config` e confirmar o valor sobrescrito.
  - _Requirements: 1.3, 2.2_

## Notes

- Fora de escopo: `enviar.py`, `test-now` e cron.
- Não há testes automatizados novos, pois o projeto não tem suíte de testes.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1", "2"] },
    { "id": 1, "tasks": ["3"] },
    { "id": 2, "tasks": ["4"] }
  ]
}
```
