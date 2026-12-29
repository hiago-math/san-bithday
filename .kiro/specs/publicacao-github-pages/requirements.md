# Documento de Requisitos: Publicação no GitHub Pages (repositório san-bithday)

## Introdução

O site `steicy-aniversario` (SPA React + TypeScript + Vite) será publicado no GitHub Pages a partir do repositório `git@github.com:hiago-math/san-bithday.git` (branch `main`). A spec `steicy-aniversario` assumiu um repositório próprio chamado `steicy-aniversario`, com o app na raiz. Na prática, o `.git` está em `NIVER/san-bithday/` e o app está na subpasta `niver SAN - 2026/steicy-aniversario/`. Esta spec corrige essa divergência e entrega a publicação. Onde houver conflito, esta spec prevalece sobre os itens de publicação da spec `steicy-aniversario` (requisito 10, tasks 15 e 16.1).

## Glossário

- **Repositório**: `hiago-math/san-bithday`, com `.git` em `NIVER/san-bithday/`.
- **App**: projeto Vite em `niver SAN - 2026/steicy-aniversario/` (relativo à raiz do Repositório).
- **Base**: valor de `base` no `vite.config.ts`, prefixo de todos os caminhos do build.
- **URL pública**: `https://hiago-math.github.io/san-bithday/`.
- **Workflow de deploy**: `.github/workflows/deploy.yml` na raiz do Repositório.

## Requisitos

### Requisito 1: Base do build alinhada ao repositório

**User Story:** Como autor, quero que o build use o caminho do meu repositório, para que CSS, JS e imagens carreguem na URL pública.

#### Critérios de Aceitação

1. THE App SHALL definir `base: "/san-bithday/"` em `vite.config.ts`.
2. THE build SHALL gerar `dist/index.html` cujos `src` e `href` de assets começam com `/san-bithday/`.
3. THE App SHALL referenciar fotos e áudio por caminhos relativos à Base (`images/…`, `audio/…`), sem URLs absolutas de domínio.
4. THE App SHALL manter a suíte de testes e o `tsc --noEmit` passando após a troca da Base.

### Requisito 2: Workflow de deploy na raiz do Repositório

**User Story:** Como autor, quero que cada push na `main` publique o site automaticamente, para não precisar publicar manualmente.

#### Critérios de Aceitação

1. THE Workflow de deploy SHALL existir em `.github/workflows/deploy.yml` na raiz do Repositório (`san-bithday/`).
2. THE Workflow de deploy SHALL disparar em `push` na `main` e em `workflow_dispatch`.
3. THE Workflow de deploy SHALL executar `npm ci` e `npm run build` com `working-directory` apontando para `niver SAN - 2026/steicy-aniversario`.
4. THE Workflow de deploy SHALL enviar como artefato o diretório `niver SAN - 2026/steicy-aniversario/dist`.
5. THE Workflow de deploy SHALL usar apenas ações oficiais (`actions/checkout@v4`, `actions/setup-node@v4`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4`).
6. THE Workflow de deploy SHALL declarar permissões mínimas (`contents: read`, `pages: write`, `id-token: write`) e não conter tokens nem segredos.
7. THE Workflow de deploy SHALL usar `concurrency` com grupo `pages` e `cancel-in-progress: false`.
8. THE Workflow de deploy SHALL rodar `npm run test:run` antes do build, para que um teste quebrado impeça a publicação.

### Requisito 3: Fotos incluídas no build publicado

**User Story:** Como autora do presente, quero que as fotos apareçam no site publicado, para que não surjam apenas placeholders.

#### Critérios de Aceitação

1. THE App SHALL conter as fotos canônicas em `public/images/` (`steicy-01..06.jpg`, `casal-01..02.jpg`), conforme as tasks 13.1 e 13.2 da spec `steicy-aniversario`.
2. THE `AVAILABLE_IMAGE_FILES` SHALL listar exatamente os arquivos presentes em `public/images/`.
3. THE build SHALL copiar `public/images/` para `dist/images/`.
4. THE Repositório SHALL versionar `public/images/` e não versionar `node_modules/` nem `dist/`.
5. THE arquivos `*Zone.Identifier` SHALL ficar fora do Git (via `.gitignore`).

### Requisito 4: Documentação coerente com o repositório real

**User Story:** Como autor iniciante, quero instruções que correspondam ao meu repositório, para seguir os passos sem adaptar nada.

#### Critérios de Aceitação

1. THE README do App SHALL descrever a publicação com o repositório `san-bithday`, a estrutura em subpasta e a URL pública.
2. THE README SHALL instruir a habilitar Pages em Settings → Pages → Source: "GitHub Actions".
3. THE README SHALL explicar como atualizar o site (commit e push na `main`) e como acompanhar a execução na aba Actions.
4. THE specs `steicy-aniversario` (`requirements.md`, `design.md`, `tasks.md`) SHALL referenciar `/san-bithday/` onde hoje citam `/steicy-aniversario/` como base ou nome do repositório.

### Requisito 5: Verificação sem afirmar publicação

**User Story:** Como autor, quero verificações locais confiáveis, sem que o agente afirme que o site foi publicado.

#### Critérios de Aceitação

1. THE verificação local SHALL incluir `tsc --noEmit`, `vitest --run` e `vite build` sem erros.
2. THE verificação local SHALL incluir um teste estático do `deploy.yml` (ações oficiais, permissões, `working-directory`, ausência de segredos).
3. THE publicação SHALL ser considerada concluída somente após o autor abrir a URL pública e confirmar o resultado.
