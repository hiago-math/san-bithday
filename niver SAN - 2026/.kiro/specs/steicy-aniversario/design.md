# Documento de Design: Steicy, meu Sol e minha Lua

## Visão Geral

Site romântico, cinematográfico e interativo de aniversário (26 anos) para Steicy, desenvolvido como uma apresentação narrativa em 6 capítulos que desenrolam a metáfora "meu Sol e minha Lua": o presente físico é um colar com dois pingentes (ela fica com o Sol perto do coração; ele fica com a Lua, esperando o reencontro). A experiência tem começo, desenvolvimento e final — da tela de surpresa inicial à carta final — e finaliza com um botão que reinicia a história.

A implementação é uma SPA em React 18 + TypeScript + Vite, com CSS moderno (custom properties, keyframes, clamp() tipográfico), SVG decorativo desenhado à mão (céu estrelado, Sol, Lua) e animações exclusivamente CSS (sem bibliotecas de animação). O site é mobile-first (telas ≥ 320px), hospedado no GitHub Pages sob um subdiretório (`/steicy-aniversario/`), com sistema centralizado de conteúdo textual (`config/content.ts`) e de fotografias (`config/photos.ts`) que tolera ausência de arquivos (placeholders elegantes e identificados) e aceita a inclusão de fotos reais sem mudanças de código de componente.

Todas as imagens reais disponíveis no workspace (`fotos/`) devem ser copiadas para `public/images/` com nomes canônicos de slot (veja "Sistema de Fotografias"), ignorando qualquer arquivo `*Zone.Identifier`. O slot `colar.jpg` permanece placeholder até o usuário fornecer a foto do colar.

## Arquitetura

A aplicação é uma máquina de estados de capítulos controlada por um hook puro (`useChapterNavigation`), sem dependência de scroll. Cada capítulo é um componente React autocontido que recebe props de conteúdo vindas dos arquivos de configuração. Camadas: configuração (content/photos) → lógica de navegação (hook puro, testável) → componentes de capítulo (UI) → elementos compartilhados (fundo estrelado, Sol, Lua, partículas) → infraestrutura (Vite, base path, GitHub Actions).

```mermaid
graph TD
    A[App.tsx] --> B[useChapterNavigation hook]
    A --> C[ChapterRouter por índice]
    A --> D[MusicControl]
    A --> E[ProgressIndicator]
    C --> F[Intro cap.1]
    C --> G[Birthday cap.2]
    C --> H[Timeline cap.3]
    C --> I[SunStory cap.4]
    C --> J[SunAndMoon cap.5]
    C --> K[LoveLetter cap.6]
    F & G & H & I & J & K --> L[SharedScene: StarField / Sun / Moon / Particles]
    F & G & H & I & J & K --> M[PhotoFrame via config/photos.ts]
    D --> N[public/audio/musica.mp3 opcional]
```

### Modelo de navegação

```mermaid
sequenceDiagram
    participant U as Usuária (Steicy)
    participant App as App.tsx
    participant Nav as useChapterNavigation
    participant Cap as Componente do capítulo

    U->>App: clique em "Abrir meu presente ✨"
    App->>Nav: next()
    Nav-->>App: índice 1 (capítulo 2), direção "forward"
    App->>Cap: monta capítulo com transição de entrada
    U->>App: clique em "Continue nossa história ❤️"
    App->>Nav: next()
    Note over Nav: índice limitado a [0..5]
    U->>App: clique em botão "voltar" (indicador/rodapé)
    App->>Nav: prev()
    U->>App: clique em "Rever nossa história ☀️🌙" no cap. 6
    App->>Nav: restart()
    Nav-->>App: índice 0, direção "restart"
```

## Componentes e Interfaces

Todos os trechos de código estão em TypeScript/TSX — linguagem detectada a partir do pedido explícito (React + TypeScript + Vite).

### Hook puro de navegação (lógica testável)

```ts
// src/hooks/useChapterNavigation.ts
export type ChapterIndex = 0 | 1 | 2 | 3 | 4 | 5;
export type NavDirection = "forward" | "backward" | "restart";
export type NavEvent = "next" | "prev" | "restart";

export interface ChapterNavigationState {
  index: ChapterIndex;      // capítulo atualmente renderizado
  direction: NavDirection;  // orienta a animação CSS de transição
}

export interface ChapterNavigationApi {
  state: ChapterNavigationState;
  next(): void;    // avanço único; saturação no último capítulo (sem efeito)
  prev(): void;    // retorno único; saturação no primeiro capítulo (sem efeito)
  restart(): void; // retorna ao capítulo 0 com direção "restart"
}

export function useChapterNavigation(totalChapters: number): ChapterNavigationApi;
```

