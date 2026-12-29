# Plano de Implementação: Steicy, meu Sol e minha Lua

## Visão Geral

Implementação da SPA React + TypeScript + Vite em `steicy-aniversario/`, mobile-first, com apresentação narrativa em 6 capítulos, configuração centralizada de conteúdo/fotos, animações CSS acessíveis, música opcional e publicação no GitHub Pages sob a base `/san-bithday/`. As tarefas formam um DAG incremental: fundações (projeto, config, navegação) → cenografia compartilhada → capítulos 1 a 6 (em ordem, cada um dependendo do anterior para estados de conteúdo/navegação) → fotos reais → qualidade/build → publicação. Testes de propriedade e unitários acompanham cada núcleo lógico; tarefas de teste opcionais estão marcadas com `*`.

## Regra de ambiente: somente Docker

Nenhuma dependência (Node, npm, etc.) deve ser instalada na máquina local. Todo comando de instalação, desenvolvimento, teste, build e preview roda dentro de contêiner via `docker compose run --rm app <comando>` (ex.: `docker compose run --rm app npm test`, `docker compose run --rm app npx tsc --noEmit`). `node_modules` fica em volume Docker, não no host. Os sub-agentes devem usar esses comandos em vez de `npm`/`node` locais.

## Tarefas

- [x] 0. Dockerizar o ambiente de desenvolvimento
  - Criar `steicy-aniversario/Dockerfile` (imagem `node:20-alpine`, `WORKDIR /app`, `npm ci`), `docker-compose.yml` (serviço `app` com bind mount do código, volume nomeado para `node_modules`, porta 5173 para `npm run dev -- --host`, serviço/perfil `preview` na porta 4173) e `.dockerignore`
  - Substituir `run-tests.sh` por script que executa `docker compose run --rm app npm test -- --run`; remover caminho de Node local
  - Validar: `docker compose run --rm app npm test -- --run` e `docker compose run --rm app npm run build`
  - _Requirements: 10.1_

- [x] 1. Criar o projeto base Vite + React + TypeScript
  - Criar `steicy-aniversario/` com `index.html` (`lang="pt-BR"`, título do site), `package.json`, `vite.config.ts` (com `base: "/san-bithday/"`), `tsconfig.json`, `src/main.tsx` e `src/App.tsx` esqueleto
  - Instalar dependências de dev/teste: `vitest`, `fast-check`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`; configurar Vitest (ambiente jsdom) e script `test`
  - Criar `src/styles/global.css` com variáveis do tema (`#080F25`, `#14213D`, `#F5C76B`, `#FFE3A3`, `#F4B8C5`, `#F8F5F0`), tipografia elegante com `clamp()`, reset mobile-first, `overflow-x: hidden` e `env(safe-area-inset-*)` no rodapé
  - _Requirements: 7.3, 7.5, 10.1_

- [x] 2. Criar a configuração centralizada de conteúdo com o roteiro integral
  - [x] 2.1 Implementar `src/config/content.ts` com `ChapterTexts` conforme as interfaces do design, preenchendo exatamente os textos dos capítulos 1 a 6 (incluindo emojis e acentuação) e o rótulo de reinício "Rever nossa história ☀️🌙"
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8_
  - [x] 2.2 Definir em `src/config/content.ts` a constante `LETTER_CANONICAL_TEXT` com o texto integral da carta (parágrafos exatos, preservando palavras, pontuação, acentos e emojis) e derivar `letterParagraphs` dela sem transformação
    - _Requirements: 4.1, 4.2_
  - [x] 2.3 Escrever testes de propriedade da fidelidade da configuração de conteúdo
    - **Property 4: Fidelidade da configuração de conteúdo**
    - **Validates: Requirements 3.1–3.9, 9.3**
    - **Property 5: Integridade integral da carta**
    - **Validates: Requirements 4.1, 4.2, 4.3**
    - Usar fast-check para iterar sobre campos/chaves da configuração; comparar a concatenação dos parágrafos da carta byte a byte contra a constante canônica (incluindo emojis UTF-8)

