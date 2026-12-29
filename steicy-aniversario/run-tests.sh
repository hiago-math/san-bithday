#!/bin/bash
# Executa os testes dentro do contêiner Docker (sem Node/npm no host).
set -e
cd "$(dirname "$0")"
docker compose run --rm app npm test -- --run