**Pré-condições:** `totalChapters >= 1`.
**Pós-condições:** `0 <= state.index < totalChapters` em todo momento; eventos de saturação (`next` no último, `prev` no primeiro) não alteram o índice; `restart()` sempre produz índice 0.

### Contrato de capítulo

```tsx
// cada capítulo implementa este contrato informal
interface ChapterProps {
  content: ContentConfig;                 // de src/config/content.ts
  photos: PhotosConfig;                   // de src/config/photos.ts
  onNavigate: (event: NavEvent) => void;  // disparado pelos CTAs do capítulo
}
```

### Componentes principais

| Componente | Arquivo | Responsabilidade |
|---|---|---|
| `App` | `src/App.tsx` | Estado de navegação, roteamento por índice, transição entre capítulos, montagem de `MusicControl` e `ProgressIndicator` |
| `Intro` | `src/components/Intro.tsx` | Capítulo 1: surpresa, céu estrelado, Lua/Sol SVG, sequência de textos temporizada (só após interação), CTA "Abrir meu presente ✨" |
| `Birthday` | `src/components/Birthday.tsx` | Capítulo 2: foto em destaque de Steicy com moldura dourada, estrelas pequenas animadas, CTA |
| `Timeline` | `src/components/Timeline.tsx` | Capítulo 3: linha do tempo "Desde fevereiro de 2018" + álbum de memórias (`PhotoGallery`) sem datas inventadas |
| `SunStory` | `src/components/SunStory.tsx` | Capítulo 4: fundo noite→amanhecer, mensagens em sequência, destaque dourado, foto integrada |
| `SunAndMoon` | `src/components/SunAndMoon.tsx` | Capítulo 5: composição orbital SVG de Sol e Lua, aproximação simbólica com brilho, espaço reservado para foto do colar |
| `LoveLetter` | `src/components/LoveLetter.tsx` | Capítulo 6: carta com texto integral preservado, coração dourado pulsando, CTA de reinício |
| `PhotoGallery` | `src/components/PhotoGallery.tsx` | Álbum de cartões em tamanhos variados com entrada progressiva e lazy loading |
| `PhotoFrame` | `src/components/PhotoFrame.tsx` | Moldura dourada responsiva com estados: foto real / placeholder identificado |
| `MusicControl` | `src/components/MusicControl.tsx` | Botão discreto ativar/pausar/retomar; falhas de áudio nunca propagam erro |
| `ProgressIndicator` | `src/components/ProgressIndicator.tsx` | Indicador visual de progresso clicável (6 pontos) + botões avançar/voltar persistentes |
| `StarField` | `src/components/scenery/StarField.tsx` | Céu estrelado SVG/CSS com brilho suave parametrizável por capítulo |
| `SunOrb` / `MoonOrb` | `src/components/scenery/SunOrb.tsx`, `MoonOrb.tsx` | Sol com respiração luminosa e Lua prateada reutilizáveis |
| `HeartParticles` | `src/components/scenery/HeartParticles.tsx` | Partículas românticas discretas em momentos específicos |
| `ReducedMotionGate` | `src/components/ReducedMotionGate.tsx` | Lê `prefers-reduced-motion` e expõe contexto para desativar animações |

### Sistema de conteúdo (`src/config/content.ts`)

