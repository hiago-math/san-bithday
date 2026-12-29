# Steicy, meu Sol e minha Lua ☀️🌙

Um presente de aniversário em forma de site: uma apresentação romântica em 6 capítulos, feita para ser aberta no celular. Ela traz fotografias, uma linha do tempo desde fevereiro de 2018, a história do Sol e da Lua e uma carta de aniversário.

Este guia é para quem nunca mexeu em programação. Siga os passos na ordem.

## O que você precisa (só uma coisa)

**Docker** (com o Docker Compose, que já vem junto no Docker Desktop).

Você **não** precisa instalar Node, npm nem mais nada. Todos os comandos abaixo rodam dentro do Docker, usando `docker compose`.

Todos os comandos devem ser digitados em um terminal aberto dentro da pasta `steicy-aniversario`.

## Rodar no seu computador

Para abrir o site localmente:

```bash
docker compose up app
```

Na primeira vez, o Docker baixa e instala tudo sozinho, então pode demorar um pouco. Quando terminar, abra no navegador:

**http://localhost:5173/san-bithday/**

Para parar, aperte `Ctrl + C` no terminal.

Para rodar os testes automáticos:

```bash
docker compose run --rm app npm test -- --run
```

### Atalhos com `make`

Se o seu computador tem o `make`, há atalhos que usam `docker compose` por baixo. Rode `make` sem argumentos para ver a lista.

| Comando | O que faz |
| --- | --- |
| `make help` | Lista os comandos (é o padrão). |
| `make start` | Sobe o site em segundo plano, espera ele responder e mostra o endereço `http://localhost:5173/san-bithday/`. |
| `make down` | Para e remove os contêineres. |
| `make restart` | Para e sobe de novo. |
| `make logs` | Acompanha os logs (`Ctrl + C` para sair). |
| `make test` | Roda os testes automáticos uma vez. |
| `make typecheck` | Verifica os tipos com o TypeScript. |
| `make build` | Gera o build de produção em `dist/`. |
| `make preview` | Sobe o build de produção e mostra `http://localhost:4173/san-bithday/`. |
| `make shell` | Abre um terminal (`sh`) dentro do contêiner. |
| `make clean` | Remove contêineres, volumes e a pasta `dist/`. |

## Adicionar ou trocar fotografias

As fotos ficam na pasta `public/images/`. O site usa nomes fixos, chamados de "slots". Cada slot é um arquivo `.jpg` com um destes nomes:

| Slot | Arquivo |
| --- | --- |
| `steicy-01` | `steicy-01.jpg` |
| `steicy-02` | `steicy-02.jpg` |
| `steicy-03` | `steicy-03.jpg` |
| `steicy-04` | `steicy-04.jpg` |
| `steicy-05` | `steicy-05.jpg` |
| `steicy-06` | `steicy-06.jpg` |
| `casal-01` | `casal-01.jpg` |
| `casal-02` | `casal-02.jpg` |
| `colar` | `colar.jpg` |

Para trocar uma foto, copie a nova imagem para `public/images/` com **exatamente o mesmo nome** e substitua a antiga.

Para o site reconhecer o arquivo, o nome também precisa estar na lista `AVAILABLE_IMAGE_FILES` do arquivo `src/config/photos.ts`. Se um nome não estiver na lista, o site mostra um quadro elegante no lugar da foto, avisando qual arquivo está faltando.

Os nomes dos slots estão em `PHOTO_SLOTS`, no mesmo arquivo.

Observações:

- O `colar.jpg` já está incluído e declarado, então a foto do colar já aparece no capítulo 5.
- As fotos juntas têm cerca de **26 MB**. Isso deixa o site pesado no celular. Antes de publicar, reduza cada foto para cerca de **1600 px no lado maior**. Qualquer editor de imagens ou site de redimensionamento serve, e a qualidade continua ótima na tela.

## Adicionar música (opcional)

1. Copie o arquivo de música para `public/audio/musica.mp3`. O nome precisa ser exatamente esse. Crie a pasta `audio` dentro de `public` se ela não existir.
2. Abra `src/config/audio.ts` e declare o arquivo na lista:

   ```ts
   export const AVAILABLE_AUDIO_FILES: string[] = ["musica.mp3"];
   ```

Pronto. Aparece um botão discreto para tocar e pausar a música. Ela só toca depois que a pessoa clica no botão. Sem a declaração acima, o botão não aparece.

## Personalizar os textos

Todos os textos dos capítulos e a carta ficam em `src/config/content.ts`. Abra o arquivo em qualquer editor de texto, altere o que quiser (mantendo as aspas e a pontuação do código) e salve. Com `docker compose up app` rodando, o navegador atualiza sozinho.

## Gerar o build de produção

O build cria a versão final e otimizada do site, na pasta `dist/`:

```bash
docker compose run --rm app npm run build
```

Para ver essa versão pronta antes de publicar:

```bash
docker compose --profile preview up preview
```

Depois abra **http://localhost:4173/san-bithday/**.

## Publicar no GitHub Pages

O código está no repositório **`san-bithday`** (`hiago-math/san-bithday`). O Git fica na pasta raiz `san-bithday/`, e o site (esta pasta, `steicy-aniversario/`) é uma subpasta dele. O fluxo de publicação fica em `.github/workflows/deploy.yml`, na raiz do repositório. Ele roda `npm ci`, `npm run test:run` e `npm run build` dentro de `steicy-aniversario/` e publica a pasta `steicy-aniversario/dist`. Se algum teste falhar, nada é publicado.

O site usa o prefixo `/san-bithday/` (configurado em `vite.config.ts`), por isso o nome do repositório precisa continuar `san-bithday`.

> **Atenção:** no plano gratuito do GitHub, o GitHub Pages só funciona com repositório **público**. Se o repositório for privado, a publicação não está disponível.

### Configuração (uma única vez)

1. No GitHub, abra o repositório `san-bithday` e vá em **Settings → Pages**.
2. Em **Build and deployment → Source**, escolha **GitHub Actions**.
3. Envie o código para a branch `main` (veja a próxima seção). O envio dispara o fluxo automaticamente.

### Endereço do site

**https://hiago-math.github.io/san-bithday/**

Se a página não abrir de imediato, espere um ou dois minutos e atualize.

### Atualizar o site depois

Depois de alterar fotos, música ou textos, rode estes comandos na pasta raiz do repositório (`san-bithday/`):

```bash
git add .
git commit -m "Atualiza o presente"
git push origin main
```

Também é possível publicar sem alterar código: no GitHub, abra a aba **Actions**, escolha o fluxo **Deploy to GitHub Pages** e clique em **Run workflow** (`workflow_dispatch`).

### Acompanhar a publicação

Abra a aba **Actions** do repositório. Cada execução mostra duas etapas, `build` (instala, testa e gera o site) e `deploy` (publica). Quando as duas ficam com o ícone verde, a nova versão está no ar. Se aparecer um ícone vermelho, abra a execução para ver qual passo falhou.

Para ver a versão de produção no seu computador antes de enviar, use `docker compose --profile preview up preview` e abra `http://localhost:4173/san-bithday/`.