- [x] 3. Implementar o sistema de fotografias (slots, resolução e placeholders)
  - [x] 3.1 Implementar `src/config/photos.ts` com `PHOTO_SLOTS` (9 slots canônicos com `alt` respeitoso e sem legendas/datas inventadas), `PhotosConfig` (`heroSlot`, `sunStorySlot`, `timelineSlots`, `necklaceSlot`) e a lista `AVAILABLE_IMAGE_FILES` iniciada vazia; `colar` declarado sem arquivo até existir foto real
    - _Requirements: 3.5, 5.1, 5.7_
  - [x] 3.2 Implementar as funções puras `resolvePhoto(slotId, declaredFiles)` e `resolveGallery(slots, declaredFiles)` com caminhos sempre sob o prefixo `images/` e `src === undefined` para indisponíveis
    - _Requirements: 5.1, 5.2, 5.3, 10.1_
  - [x] 3.3 Implementar `src/components/PhotoFrame.tsx`: moldura dourada responsiva (`aspect-ratio` + `object-fit: cover`), estados foto/placeholder com mensagem identificando o arquivo esperado, `loading="lazy"` quando recebido pela galeria, transição suave de revelação e fallback em `onError` trocando para placeholder mantendo o layout estável
    - _Requirements: 5.3, 5.8, 5.9_
  - [x] 3.4 Escrever testes de propriedade da resolução de slots e da robustez sem fotos
    - **Property 6: Resolução de slots é biestável, determinística e monotônica**
    - **Validates: Requirements 5.1, 5.2, 5.3, 5.5**
    - **Property 7: Ausência total de fotos preserva a funcionalidade**
    - **Validates: Requirements 5.4, 8.2**
    - **Property 15: Caminhos de mídia permanecem relativos à base**
    - **Validates: Requirements 5.2, 10.1**
    - Gerar subconjuntos arbitrários de arquivos declarados com fast-check; cobrir conjunto vazio e monotonicidade da adição
  - [x] 3.5 Escrever testes unitários de casos-limite do `PhotoFrame`
    - Disparar `onError` na `<img>` e verificar troca para placeholder com layout estável; verificar atributos `loading` e `alt`
    - _Requirements: 5.8, 5.9_

- [x] 4. Implementar o modelo de navegação por capítulos
  - [x] 4.1 Implementar `src/hooks/useChapterNavigation.ts` com o redutor puro `chapterReducer` (eventos `next`/`prev`/`restart`, direção de transição e saturação) e o hook `useChapterNavigation(6)` retornando a API do design
    - _Requirements: 1.2, 1.3, 2.1, 2.2, 2.3, 2.4, 2.6_
  - [x] 4.2 Implementar `src/components/ProgressIndicator.tsx`: 6 pontos clicáveis que saltam para o capítulo correspondente (via `restart` + avanços ou estado direto do redutor, conforme o design), botões avançar/voltar persistentes com alvos ≥ 44 px e foco visível, exibição do capítulo corrente
    - _Requirements: 2.1, 2.5, 7.4_
  - [x] 4.3 Integrar navegação e transições no `src/App.tsx`: roteamento por índice, montagem de um único capítulo por vez com `key` e classes de transição por direção (`forward`/`backward`/`restart`)
    - _Requirements: 1.1, 1.3, 2.1_
  - [x] 4.4 Escrever testes de propriedade do redutor de navegação
    - **Property 1: Navegação permanece dentro dos limites de capítulos**
    - **Validates: Requirements 1.2, 1.3, 2.1, 2.2, 2.3**
    - **Property 2: Percurso completo e reinício da narrativa**
    - **Validates: Requirements 1.1, 2.4, 2.6**
    - Gerar sequências arbitrárias de eventos com fast-check (mínimo 100 iterações) e verificar invariante de faixa, avanço unitário e reinício
  - [x] 4.5 Escrever testes de renderização da navegação
    - Simular clique nos CTAs na ordem 1→6, clique nos pontos do indicador e reinício final, verificando capítulo único renderizado por vez
    - _Requirements: 1.1, 1.2, 2.5, 2.6_

