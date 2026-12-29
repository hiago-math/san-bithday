# Documento de Design: Publicação no GitHub Pages (repositório san-bithday)

## Visão geral

Publicar o App como site estático no GitHub Pages usando uma GitHub Action. O Repositório tem o `.git` em `NIVER/san-bithday/`, e o App fica em subpasta com espaço no nome. O design resolve três pontos: a Base do Vite, a localização e os caminhos do workflow, e a presença das fotos no build.

## Estrutura do repositório

```
san-bithday/                          <- raiz do Git (remote hiago-math/san-bithday, branch main)
├── .github/workflows/deploy.yml      <- novo
├── .gitignore                        <- novo ou ajustado (node_modules, dist, *Zone.Identifier)
└── niver SAN - 2026/
    ├── fotos/                        <- origem das fotos (não publicada)
    ├── .kiro/specs/
    └── steicy-aniversario/           <- App (package.json, vite.config.ts)
        ├── public/images/            <- fotos canônicas (copiadas na task 13.1 da spec original)
        └── dist/                     <- saída do build (não versionada)
```

## Decisões

| Decisão | Escolha | Motivo |
|---|---|---|
| Base do Vite | `/san-bithday/` fixa | O Pages de projeto serve em `/<nome-do-repo>/`. Fixa é simples e igual ao padrão da spec original. |
| Local do workflow | Raiz do Git | O GitHub só lê workflows em `.github/workflows/` da raiz do repositório. |
| Subpasta | `defaults.run.working-directory` + `path` do artefato | Evita mover o App e preserva o histórico atual. |
| Testes no CI | `npm run test:run` antes do build | Impede publicar com teste quebrado. |
| Fotos | Versionadas em `public/images/` | O Vite copia `public/` para `dist/`; sem isso só aparecem placeholders. |

Alternativa descartada: mover o App para a raiz do Repositório. Dispensaria `working-directory`, mas altera a estrutura que o usuário já organizou e as referências das specs.

## Vite

```ts
// vite.config.ts
export default defineConfig({
  base: "/san-bithday/",
  // restante inalterado
});
```

`photos.ts` já gera `src` relativo (`images/<arquivo>`), então não muda. Se algum componente concatenar a Base manualmente, usar `import.meta.env.BASE_URL`.

## Workflow

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

env:
  APP_DIR: niver SAN - 2026/steicy-aniversario

jobs:
  build:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: ${{ env.APP_DIR }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
          cache-dependency-path: ${{ env.APP_DIR }}/package-lock.json
      - run: npm ci
      - run: npm run test:run
      - run: npm run build
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ${{ env.APP_DIR }}/dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

Observações:
- `env` no nível do workflow não é aceito em `defaults.run.working-directory` em todos os contextos. Se o GitHub rejeitar, usar o literal `niver SAN - 2026/steicy-aniversario` nos dois pontos.
- `npm run build` executa `tsc --noEmit && vite build`.
- O `.gitignore` do App já existe; o `.gitignore` da raiz cobre `*Zone.Identifier`.

## Teste estático do workflow

Um teste Vitest em `src/deploy/workflow.test.ts` lê `../../.github/workflows/deploy.yml` (caminho relativo ao App) como texto e confere: ações oficiais com as versões esperadas, as três permissões, presença de `working-directory`/`dist`, ausência de `secrets.` e de `token`. Evita nova dependência de YAML usando verificações por expressão regular.

## Riscos

- **Pages não habilitado:** o deploy falha até o autor definir Source: "GitHub Actions". Tratado no README.
- **Repositório privado:** Pages em repositório privado exige plano pago. No plano gratuito o repositório precisa ser público, e fotos e texto ficam acessíveis a quem tiver o link.
- **Caminho com espaços:** exige aspas em comandos de shell. Por isso o design usa `working-directory`, que dispensa `cd`.
- **Fotos grandes:** as fotos originais de celular podem pesar vários MB. Se o carregamento ficar lento, considerar redimensioná-las antes de copiar (fora do escopo desta spec).

## Estratégia de testes

- `tsc --noEmit`, `vitest --run` e `vite build` sem erros.
- Conferir que `dist/index.html` usa `/san-bithday/` e que `dist/images/` contém as fotos.
- `vite preview` servindo em `http://localhost:4173/san-bithday/`.
- Teste estático do `deploy.yml`.
- A verificação final na URL pública é feita pelo autor.
