# Plano de Implementação: Publicação no GitHub Pages (repositório san-bithday)

## Visão geral

Alinha o App ao repositório `hiago-math/san-bithday`, cria o workflow de deploy na raiz do Git, garante as fotos no build e atualiza a documentação. Esta spec substitui as tasks 15 e 16.1 da spec `steicy-aniversario` e depende das tasks 13.1 e 13.2 dela (fotos).

Caminhos abaixo são relativos à raiz do Git (`NIVER/san-bithday/`), salvo indicação. `APP` = `niver SAN - 2026/steicy-aniversario`.

## Tasks

- [x] 1. Alinhar a Base ao repositório
  - [x] 1.1 Alterar `base` para `"/san-bithday/"` em `APP/vite.config.ts`
    - _Requirements: 1.1_
  - [x] 1.2 Buscar no código e nos testes ocorrências de `/steicy-aniversario/` e ajustar as que dependem da Base; confirmar que nenhum caminho de mídia é absoluto
    - _Requirements: 1.3_
  - [x] 1.3 Rodar `tsc --noEmit` e `vitest --run`; corrigir falhas causadas pela troca
    - _Requirements: 1.4_

- [x] 2. Preparar as fotos para o build
  - [x] 2.1 Executar as tasks 13.1 e 13.2 da spec `steicy-aniversario` (copiar para `APP/public/images/` com nomes canônicos e preencher `AVAILABLE_IMAGE_FILES`), usando `niver SAN - 2026/fotos/` como origem
    - _Requirements: 3.1, 3.2_
  - [x] 2.2 Criar ou ajustar `.gitignore` na raiz do Git com `node_modules/`, `dist/` e `*Zone.Identifier`; confirmar com `git status` que nenhum `Zone.Identifier` e nenhum `dist/` entram no commit
    - _Requirements: 3.4, 3.5_

- [x] 3. Criar o workflow de deploy
  - [x] 3.1 Criar `.github/workflows/deploy.yml` conforme o design (gatilhos `push` na `main` e `workflow_dispatch`, `npm ci`, `test:run`, `build`, artefato `APP/dist`, permissões mínimas, `concurrency`)
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8_
  - [x] 3.2 Escrever o teste estático do workflow em `APP/src/deploy/workflow.test.ts`
    - Conferir ações oficiais e versões, permissões, `working-directory`, caminho do artefato e ausência de `secrets.`/tokens
    - _Requirements: 5.2_

- [x] 4. Validar o build localmente
  - [x] 4.1 Rodar `npm run build` em `APP` e verificar que `dist/index.html` usa `/san-bithday/` e que `dist/images/` contém as fotos canônicas
    - _Requirements: 1.2, 3.3_
  - [x] 4.2 Rodar `vite preview` e conferir `http://localhost:4173/san-bithday/` (fotos e estilos carregam; `colar` segue como placeholder)
    - _Requirements: 1.2, 3.1_

- [x] 5. Atualizar documentação
  - [x] 5.1 Criar ou atualizar `APP/README.md` (seção de publicação) com o repositório `san-bithday`, a estrutura em subpasta, Settings → Pages → Source: "GitHub Actions", a URL `https://hiago-math.github.io/san-bithday/`, como atualizar o site e onde acompanhar a Action; avisar que o repositório precisa ser público no plano gratuito
    - _Requirements: 4.1, 4.2, 4.3_
  - [x] 5.2 Atualizar `requirements.md`, `design.md` e `tasks.md` da spec `steicy-aniversario`, trocando `/steicy-aniversario/` por `/san-bithday/` onde se refere à Base ou ao repositório, e marcando as tasks 15 e 16.1 como substituídas por esta spec
    - _Requirements: 4.4_

- [x] 6. Checkpoint final
  - Executar `tsc --noEmit`, `vitest --run` e `vite build`; confirmar o conteúdo do workflow e do `.gitignore`. Não fazer commit nem push sem pedido do usuário. Não afirmar que o site foi publicado: informar ao usuário os passos finais (habilitar Pages, dar push, abrir a URL pública).
    - _Requirements: 5.1, 5.3_
