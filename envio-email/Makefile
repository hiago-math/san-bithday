SHELL := /bin/bash
SERVICE := envio-email

.PHONY: start test-now test-cron restore-cron log

# Sobe (ou recria) o container, perguntando remetente, destinatario, link do presente e senha de app.
# Enter em branco mantem o valor do .env. Parametros REMETENTE, DESTINATARIO, LINK e SENHA pulam a pergunta.
start:
	@set -o pipefail; r="$(REMETENTE)"; d="$(DESTINATARIO)"; s="$(SENHA)"; l="$(LINK)"; \
	[ -z "$$r" ] && read -r -p "Remetente (Gmail): " r; \
	[ -z "$$d" ] && read -r -p "Destinatario: " d; \
	[ -z "$$l" ] && read -r -p "Link do presente: " l; \
	if [ -z "$$s" ]; then read -r -s -p "Senha de app: " s; echo; fi; \
	[ -n "$$r" ] && export SENDER_EMAIL="$$r"; \
	[ -n "$$d" ] && export RECIPIENT_EMAIL="$$d"; \
	[ -n "$$s" ] && export APP_PASSWORD="$$s"; \
	[ -n "$$l" ] && export GIFT_URL="$$l"; \
	docker compose up -d --build && \
	echo "Container no ar" && \
	docker compose exec -T $(SERVICE) printenv SENDER_EMAIL RECIPIENT_EMAIL GIFT_URL | \
	  awk 'BEGIN{split("Remetente Destinatario Link",n," ")} {printf "  %s: %s\n", n[NR], $$0}' && \
	echo "Envio: 29/12 as 00:00:01 (America/Sao_Paulo)" && \
	echo "Dicas: make log (acompanhar) | make test-now (testar agora)"

# Envia um e-mail agora, sobrescrevendo remetente, destinatario e senha de app.
# Uso: make test-now REMETENTE=eu@gmail.com DESTINATARIO=ela@exemplo.com SENHA=xxxxxxxxxxxxxxxx
# SENHA e opcional se APP_PASSWORD ja estiver no container.
test-now:
ifndef REMETENTE
	$(error Informe REMETENTE. Ex.: make test-now REMETENTE=eu@gmail.com DESTINATARIO=ela@exemplo.com SENHA=xxxx)
endif
ifndef DESTINATARIO
	$(error Informe DESTINATARIO. Ex.: make test-now REMETENTE=eu@gmail.com DESTINATARIO=ela@exemplo.com SENHA=xxxx)
endif
	docker compose exec -e SENDER_EMAIL="$(REMETENTE)" -e RECIPIENT_EMAIL="$(DESTINATARIO)" $(if $(SENHA),-e APP_PASSWORD="$(SENHA)") $(SERVICE) python /app/enviar.py && \
	echo "E-mail de teste disparado para $(DESTINATARIO). Confira a caixa de entrada (e o spam)."

# Agenda o cron para HOJE no horario informado (fuso do container), so para teste.
# Uso: make test-cron HORA=20:50   (o e-mail sai em HH:MM:01)
test-cron:
ifndef HORA
	$(error Informe HORA. Ex.: make test-cron HORA=20:50)
endif
	docker compose exec $(SERVICE) sh -c 'echo "$(word 2,$(subst :, ,$(HORA))) $(word 1,$(subst :, ,$(HORA))) $$(date +%-d) $$(date +%-m) * root /usr/local/bin/python /app/enviar.py >> /var/log/cron.log 2>&1" > /etc/cron.d/aniversario && cat /etc/cron.d/aniversario && date' && \
	echo "Cron de teste agendado para hoje as $(HORA):01. Acompanhe com make log; depois rode make restore-cron."

# Volta a regra original (00:00 de 29/12).
restore-cron:
	docker compose exec $(SERVICE) sh -c 'echo "0 0 29 12 * root /usr/local/bin/python /app/enviar.py >> /var/log/cron.log 2>&1" > /etc/cron.d/aniversario && cat /etc/cron.d/aniversario' && \
	echo "Cron restaurado: envio em 29/12 as 00:00:01."

# Acompanha o log do cron (Ctrl+C para sair).
log:
	docker compose exec $(SERVICE) tail -n 50 -f /var/log/cron.log
