# Design Document

## Overview

A feature estende o alvo `start` com o parâmetro `LINK`, reutilizando o padrão de `REMETENTE`, `DESTINATARIO` e `SENHA`. O valor informado vira a variável `GIFT_URL` exportada no shell. O `docker-compose.yml` repassa essa variável ao container, e ela tem precedência sobre o `.env`. A linguagem dominante do projeto é Python, mas as mudanças ficam em Makefile, YAML e Markdown. Não há alteração em `enviar.py`, `test-now` nem no cron.

## Architecture

```
make start [LINK=...]
   └─ shell: lê/pergunta l → export GIFT_URL="$l" (se não vazio)
        └─ docker compose up -d --build
             └─ environment: - GIFT_URL (herda do shell; senão vem do env_file .env)
                  └─ enviar.py lê GIFT_URL
```

## Components and Interfaces

### Makefile, alvo `start`

Adições ao script existente (uma única linha de shell encadeada com `\`):

```make
# ... Parametros REMETENTE, DESTINATARIO, SENHA e LINK pulam a pergunta.
start:
	@r="$(REMETENTE)"; d="$(DESTINATARIO)"; s="$(SENHA)"; l="$(LINK)"; \
	...
	[ -z "$$l" ] && read -r -p "Link do presente: " l; \
	...
	[ -n "$$l" ] && export GIFT_URL="$$l"; \
	docker compose up -d --build
```

O comentário do alvo passa a citar `LINK` e a pergunta do link.

### docker-compose.yml

Adicionar `- GIFT_URL` (sem valor) após `- APP_PASSWORD`. O Compose usa o valor do shell quando definido e, caso contrário, o do `env_file`.

### README.md

Na seção "3. Subir o container", documentar `make start` e o parâmetro `LINK`, com o exemplo `make start LINK=https://hiago-math.github.io/san-bithday/`.

### .env.example (opcional)

Trocar o exemplo de `GIFT_URL` por `https://hiago-math.github.io/san-bithday/`.

## Data Models

Não há modelos de dados. A única variável envolvida é `GIFT_URL` (string).

## Error Handling

- `LINK` vazio e prompt vazio: `GIFT_URL` não é exportada e vale o `.env`.
- `GIFT_URL` ausente no `.env` e no shell: `enviar.py` já falha por a variável ser obrigatória (comportamento existente, inalterado).
- O padrão `[ -z "$$l" ] && read ...` segue o das variáveis existentes.

## Testing Strategy

Não há suíte de testes no projeto, e esta feature não adiciona testes automatizados nem propriedades de correção (mudança de configuração, sem lógica pura). A validação é manual:

1. `make -n start LINK=x REMETENTE=a DESTINATARIO=b SENHA=c` deve exibir `export GIFT_URL="$l"` no script.
2. `GIFT_URL=x docker compose config` deve mostrar `GIFT_URL: x` em `environment`, sobrescrevendo o `.env`.
3. `docker compose config` sem `GIFT_URL` exportado deve mostrar o valor do `.env`.