```ts
export interface ChapterTexts {
  intro: {
    opening: string;        // "Para a mulher que ilumina todos os meus dias…"
    nameReveal: string;     // "Steicy ❤️"
    universeLine: string;   // "Hoje, o universo inteiro celebra você."
    ctaLabel: string;       // "Abrir meu presente ✨"
  };
  birthday: {
    title: string;          // "26 voltas ao redor do Sol ☀️"
    subtitle: string;       // "E o universo ficou ainda mais bonito com você nele."
    body: string;           // "Feliz 26 anos, meu amor!"
    ctaLabel: string;       // "Continue nossa história ❤️"
  };
  timeline: {
    milestoneLabel: string; // "Fevereiro de 2018"
    milestoneBody: string;  // "Foi quando minha vida começou a brilhar de um jeito diferente."
    closingLine: string;    // "Desde fevereiro de 2018, você ilumina todos os meus dias."
    note: string;           // aviso ao usuário de onde adicionar legendas/datas reais
  };
  sunStory: {
    lines: string[];        // 4 mensagens em sequência, a última em destaque dourado
    highlightLine: string;  // "É VOCÊ QUEM ILUMINA TODOS OS MEUS DIAS."
    ctaLabel: string;
  };
  sunAndMoon: {
    sunLines: string[];     // textos do pingente Sol
    moonLines: string[];    // textos do pingente Lua
    necklacePlaceholderNote: string; // "Espaço reservado para a foto do colar"
    ctaLabel: string;
  };
  loveLetter: {
    letterParagraphs: string[]; // EXATAMENTE o texto integral do cap. 6 (ver Seção Carta)
    finaleLine: string;         // "Feliz aniversário, Steicy! ❤️"
    restartLabel: string;        // "Rever nossa história ☀️🌙"
  };
}

export const content: ChapterTexts; // única fonte verdadeira dos textos
```

### Sistema de fotografias (`src/config/photos.ts`)

```ts
export interface PhotoSlot {
  slotId: "steicy-01" | "steicy-02" | "steicy-03" | "steicy-04"
         | "steicy-05" | "steicy-06" | "casal-01" | "casal-02" | "colar";
  file: string;                 // nome do arquivo esperado em public/images/
  alt: string;                  // descrição respeitosa (pt-BR)
  caption?: string;             // opcional; ausente por padrão (sem datas inventadas)
}

export interface ResolvedPhoto {
  slot: PhotoSlot;
  available: boolean;           // se o arquivo foi declarado presente
  src?: string;                 // caminho relativo à base: "images/steicy-01.jpg"
}

export interface PhotosConfig {
  heroSlot: string;            // slot usado como foto grande do capítulo 2
  sunStorySlot: string;         // foto integrada ao cenário do capítulo 4
  timelineSlots: string[];      // slots do álbum do capítulo 3 (ordem de exibição)
  necklaceSlot: string;         // slot do capítulo 5 (colar)
}

/** Ponto único de resolução: devolve src ou marca como placeholder. */
export function resolvePhoto(slotId: string, declaredFiles: string[]): ResolvedPhoto;

/** Lista derivada para galeria com lazy loading. */
export function resolveGallery(slots: string[], declaredFiles: string[]): ResolvedPhoto[];
```

**Regras do sistema de fotos:**
1. `declaredFiles` provém de `AVAILABLE_IMAGE_FILES`, uma lista constante em `photos.ts` gerada no momento da cópia dos arquivos (fonte: `fotos/` do workspace). Adicionar uma foto ao projeto = copiar o arquivo para `public/images/` + registrar o nome na lista; componentes não mudam.
2. `resolvePhoto` retorna `available: false` quando o `file` do slot não está em `declaredFiles`; nesse caso `PhotoFrame` renderiza placeholder elegante com o texto "Fotografia ainda não adicionada — coloque o arquivo `{file}` em `public/images/`".
3. Nunca exibir fotos de desconhecidos. Sem arquivos declarados, todos os slots mostram placeholders e o site continua funcional.
4. `colar` permanece placeholder (`available: false`) até a foto real existir; `SunAndMoon` reserva espaço opcional dedicado.
5. Imagens usam `loading="lazy"`, `object-fit: cover`, `aspect-ratio` controlado por CSS e transições CSS suaves de opacidade no carregamento.

**Cópia das fotos reais:** as 27 fotos `.jpg` da pasta `fotos/` (ignorando `*Zone.Identifier`) devem ser copiadas para `public/images/`. Nomes candidatos presentes na pasta incluem `IMG_20251013_*.jpg`, `IMG_20251014_*.jpg`, `IMG_20251015_*.jpg`, `IMG_20251017_*.jpg`, `IMG_20251229_*.jpg`, `IMG_20260503_*.jpg`, `IMG_20260621_*.jpg`. A tarefa de cópia deve: enumerar somente arquivos terminados em `.jpg` (excluindo qualquer nome contendo `Zone.Identifier`), escolher 6 para os slots `steicy-01..06` e 2 para `casal-01..02` (priorizando, se possível, fotos onde Steicy aparece sozinha nos slots "steicy" e fotos do casal nos slots "casal"; como não há metadados confiáveis, qualquer distribuição válida é aceita e documentada em README para o usuário trocar), copiar renomeando para o nome canônico do slot (`steicy-01.jpg`, …, `casal-01.jpg`, `casal-02.jpg`) e registrar os nomes canônicos em `AVAILABLE_IMAGE_FILES`. O slot `colar` não recebe cópia.

