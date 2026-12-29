# Design Document

## Overview

A mudança fica no `envio-email/Makefile` (shell bash) e no `envio-email/README.md`. Cada receita termina com `&& echo ...` ou `&& printf ...`, e assim o Resumo só aparece se o comando principal retornar 0. Sem cores e sem novas dependências.

## Architecture

Fluxo por alvo: comando principal `&&` Resumo. O `make` interrompe a receita no primeiro código de saída diferente de zero, então nenhum Resumo é impresso em caso de falha.

## Components and Interfaces

### Alvo `start`

A receita atual termina em `docker compose up -d --build`. Acrescentar ao final:

```make
	docker compose up -d --build && \
	echo "Container no ar" && \
	docker compose exec -T $(SERVICE) printenv SENDER_EMAIL RECIPIENT_EMAIL GIFT_URL | \
	  awk 'BEGIN{split("Remetente Destinatario Link",n," ")} {printf "  %s: %s\n", n[NR], $$0}' && \
	echo "Envio: 29/12 as 00:00:01 (America/Sao_Paulo)" && \
	echo "Dicas: make log (acompanhar) | make test-now (testar agora)"
```

- `printenv` com várias variáveis imprime só os valores, uma por linha, na ordem pedida. O `awk` rotula cada linha. Assim o valor exibido é o efetivo do container, inclusive quando veio do `.env`.
- Se o `printenv` falhar (variável ausente), o pipe retorna o status do `awk`. Para propagar a falha, usar `set -o pipefail` no início da receita (o `SHELL` já é bash).
- `APP_PASSWORD` não é lido nem impresso.
- As perguntas existentes (inclusive "Link do presente" e `LINK` → `GIFT_URL`) permanecem intactas.

### Alvo `test-now`

Acrescentar após o `docker compose exec ... enviar.py`:

```make
	... python /app/enviar.py && \
	echo "E-mail de teste disparado para $(DESTINATARIO). Confira a caixa de entrada (e o spam)."
```

### Alvo `test-cron`

Acrescentar após o `docker compose exec`:

```make
	... && date' && \
	echo "Cron de teste agendado para hoje as $(HORA):01. Acompanhe com make log; depois rode make restore-cron."
```

### Alvo `restore-cron`

```make
	... && cat /etc/cron.d/aniversario' && \
	echo "Cron restaurado: envio em 29/12 as 00:00:01."
```

### Alvo `log`

Sem alteração.

### README

Na seção do `make start` e nas seções de teste, acrescentar um exemplo curto da saída de cada alvo.

## Data Models

Não há modelos de dados. Entradas: `REMETENTE`, `DESTINATARIO`, `LINK`, `SENHA`, `HORA`.

## Error Handling

- Falha no comando principal: o `&&` impede o Resumo e o `make` reporta o erro.
- Os `$(error ...)` existentes de parâmetros ausentes continuam valendo.
- Texto sem acentos nas mensagens do shell evita problemas de locale do terminal. Os textos do requisito podem ser mantidos com acento se o terminal for UTF-8.

## Testing Strategy

Não há suíte automatizada e esta feature não define propriedades de correção. A validação é manual com `make -n <alvo>`, que deve mostrar o Resumo após o comando principal. Executar de verdade só é necessário se o container estiver rodando.
