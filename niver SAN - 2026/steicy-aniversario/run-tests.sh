#!/bin/bash
export PATH=/home/oliver/node-v20.18.1-linux-x64/bin:$PATH
cd '/home/oliver/projetos_v2/Github pages/niver SAN - 2026/steicy-aniversario'
node node_modules/vitest/vitest.mjs --run --reporter=basic 2>&1