### Sistema de música (`src/components/MusicControl.tsx`)

```ts
interface MusicControlProps { audioSrc?: string; } // "audio/musica.mp3" quando declarado
// Estados: "hidden" (sem arquivo) | "paused" | "playing"
```

Reprodução somente após clique (política de autoplay). `Audio.play()` é tratado com `catch` silencioso: qualquer falha de áudio apenas mantém o botão em estado pausado, jamais interrompe a apresentação. Sem arquivo declarado, o componente não renderiza. Sem músicas protegidas — o arquivo `public/audio/musica.mp3` é fornecido pelo usuário.

## Algoritmos-chave com especificação formal

### Algoritmo 1: Redutor de navegação de capítulos

```ts
// src/hooks/useChapterNavigation.ts (núcleo puro, extraído para navegação testável)
export function chapterReducer(
  state: ChapterNavigationState,
  event: NavEvent,
  totalChapters: number
): ChapterNavigationState {
  switch (event) {
    case "next":
      return state.index < totalChapters - 1
        ? { index: (state.index + 1) as ChapterIndex, direction: "forward" }
        : state; // saturação no último capítulo
    case "prev":
      return state.index > 0
        ? { index: (state.index - 1) as ChapterIndex, direction: "backward" }
        : state; // saturação no primeiro capítulo
    case "restart":
      return { index: 0, direction: "restart" };
  }
}
```

**Pré-condições:** `totalChapters >= 1`; `0 <= state.index < totalChapters`.
**Pós-condições:** para qualquer evento, o novo índice permanece em `[0, totalChapters-1]`; `next` incrementa em no máximo 1; `prev` decrementa em no máximo 1; `restart` fixa índice 0.
**Invariante de laço:** ausente (função sem laços); o invariante global é o limitador de faixa acima em cada transição.

### Algoritmo 2: Resolução de slot de fotografia

```ts
export function resolvePhoto(slotId: string, declaredFiles: string[]): ResolvedPhoto {
  const slot = PHOTO_SLOTS.find((s) => s.slotId === slotId);
  // Pré-condição: slotId corresponde a um slot declarado em PHOTO_SLOTS
  const available = declaredFiles.includes(slot.file);
  return {
    slot,
    available,
    src: available ? `images/${slot.file}` : undefined,
  };
}
```

**Pré-condições:** `slotId` existe em `PHOTO_SLOTS`; `declaredFiles` é uma lista de nomes sem caminho.
**Pós-condições:** `available === declaredFiles.includes(slot.file)`; quando `available`, `src` termina com `slot.file`; quando não, `src === undefined` e o componente renderiza placeholder identificado.
**Invariante:** nenhum slot resolve para caminho fora de `images/`.

### Algoritmo 3: Sequência temporizada de textos (capítulos 1, 4 e 5)

```tsx
// padrão usado por Intro, SunStory e SunAndMoon
function useTimedSequence(lines: string[], stepMs: number, enabled: boolean) {
  // estado: índice da linha visível
  // efeito: quando "enabled" vira true (após interação), avança o índice a cada stepMs
  //         até o comprimento de lines; saturação no último índice
  // pré-condição: lines.length >= 1; stepMs > 0
  // pós-condição: índice permanece em [0, lines.length - 1]; com prefers-reduced-motion,
  //              todas as linhas ficam visíveis simultaneamente (sem temporização)
}
```

**Pré-condições:** linha inicial visível imediatamente; temporização só inicia após interação do usuário (capítulo 1 nunca começa sozinho).
**Pós-condições:** todas as linhas exibidas ao final da sequência; reinício da história reinicia as sequências.
**Invariante:** `0 <= índiceVisível < lines.length` em todo instante.

### Algoritmo 4: Caminho relativo à base do GitHub Pages

```ts
// vite.config.ts
export default defineConfig({
  base: "/steicy-aniversario/",
});
```

