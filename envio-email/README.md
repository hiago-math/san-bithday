# Envio de e-mail de aniversário

Container Python que envia um e-mail com o link do presente às **00:00:01 de 29/12** (America/Sao_Paulo), via cron. Não usa dependências externas.

## 1. Senha de App do Gmail

1. Ative a verificação em duas etapas em https://myaccount.google.com/security.
2. Acesse https://myaccount.google.com/apppasswords.
3. Crie uma senha de app (ex.: "niver") e copie os 16 caracteres.

## 2. Configurar o `.env`

```bash
cp .env.example .env
```

Preencha `SENDER_EMAIL`, `APP_PASSWORD`, `RECIPIENT_EMAIL` e `GIFT_URL`.

## 3. Subir o container

```bash
docker compose up -d --build
```

### Alternativa: `make start`

O `make start` sobe (ou recria) o container e pergunta remetente, destinatário, link do presente e senha de app. Enter vazio mantém o valor do `.env`.

Os parâmetros `REMETENTE`, `DESTINATARIO`, `LINK` e `SENHA` pulam a pergunta correspondente. `LINK` vira a variável `GIFT_URL` no container. Se `LINK` for omitido, o make pergunta "Link do presente:".

```bash
make start LINK=https://hiago-math.github.io/san-bithday/
```

Quando os parâmetros não são passados, o `start` pergunta, nesta ordem: **Remetente**, **Destinatario**, **Link do presente** e **Senha de app** (a digitação da senha não aparece na tela).

Ao terminar com sucesso, o `start` imprime este resumo (os valores são os efetivos do container, inclusive os vindos do `.env`):

```text
Container no ar
  Remetente: eu@gmail.com
  Destinatario: ela@exemplo.com
  Link: https://hiago-math.github.io/san-bithday/
Envio: 29/12 as 00:00:01 (America/Sao_Paulo)
Dicas: make log (acompanhar) | make test-now (testar agora)
```

A senha de app nunca é exibida. Se algum comando falhar, o resumo não aparece e o `make` mostra o erro.

## Alvos de teste e resumos

Todos os resumos abaixo só são impressos quando o comando principal termina com sucesso.

### `make test-now`

Envia um e-mail agora. Exige `REMETENTE` e `DESTINATARIO`; `SENHA` é opcional se `APP_PASSWORD` já estiver no container.

```bash
make test-now REMETENTE=eu@gmail.com DESTINATARIO=ela@exemplo.com SENHA=xxxxxxxxxxxxxxxx
```

Resumo:

```text
E-mail de teste disparado para ela@exemplo.com. Confira a caixa de entrada (e o spam).
```

### `make test-cron`

Agenda o cron para hoje no horário informado (o e-mail sai em HH:MM:01). Exige `HORA`.

```bash
make test-cron HORA=20:50
```

Resumo:

```text
Cron de teste agendado para hoje as 20:50:01. Acompanhe com make log; depois rode make restore-cron.
```

### `make restore-cron`

Volta a regra original (29/12 às 00:00).

```bash
make restore-cron
```

Resumo:

```text
Cron restaurado: envio em 29/12 as 00:00:01.
```

## 4. Validar o horário

```bash
docker compose exec envio-email date
```

A saída deve mostrar `-03`.

## 5. Teste manual

```bash
docker compose exec envio-email python /app/enviar.py
```

O script espera 1 segundo antes de enviar e registra o resultado na saída padrão. Os logs do cron ficam em `/var/log/cron.log`:

```bash
docker compose logs envio-email
```

## Observações

- A regra do cron é `0 0 29 12 *`. O container precisa estar ligado nessa data (`restart: unless-stopped`).
- Para testar o cron, altere temporariamente a regra no `Dockerfile` para o próximo minuto.