- [x] 5. Implementar a cenografia compartilhada e o respeito a movimento reduzido
  - [x] 5.1 Implementar `src/components/scenery/StarField.tsx`, `SunOrb.tsx`, `MoonOrb.tsx` como SVG/CSS reutilizáveis (céu estrelado com brilho suave, Sol com respiração luminosa dourada, Lua prateada com iluminação sutil), parametrizáveis por tamanho/intensidade
    - _Requirements: 6.1_
  - [x] 5.2 Implementar `src/components/scenery/HeartParticles.tsx` com quantidade fixa pequena de partículas e `src/components/scenery/GoldDustTransition.tsx` para as partículas douradas da transição cinematográfica do capítulo 1
    - _Requirements: 6.4, 6.5_
  - [x] 5.3 Implementar `src/components/ReducedMotionGate.tsx` lendo `prefers-reduced-motion` via `matchMedia` e provendo contexto que desativa animações/temporizações; adicionar regras CSS globais (`animation: none; transition-duration: 0.01ms;`) sob a classe/atributo de movimento reduzido
    - _Requirements: 7.1_
  - [x] 5.4 Implementar `src/hooks/useTimedSequence.ts` com o contrato do design: sem habilitação por interação não avança; habilitado avança linha a linha até saturar; com movimento reduzido exibe todas as linhas integralmente
    - _Requirements: 1.4, 7.1_
  - [x] 5.5 Escrever testes de propriedade da sequência temporizada e do movimento reduzido
    - **Property 3: Sequência temporizada só avança após interação**
    - **Validates: Requirements 1.4**
    - **Property 12: Reduced_Motion preserva conteúdo e desativa animações**
    - **Validates: Requirements 7.1**
    - **Property 11: Quantidade limitada de partículas**
    - **Validates: Requirements 6.5**
  - [x] 5.6 Escrever testes unitários de cenografia e animações
    - **Property 13: Durações de entrada de animação dentro do limite**
    - **Validates: Requirements 7.2**
    - Verificar constantes de duração ≤ 900 ms, uso apenas de `transform`/`opacity` nos keyframes, presença de StarField/Sun/Moon nos capítulos que os exigem (exemplos dos requisitos 6.1–6.3)
    - _Requirements: 6.1, 6.2, 6.3, 7.2_

- [x] 6. Implementar o capítulo 1 — "Uma surpresa para você"
  - [x] 6.1 Implementar `src/components/Intro.tsx`: tela cheia com céu estrelado, Lua e Sol artísticos com brilho dourado suave, sequência temporizada iniciada somente pelo botão "Iniciar" discreto (interação) com os três textos do capítulo e CTA "Abrir meu presente ✨" que dispara `onNavigate("next")` com transição de partículas douradas
    - _Requirements: 1.4, 3.2, 6.1, 6.4_
  - [x] 6.2 Escrever testes de renderização do capítulo 1
    - Verificar textos em sequência a partir da configuração, CTA funcional e ausência de avanço automático antes da interação
    - _Requirements: 1.4, 3.2_

- [x] 7. Implementar o capítulo 2 — "26 voltas ao redor do Sol ☀️"
  - [x] 7.1 Implementar `src/components/Birthday.tsx`: título e subtítulo do capítulo, foto em destaque do `heroSlot` com moldura dourada elegante, iluminação suave, profundidade discreta, pequenas estrelas animadas, texto "Feliz 26 anos, meu amor!" e CTA "Continue nossa história ❤️"
    - _Requirements: 3.3, 5.10_
  - [x] 7.2 Escrever testes de renderização do capítulo 2
    - Cobrir hero disponível (com moldura) e indisponível (placeholder identificado), textos da configuração e CTA funcional
    - _Requirements: 3.3, 5.10_

- [x] 8. Implementar o capítulo 3 — "Desde fevereiro de 2018"
  - [x] 8.1 Implementar `src/components/Timeline.tsx`: marco "Fevereiro de 2018" com a frase do design, linha do tempo visual romântica e frase final de fechamento; sem datas/acontecimentos inventados (conteúdo só da configuração)
    - _Requirements: 3.4, 3.5_
  - [x] 8.2 Implementar `src/components/PhotoGallery.tsx`: álbum de memórias com um cartão por slot de `timelineSlots`, tamanhos variados, entrada progressiva das fotos e placeholders identificados quando indisponíveis
    - _Requirements: 5.11_
  - [x] 8.3 Escrever testes de propriedade da galeria e do álbum
    - **Property 10: Renderização de galeria com lazy loading e cartões por slot**
    - **Validates: Requirements 5.8, 5.10, 5.11, 5.12, 5.13**
    - Gerar subconjuntos declarados variados e verificar um cartão por slot, lazy loading e placeholders identificados

- [x] 9. Implementar o capítulo 4 — "Você é a minha luz"
  - [x] 9.1 Implementar `src/components/SunStory.tsx`: cenário com Sol dourado brilhando suavemente, fundo em transição gradual noite→amanhecer, sequência das quatro mensagens com destaque dourado delicado na linha final e fotografia de Steicy do `sunStorySlot` integrada ao cenário
    - _Requirements: 3.6, 5.12, 6.2_
  - [x] 9.2 Escrever testes de renderização do capítulo 4
    - Verificar sequência de mensagens da configuração, destaque aplicado à linha final, slot cênico foto/placeholder e classe de transição de fundo
    - _Requirements: 3.6, 5.12, 6.2_