Todos os `src` de mídia usam caminhos relativos à base (`images/…`, `audio/…`) resolvidos pela raiz da aplicação Vite, nunca URLs absolutas de domínio. O `index.html` não referencia recursos fora do subdiretório.

## Exemplo de uso

```tsx
// src/App.tsx (esqueleto)
const TOTAL_CHAPTERS = 6;

export default function App() {
  const nav = useChapterNavigation(TOTAL_CHAPTERS);
  const { state } = nav;
  const Chapter = [Intro, Birthday, Timeline, SunStory, SunAndMoon, LoveLetter][state.index];

  return (
    <ReducedMotionGate>
      <main className={`chapter chapter--${state.index} enter-${state.direction}`} key={state.index}>
        <Chapter content={content} photos={photosConfig} onNavigate={navDispatch(nav)} />
      </main>
      <ProgressIndicator total={TOTAL_CHAPTERS} current={state.index}
        onNext={nav.next} onPrev={nav.prev} onRestart={nav.restart} />
      <MusicControl audioSrc={declaredAudio ? "audio/musica.mp3" : undefined} />
    </ReducedMotionGate>
  );
}
```

## Modelo de dados (resumo)

- `ContentConfig` (`config/content.ts`): textos por capítulo, incluindo a carta integral.
- `PhotosConfig` + `PHOTO_SLOTS` + `AVAILABLE_IMAGE_FILES` (`config/photos.ts`): slots canônicos, arquivos declarados e resolução foto/placeholder.
- Estado de música: literal de união `"hidden" | "paused" | "playing"`.
- Estado de navegação: `{ index, direction }` conforme interfaces acima.

## Preservação integral da carta (capítulo 6)

`LoveLetter` renderiza os parágrafos a partir de `content.loveLetter.letterParagraphs` com `white-space: pre-line` onde necessário, preservando **exatamente** palavras, pontuação, acentos e emojis, sem reescrita, correção ou normalização:

```
Feliz 26 anos, meu amor! ☀️🌙
Steicy, você sempre diz que eu sou o seu Sol por causa do meu calor, mas a verdade é que é você quem ilumina todos os meus dias desde fevereiro de 2018.
Por isso, nesse colar, eu quero que o Sol fique com você — para que, onde quer que você esteja, você sinta o meu abraço, o meu calor e lembre que eu estou sempre aí perto do seu coração. E eu fico com a Lua, esperando o momento em que a gente se encontra e se atrai de novo.
Obrigado por ser essa mulher tão meiga, carinhosa e parceira em todos os momentos. Que esse novo ciclo seja tão doce e incrível quanto você é para mim.
Te amo hoje e sempre! ❤️
```

O texto vive como constante em `config/content.ts` e é consumido sem transformação. Testes automatizados comparam a concatenação renderizada contra a constante byte a byte (inclusive emojis UTF-8).

## Abordagem de animações e acessibilidade

- **Animações**: keyframes CSS (`twinkle`, `breathe`, `orbit`, `float`, `pulse-slow`, `fade-up`) aplicadas via classes; orquestração por `animation-delay`. Durações curtas (≤ 900 ms para entradas), loops lentos para respiração/orbitação.
- **Céu/astros**: SVG declarativo com gradientes (`radialGradient` dourado, prateado) e `filter` leve; Sol e Lua são componentes reutilizados com props de tamanho/intensidade. A aproximação Sol–Lua do capítulo 5 é animação `transform` com curva suave e brilho delicado no encontro, mantendo os textos fora da área de sobreposição.
- **prefers-reduced-motion**: `ReducedMotionGate` consulta a media query; quando ativa, keyframes são desativados via CSS (`animation: none; transition-duration: 0.01ms;`), sequências temporizadas exibem todas as linhas de uma vez e transições de capítulo são cortes simples de opacidade. A revelação gradual da carta também respeita essa preferência.
- **Contraste e legibilidade**: textos principais em `#F8F5F0`/`#FFE3A3` sobre fundos `#080F25`/`#14213D`; alvos de toque ≥ 44 px; tipografia com `clamp()` e altura de linha folgada; `lang="pt-BR"` no `index.html`; foco visível em botões.
- **Layout**: mobile-first, `min-width: 320px`, sem scroll horizontal (`overflow-x: hidden` + larguras fluidas), `env(safe-area-inset-*)` no rodapé de navegação, `aspect-ratio` nas fotos com `object-fit: cover`.
- **Performance**: sem bibliotecas de animação ou imagens pesadas além das fotos do usuário; partículas em quantidade fixa pequena; animações limitadas a `transform`/`opacity`.

