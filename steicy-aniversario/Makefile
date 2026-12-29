.DEFAULT_GOAL := help
.PHONY: help start down restart logs test typecheck build preview shell clean

DC          := docker compose
DEV_URL     := http://localhost:5173/steicy-aniversario/
PREVIEW_URL := http://localhost:4173/steicy-aniversario/
WAIT_SECS   := 90

help: ## Lista os alvos disponiveis
	@echo "Alvos disponiveis:"
	@grep -E '^[a-z]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  make %-10s %s\n", $$1, $$2}'

start: ## Sobe o servidor de desenvolvimento e mostra a URL
	$(DC) up -d --build app
	@printf "Aguardando o servidor responder"
	@i=0; until curl -fs -o /dev/null $(DEV_URL); do \
		i=$$((i+1)); \
		if [ $$i -ge $(WAIT_SECS) ]; then echo; echo "Tempo esgotado. Veja: make logs"; exit 1; fi; \
		printf "."; sleep 1; \
	done; echo " ok"
	@echo ""
	@echo "=============================================================="
	@echo "  Site pronto! Acesse:"
	@echo ""
	@echo "    $(DEV_URL)"
	@echo "=============================================================="

down: ## Para e remove os contêineres
	$(DC) --profile preview down

restart: down start ## Reinicia o servidor

logs: ## Acompanha os logs (Ctrl+C para sair)
	$(DC) logs -f app

test: ## Roda os testes uma vez
	$(DC) run --rm app npm test -- --run

typecheck: ## Verifica os tipos com o TypeScript
	$(DC) run --rm app npx tsc --noEmit

build: ## Gera o build de producao em dist/
	$(DC) run --rm app npm run build

preview: ## Sobe o build de producao e mostra a URL
	$(DC) --profile preview up -d --build preview
	@printf "Aguardando o build e o servidor"
	@i=0; until curl -fs -o /dev/null $(PREVIEW_URL); do \
		i=$$((i+1)); \
		if [ $$i -ge $(WAIT_SECS) ]; then echo; echo "Tempo esgotado. Veja: docker compose logs preview"; exit 1; fi; \
		printf "."; sleep 1; \
	done; echo " ok"
	@echo ""
	@echo "=============================================================="
	@echo "  Preview pronto! Acesse:"
	@echo ""
	@echo "    $(PREVIEW_URL)"
	@echo "=============================================================="

shell: ## Abre um shell (sh) no contêiner
	$(DC) run --rm app sh

clean: ## Remove contêineres, volumes e dist/
	$(DC) --profile preview down -v --remove-orphans
	$(DC) run --rm --no-deps app sh -c "rm -rf dist" || true
	@$(DC) --profile preview down -v --remove-orphans >/dev/null 2>&1 || true