- [x] 10. Implementar o capítulo 5 — "O Sol e a Lua"
  - [x] 10.1 Implementar `src/components/SunAndMoon.tsx`: composição cinematográfica com movimento orbital lento dos astros, aproximação simbólica com brilho delicado no encontro sem sobrepor textos, sequência dos textos do Sol e da Lua do design e representação simbólica SVG dos pingentes
    - _Requirements: 3.7, 6.3, 5.13_
  - [x] 10.2 Reservar espaço opcional da foto do colar no capítulo 5 usando `necklaceSlot` (`colar`): foto real quando disponível ou placeholder identificado com a nota do design; nunca simular foto do colar real
    - _Requirements: 5.13_
  - [x] 10.3 Escrever testes de renderização do capítulo 5
    - Verificar textos em sequência, presença dos SVGs dos pingentes, órbita/aproximação com textos renderizados e slot do colar como foto real ou placeholder identificado
    - _Requirements: 3.7, 5.13, 6.3_

- [x] 11. Implementar o capítulo 6 — "Minha carta para você"
  - [x] 11.1 Implementar `src/components/LoveLetter.tsx`: céu noturno com estrelas, Lua e iluminação dourada, cartão elegante de carta renderizando os parágrafos da configuração sem transformação (`white-space: pre-line` quando necessário), revelação gradual que respeita Reduced_Motion
    - _Requirements: 4.1, 4.2, 4.3_
  - [x] 11.2 Adicionar ao capítulo 6 a mensagem final "Feliz aniversário, Steicy! ❤️", coração dourado pulsando lentamente e o CTA "Rever nossa história ☀️🌙" disparando `onNavigate("restart")`
    - _Requirements: 2.6, 3.8_
  - [x] 11.3 Escrever testes de renderização da carta
    - Comparar o texto composto no DOM (incluindo emojis) contra a constante canônica, com e sem movimento reduzido
    - _Requirements: 4.1, 4.2, 4.3_

- [x] 12. Implementar o controle de música opcional
  - [x] 12.1 Implementar `src/components/MusicControl.tsx` com estados `hidden | paused | playing`, botão discreto para ativar/pausar/retomar, reprodução somente após clique e `catch` silencioso (sem propagação de erro) para qualquer falha de áudio; componente não renderiza quando o áudio não é declarado
    - _Requirements: 8.1, 8.2, 8.3, 8.4_
  - [x] 12.2 Escrever testes de propriedade e casos-limite do controle de música
    - **Property 14: Estados do controle de música são fechados e alternantes**
    - **Validates: Requirements 8.1, 8.3, 8.4**
    - Verificar também ausência de `play()` antes de interação e omissão do controle sem áudio (requisito 8.2)

- [x] 13. Copiar as fotografias reais do workspace para o projeto
  - [x] 13.1 Copiar de `fotos/` (raiz do workspace) para `steicy-aniversario/public/images/` apenas arquivos terminados em `.jpg` cujo nome não contenha `Zone.Identifier`, renomeando 6 arquivos escolhidos para `steicy-01.jpg`…`steicy-06.jpg` e 2 para `casal-01.jpg`, `casal-02.jpg`; não copiar nada para `colar.jpg` (slot permanece placeholder)
    - _Requirements: 5.6, 5.7_
  - [x] 13.2 Registrar em `AVAILABLE_IMAGE_FILES` (`src/config/photos.ts`) os nomes canônicos copiados e preencher `PhotosConfig` (hero, sunStory, timelineSlots com os 8 slots) para que todos os slots steicy/casal fiquem disponíveis e `colar` permaneça placeholder
    - _Requirements: 5.1, 5.5, 5.7_
  - [x] 13.3 Escrever testes de propriedade do filtro de cópia e da coerência da distribuição
    - **Property 8: Filtragem das fotos reais do workspace**
    - **Validates: Requirements 5.6**
    - **Property 9: Coerência da distribuição de slots com os arquivos copiados**
    - **Validates: Requirements 5.7, 5.3**
    - Incluir teste de integração leve: arquivos canônicos existem em `public/images/` e a lista declarada é coerente com eles
  - [x] 13.4 Escrever teste de integração do site sem nenhuma foto
    - Executar a suíte de renderização com `AVAILABLE_IMAGE_FILES` vazia (via override/mocaridade da configuração) garantindo os 6 capítulos funcionais com placeholders identificados
    - _Requirements: 5.4, 8.2_