## Tratamento de erros

### Cenário 1: fotografia ausente
**Condição:** slot resolvido com `available: false`.
**Resposta:** `PhotoFrame` renderiza placeholder elegante com identificação do arquivo esperado.
**Recuperação:** ao copiar o arquivo com o nome canônico e registrá-lo em `AVAILABLE_IMAGE_FILES`, a foto passa a aparecer automaticamente na próxima execução/build.

### Cenário 2: arquivo de áudio ausente ou falha de reprodução
**Condição:** `public/audio/musica.mp3` não existe, ou `Audio.play()` rejeita.
**Resposta:** componente oculto ou botão mantido em "pausado"; erro capturado e registrado apenas no console em nível `warn`.
**Recuperação:** nenhuma interrupção da apresentação; adicionar o arquivo e recarregar habilita o controle.

### Cenário 3: imagem declarada quebra no carregamento (`onError`)
**Condição:** arquivo listado mas o download falha no GitHub Pages.
**Resposta:** `PhotoFrame` troca para o estado de placeholder em tempo de execução.
**Recuperação:** o layout permanece estável (`aspect-ratio` reservado), sem quebra visual.

### Cenário 4: navegação em saturação
**Condição:** `next` no capítulo 6 ou `prev` no capítulo 1 via indicador de progresso.
**Resposta:** reducer mantém o estado atual (sem avançar/retroceder); o CTA principal de cada capítulo segue disponível. No capítulo 6, o CTA é o reinício da história.

## Estratégia de testes

### Testes unitários (Vitest)
- `chapterReducer`: avanço, retorno, saturação e reinício.
- `resolvePhoto`/`resolveGallery`: presença/ausência em `AVAILABLE_IMAGE_FILES`, caminhos relativos à base.
- Constante da carta: igualdade exata do texto integral (incluindo emojis) com o bloco canônico.

### Testes baseados em propriedades (Vitest + fast-check)
Cobrem as propriedades universais listadas na seção "Propriedades de Corretude", com foco na lógica pura (navegação, resolução de fotos, integridade da carta). Mínimo de 100 iterações por propriedade.

### Testes de integração/renderização (Vitest + @testing-library/react)
- Renderização dos 6 capítulos com e sem fotos declaradas (placeholders presentes e identificados).
- Clique nos CTAs alterna capítulos na ordem 1→2→3→4→5→6 e o CTA final retorna ao capítulo 1.
- `MusicControl` não renderiza sem áudio; com áudio simulado, falha de `play()` não lança erro.
- Verificação de textos-chave por capítulo (incluindo o destaque do capítulo 4).
- Respeito a `prefers-reduced-motion` (classe/atributo aplicado desativa animações).

### Verificações de build e publicação
- `tsc --noEmit` sem erros; `vite build` conclui; `vite preview` serve a base `/steicy-aniversario/`.
- Workflow GitHub Actions oficial (checkout → setup-node → build → configure-pages → upload-pages-artifact → deploy-pages) com permissões mínimas (`contents: read`, `pages: write`, `id-token: write`) e sem credenciais.

## Considerações de performance

- Sem dependências além do runtime necessário (React, Vite, TypeScript, Vitest, fast-check, testing-library em dev).
- Fotos carregadas com `loading="lazy"`; apenas a foto em destaque do capítulo corrente é prioritária.
- Animações restritas a `transform`/`opacity`; quantidade fixa e pequena de partículas.

## Considerações de segurança

- Site estático sem dados pessoais além do primeiro nome e das fotos fornecidas pelo próprio usuário; sem formulários, sem armazenamento, sem cookies.
- Workflow usa somente ações oficiais com permissões mínimas; nenhum token/segredo.
- Atributos `alt` respeitosos; nenhum conteúdo de terceiros embutido.

## Dependências

- Runtime/build: `react`, `react-dom`, `typescript`, `vite`, `@vitejs/plugin-react`.
- Dev/teste: `vitest`, `fast-check`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`.
- Infraestrutura de publicação: `actions/checkout@v4`, `actions/setup-node@v4`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`, `actions/deploy-pages@v4`.

## Implantação no GitHub Pages

