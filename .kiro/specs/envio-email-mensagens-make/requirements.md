# Requirements Document

## Introduction

O `envio-email/Makefile` possui os alvos `start`, `test-now`, `test-cron`, `restore-cron` e `log`. Esta feature faz os alvos `start`, `test-now`, `test-cron` e `restore-cron` imprimirem um resumo no terminal ao final, somente em caso de sucesso. O alvo `log` não muda, pois é interativo. O `start` continua perguntando o link do presente (`LINK`, que vira `GIFT_URL`).

## Glossary

- **Makefile**: Arquivo `envio-email/Makefile` que define os alvos de operação.
- **Alvo_Start**: Alvo `make start`.
- **Alvo_Test_Now**: Alvo `make test-now`.
- **Alvo_Test_Cron**: Alvo `make test-cron`.
- **Alvo_Restore_Cron**: Alvo `make restore-cron`.
- **Alvo_Log**: Alvo `make log`.
- **Container**: Container Docker do serviço `envio-email`.
- **Resumo**: Mensagem de texto impressa no terminal ao final de um alvo.
- **Senha_App**: Senha de app do Gmail informada ao `start` ou presente no `.env`.
- **README**: Arquivo `envio-email/README.md`.

## Requirements

### Requirement 1: Resumo do start

**User Story:** Como operador, quero ver um resumo ao final do `make start`, para confirmar com quais valores o container subiu.

#### Acceptance Criteria

1. WHEN o comando `docker compose up` do Alvo_Start termina com sucesso, THE Makefile SHALL imprimir a mensagem "Container no ar".
2. WHEN o comando `docker compose up` do Alvo_Start termina com sucesso, THE Makefile SHALL imprimir remetente, destinatário e link do presente lidos do Container por `docker compose exec -T envio-email printenv SENDER_EMAIL RECIPIENT_EMAIL GIFT_URL`.
3. WHEN o comando `docker compose up` do Alvo_Start termina com sucesso, THE Makefile SHALL imprimir a regra de envio "29/12 às 00:00:01, horário America/Sao_Paulo".
4. WHEN o comando `docker compose up` do Alvo_Start termina com sucesso, THE Makefile SHALL imprimir a dica de uso de `make log` e `make test-now`.
5. THE Alvo_Start SHALL manter as perguntas "Remetente (Gmail)", "Destinatario", "Link do presente" e "Senha de app", com o valor de `LINK` exportado como `GIFT_URL`.
6. THE Makefile SHALL omitir a Senha_App de todo Resumo do Alvo_Start.
7. IF o comando `docker compose up` do Alvo_Start falha, THEN THE Makefile SHALL omitir o Resumo.

### Requirement 2: Resumo do test-now

**User Story:** Como operador, quero uma confirmação após `make test-now`, para saber para quem o e-mail de teste foi disparado.

#### Acceptance Criteria

1. WHEN o envio do Alvo_Test_Now termina com sucesso, THE Makefile SHALL imprimir "E-mail de teste disparado para <DESTINATARIO>. Confira a caixa de entrada (e o spam).", com o valor do parâmetro `DESTINATARIO`.
2. IF o envio do Alvo_Test_Now falha, THEN THE Makefile SHALL omitir o Resumo.

### Requirement 3: Resumo do test-cron

**User Story:** Como operador, quero uma confirmação após `make test-cron`, para saber o horário agendado e os próximos passos.

#### Acceptance Criteria

1. WHEN o agendamento do Alvo_Test_Cron termina com sucesso, THE Makefile SHALL imprimir "Cron de teste agendado para hoje às HH:MM:01. Acompanhe com make log; depois rode make restore-cron.", com HH:MM igual ao parâmetro `HORA`.
2. IF o agendamento do Alvo_Test_Cron falha, THEN THE Makefile SHALL omitir o Resumo.

### Requirement 4: Resumo do restore-cron

**User Story:** Como operador, quero uma confirmação após `make restore-cron`, para saber que a regra original voltou.

#### Acceptance Criteria

1. WHEN a restauração do Alvo_Restore_Cron termina com sucesso, THE Makefile SHALL imprimir "Cron restaurado: envio em 29/12 às 00:00:01.".
2. IF a restauração do Alvo_Restore_Cron falha, THEN THE Makefile SHALL omitir o Resumo.

### Requirement 5: Alvo log inalterado

**User Story:** Como operador, quero que o `make log` continue igual, para acompanhar o log até Ctrl+C.

#### Acceptance Criteria

1. THE Alvo_Log SHALL manter o comportamento atual sem imprimir Resumo.

### Requirement 6: Documentação no README

**User Story:** Como operador, quero a documentação alinhada às mensagens, para saber o que esperar na saída.

#### Acceptance Criteria

1. WHERE o README descreve a saída dos comandos make, THE README SHALL descrever os Resumos dos alvos `start`, `test-now`, `test-cron` e `restore-cron`.