- [x] 14. Checkpoint intermediário — qualidade e build
  - Executar `tsc --noEmit`, `vitest --run` e `vite build`; corrigir todos os erros. Se surgirem dúvidas, perguntar ao usuário.
  - _Requirements: 9.1, 9.2_

- [x] 15. Preparar a implantação no GitHub Pages
  - _Substituída pela spec `publicacao-github-pages` (base `/san-bithday/`, workflow na raiz do repositório)._
  - [x] 15.1 Criar `.github/workflows/deploy.yml` disparando em `push` na `main`: `actions/checkout@v4`, `actions/setup-node@v4`, build, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4`; permissões mínimas (`contents: read`, `pages: write`, `id-token: write`); nenhum token/segredo
    - _Requirements: 10.2_
  - [x] 15.2 Revisar todos os caminhos do app e do `index.html` para uso exclusivo da base `/san-bithday/` (sem URLs absolutas de domínio); validar com `vite preview` dentro do Docker (`docker compose run --rm --service-ports app npm run preview -- --host`)
    - _Requirements: 10.1_
  - [x] 15.3 Escrever verificação estática do workflow de deploy
    - Teste que confere presença das ações oficiais, permissões declaradas e ausência de segredos no `deploy.yml`
    - _Requirements: 10.2_

- [x] 16. Escrever o README em português do Brasil para iniciante
  - _Substituída pela spec `publicacao-github-pages` (README e publicação no repositório `san-bithday`)._
  - [x] 16.1 Criar `steicy-aniversario/README.md` com as seções exigidas: descrição do presente, instalação das dependências, pré-requisito único: Docker; execução local (`docker compose up`, `docker compose run --rm app npm test`), sem instalar Node, adicionar/trocar fotografias (nomes canônicos dos slots e `AVAILABLE_IMAGE_FILES`), adicionar música (`public/audio/musica.mp3`), personalizar textos (`src/config/content.ts`), gerar build de produção, publicar no GitHub Pages (criar repositório `san-bithday`, enviar o código, habilitar Pages com fonte "GitHub Actions", conferir `https://USUARIO.github.io/san-bithday/`) e como atualizar o site depois
    - _Requirements: 10.3, 10.4_

- [x] 17. Checkpoint final — verificação completa antes da entrega
  - Executar toda a suíte (`vitest --run`), `tsc --noEmit` e `vite build`; conferir presença dos textos integrais dos 6 capítulos e da carta, funcionamento dos CTAs, placeholders apenas para `colar.jpg`, README completo e workflow de deploy sem segredos. Corrigir qualquer pendência; se surgirem dúvidas, perguntar ao usuário. Não afirmar que o site foi publicado — a publicação é verificada pelo próprio usuário conforme o README.
  - _Requirements: 9.1, 9.2, 9.3, 10.4_

- [x] 18. Criar Makefile para testar localmente via Docker
  - Criar `steicy-aniversario/Makefile` com alvos `start` (sobe o dev server em background e, ao final, imprime a URL de acesso `http://localhost:5173/san-bithday/`), `down`, `restart`, `logs`, `test`, `typecheck`, `build`, `preview` (imprime `http://localhost:4173/san-bithday/`), `shell`, `clean` e `help` (alvo padrão); tudo via `docker compose`, sem Node no host; documentar os alvos no README
  - _Requirements: 10.3_

## Notas

- Dependências do DAG: 1 → 2/3/4 (fundações) → 5 (cenografia) → 6 → 7 → 8 → 9 → 10 → 11 (capítulos em ordem narrativa, cada um montado sobre navegação/config/cenografia prontas) → 12 (música independente dos capítulos) → 13 (fotos reais após slots existirem) → 14 (checkpoint) → 15/16 (publicação e documentação) → 17 (checkpoint final)
- Tarefas marcadas com `*` são opcionais (testes) e podem ser adiadas para um MVP mais rápido; recomenda-se mantê-las, pois os testes de propriedade cobrem as propriedades de corretude 1–15 do design
- Cada tarefa referencia requisitos específicos para rastreabilidade até `requirements.md`
- Os testes de propriedade usam fast-check com mínimo de 100 iterações por propriedade e referenciam a propriedade correspondente do design