- Repositório sugerido: `steicy-aniversario` (usuário substitui pelo próprio login).
- URL final: `https://USUARIO.github.io/steicy-aniversario/`.
- `vite.config.ts` com `base: "/steicy-aniversario/"`.
- `.github/workflows/deploy.yml` dispara em `push` na branch `main`, executa build e publica o artefato via GitHub Pages; nenhuma etapa presume acesso à conta do usuário.
- O README orienta os passos exatos: criar o repositório, subir o projeto, habilitar Pages com fonte "GitHub Actions" e conferir a URL; o site é considerado publicado somente após verificação pelo próprio usuário.

## Propriedades de Corretude

*Uma propriedade é uma característica ou comportamento que deve ser verdadeiro em todas as execuções válidas do sistema — essencialmente, uma afirmação formal sobre o que o sistema deve fazer. As propriedades servem de ponte entre as especificações legíveis por humanos e garantias de correção verificáveis por máquina.*

As propriedades abaixo foram consolidadas após análise de todos os critérios de aceitação de `requirements.md` (propriedades redundantes foram fundidas; critérios puramente visuais/documentais ou de infraestrutura ficam como exemplos, casos-limite ou verificações de build/documentação, anotados na estratégia de testes).

### Propriedade 1: Navegação permanece dentro dos limites de capítulos

*Para qualquer* sequência arbitrária de eventos de navegação (`next`, `prev`, `restart`) partindo de qualquer estado válido, o índice de capítulo resultante permanece sempre dentro de `[0, totalChapters-1]`; `next` avança no máximo um capítulo, `prev` retrocede no máximo um, e eventos em saturação (último/primeiro capítulo) não alteram o estado.

**Validates: Requirements 1.2, 1.3, 2.1, 2.2, 2.3**

### Propriedade 2: Percurso completo e reinício da narrativa

*Para qualquer* estado inicial válido, aplicar `next` repetidamente percorre os capítulos em ordem crescente exata (1→2→3→4→5→6) até saturar no último; um único `restart` retorna ao capítulo 1 com direção de transição de reinício e com as sequências temporizadas em estado inicial.

**Validates: Requirements 1.1, 2.4, 2.6**

### Propriedade 3: Sequência temporizada só avança após interação

*Para qualquer* sequência de linhas e qualquer estado com reprodução não habilitada por interação do usuário, o índice de linha visível permanece no índice inicial (0) independentemente do tempo decorrido; e quando habilitada, o índice permanece sempre em `[0, lines.length-1]` até a saturação na última linha.

**Validates: Requirements 1.4**

### Propriedade 4: Fidelidade da configuração de conteúdo

*Para qualquer* execução da aplicação, todos os textos renderizados nos 6 capítulos (títulos, subtítulos, linhas de sequência, mensagens de destaque, rótulos de CTA e mensagens de placeholder) são iguais aos valores definidos em `src/config/content.ts` e `src/config/photos.ts`; esses valores, por sua vez, são exatamente iguais ao roteiro canônico do presente (incluindo pontuações, acentos e emojis) e não contêm textos genéricos de demonstração.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 9.3**

### Propriedade 5: Integridade integral da carta

*Para qualquer* renderização do capítulo 6, com ou sem Reduced_Motion, o texto composto pelos parágrafos da configuração de conteúdo é exatamente igual à constante da carta (palavras, pontuação, acentos e emojis preservados byte a byte, sem reescrita ou normalização).

**Validates: Requirements 4.1, 4.2, 4.3**

### Propriedade 6: Resolução de slots é biestável, determinística e monotônica

*Para qualquer* slot declarado e qualquer conjunto de arquivos declarados, `resolvePhoto` marca o slot como disponível se e somente se o nome canônico do arquivo do slot pertence ao conjunto; quando disponível, o caminho gerado termina com o nome do arquivo sob o prefixo `images/`; quando indisponível, nenhum caminho é gerado e a renderização exibe Placeholder de foto que identifica o arquivo esperado; e para qualquer conjunto declarado, adicionar o nome canônico de um slot torna exatamente esse slot disponível sem tornar indisponível qualquer slot que já estava disponível.

**Validates: Requirements 5.1, 5.2, 5.3, 5.5**

### Propriedade 7: Ausência total de fotos preserva a funcionalidade

