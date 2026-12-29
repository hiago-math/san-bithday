# Requirements Document

## Introduction

O alvo `start` do `envio-email/Makefile` já aceita os parâmetros `REMETENTE`, `DESTINATARIO` e `SENHA`, que sobrescrevem os valores do `.env`. Esta feature adiciona o parâmetro `LINK`, que sobrescreve `GIFT_URL` (link do presente lido por `enviar.py`) seguindo o mesmo padrão. O script `enviar.py`, o alvo `test-now` e o cron estão fora de escopo.

## Glossary

- **Makefile_Start**: Alvo `start` de `envio-email/Makefile`.
- **Compose_File**: Arquivo `envio-email/docker-compose.yml`.
- **Env_File**: Arquivo `envio-email/.env`, que contém `GIFT_URL`.
- **Gift_Url**: Variável de ambiente `GIFT_URL`, lida e exigida por `enviar.py`.
- **Link_Param**: Parâmetro `LINK` do `make start`.
- **Readme**: Arquivo `envio-email/README.md`.

## Requirements

### Requirement 1: Parâmetro LINK no make start

**User Story:** Como operador, quero informar o link do presente ao rodar `make start`, para que eu não precise editar o `.env` a cada envio.

#### Acceptance Criteria

1. WHEN o Makefile_Start é executado sem o Link_Param, THE Makefile_Start SHALL exibir o prompt `Link do presente: ` com `read -r -p`.
2. WHEN o Makefile_Start é executado com o Link_Param, THE Makefile_Start SHALL omitir o prompt do link.
3. WHEN o valor do link é não vazio, THE Makefile_Start SHALL exportar `GIFT_URL` com esse valor antes de executar `docker compose up -d --build`.
4. WHEN o valor do link é vazio após o prompt, THE Makefile_Start SHALL manter o valor de Gift_Url do Env_File.
5. THE Makefile_Start SHALL citar `LINK` no comentário que descreve os parâmetros do alvo.

### Requirement 2: Repasse de GIFT_URL ao container

**User Story:** Como operador, quero que o valor do shell prevaleça sobre o `.env`, para que o link informado chegue ao container.

#### Acceptance Criteria

1. THE Compose_File SHALL listar `GIFT_URL`, sem valor, na seção `environment`, junto de `SENDER_EMAIL`, `RECIPIENT_EMAIL` e `APP_PASSWORD`.
2. WHILE `GIFT_URL` está exportado no shell, THE Compose_File SHALL resolver Gift_Url com o valor do shell em vez do valor do Env_File.
3. WHILE `GIFT_URL` não está exportado no shell, THE Compose_File SHALL resolver Gift_Url com o valor do Env_File.

### Requirement 3: Documentação

**User Story:** Como operador, quero a documentação atualizada, para que eu saiba usar o parâmetro `LINK`.

#### Acceptance Criteria

1. THE Readme SHALL documentar o uso de `make start` com o parâmetro `LINK`, incluindo o exemplo `make start LINK=https://hiago-math.github.io/san-bithday/`.
2. WHERE o `.env.example` é atualizado, THE `.env.example` SHALL conter `GIFT_URL=https://hiago-math.github.io/san-bithday/` como exemplo.