*Para qualquer* conjunto de slots e qualquer subconjunto de arquivos declarados (incluindo o conjunto vazio), todos os slots indisponíveis resolvem para Placeholder de foto, nenhum componente quebra e a navegação entre os 6 capítulos permanece integralmente funcional.

**Validates: Requirements 5.4, 8.2**

### Propriedade 8: Filtragem das fotos reais do workspace

*Para qualquer* lista de nomes de arquivos da pasta `fotos/`, o filtro de cópia seleciona apenas nomes terminados em `.jpg` que não contenham `Zone.Identifier`, e o resultado é subconjunto da lista original; os nomes reais presentes na pasta (padrões `IMG_20251013_*` a `IMG_20260621_*`) satisfazem esse filtro.

**Validates: Requirements 5.6**

### Propriedade 9: Coerência da distribuição de slots com os arquivos copiados

*Para a* configuração final do projeto, todos os slots `steicy-01`…`steicy-06` e `casal-01`…`casal-02` resolvem como disponíveis com caminhos sob `images/` correspondentes aos arquivos copiados para `public/images/`, e o slot `colar` resolve como indisponível (Placeholder de foto) enquanto o arquivo real não existir.

**Validates: Requirements 5.7, 5.3**

### Propriedade 10: Renderização de galeria com lazy loading e cartões por slot

*Para qualquer* conjunto de arquivos declarados, o capítulo 3 renderiza exatamente um cartão por slot do álbum, cada cartão exibindo a fotografia disponível (com `loading="lazy"` e proporção controlada) ou o Placeholder de foto identificado; e o capítulo 2 renderiza o slot de destaque (foto em moldura dourada ou placeholder identificado) e o capítulo 4 renderiza o slot cênico do amanhecer; e o capítulo 5 contém os SVGs simbólicos dos pingentes Sol e Lua com o slot `colar` exibido apenas como foto real ou placeholder identificado, nunca como imagem simulando o colar real.

**Validates: Requirements 5.8, 5.10, 5.11, 5.12, 5.13**

### Propriedade 11: Quantidade limitada de partículas

*Para qualquer* renderização com partículas românticas ativas, a quantidade de elementos de partícula é menor ou igual ao limite fixo pequeno definido na configuração de cenografia.

**Validates: Requirements 6.5**

### Propriedade 12: Reduced_Motion preserva conteúdo e desativa animações

*Para qualquer* capítulo renderizado com `prefers-reduced-motion` ativo, todas as linhas das sequências temporizadas ficam visíveis integralmente, a classe/atributo de movimento reduzido está aplicada e nenhum texto do capítulo é omitido.

**Validates: Requirements 7.1**

### Propriedade 13: Durações de entrada de animação dentro do limite

*Para qualquer* animação de entrada declarada na configuração de animações do projeto, a duração é menor ou igual a 900 ms e as regras de keyframes animam apenas propriedades `transform` e `opacity`.

**Validates: Requirements 7.2**

### Propriedade 14: Estados do controle de música são fechados e alternantes

*Para qualquer* sequência de ativações do Controle de música a partir de qualquer estado válido, o estado permanece dentro de `{playing, paused}` e alterna a cada interação; e qualquer falha de reprodução (ausência de arquivo, rejeição de `play()`) mantém o estado pausado sem propagar exceção nem interromper a Apresentação.

**Validates: Requirements 8.1, 8.3, 8.4**

### Propriedade 15: Caminhos de mídia permanecem relativos à base

*Para qualquer* slot de foto resolvido como disponível e para o áudio declarado, os caminhos gerados começam com o prefixo relativo à base (`images/` ou `audio/`), terminam com o nome canônico do arquivo e nunca são URLs absolutas de domínio, garantindo funcionamento sob `/steicy-aniversario/`.

**Validates: Requirements 5.2, 10.1**

### Notas de cobertura não-propriedade

Os critérios visuais/documentais e de infraestrutura ficam cobertos como exemplos de renderização (cenografia SVG, transição noite→amanhecer, órbita Sol–Lua com textos legíveis, partículas douradas do capítulo 1, cores de contraste, alvos de toque e `lang="pt-BR"`, estilos de 320 px e safe areas, workflow de deploy oficial sem segredos, README em pt-BR com seções exigidas), casos-limite (erro de carregamento de imagem em runtime trocando para placeholder) e verificações de build (`tsc --noEmit`, `vite build`, execução da suíte de testes), conforme a estratégia de testes deste design.
