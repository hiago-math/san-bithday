/**
 * Testes de propriedade (fast-check) da configuração de conteúdo.
 *
 * Property 4: Fidelidade da configuração de conteúdo
 * **Validates: Requirements 3.1–3.9, 9.3**
 *
 * Property 5: Integridade integral da carta
 * **Validates: Requirements 4.1, 4.2, 4.3**
 */
import fc from "fast-check";
import { content, LETTER_CANONICAL_TEXT } from "./content";

/* ------------------------------------------------------------------ */
/* Espelho canônico local (roteiro integral do presente)              */
/* ------------------------------------------------------------------ */

/** Parágrafos canônicos da carta, espelhados localmente no teste. */
const canonicalLetterParagraphs: string[] = [
  "Feliz 26 anos, meu amor! ☀️🌙",
  "Steicy, você sempre diz que eu sou o seu Sol por causa do meu calor, mas a verdade é que é você quem ilumina todos os meus dias desde fevereiro de 2018.",
  "Por isso, nesse colar, eu quero que o Sol fique com você — para que, onde quer que você esteja, você sinta o meu abraço, o meu calor e lembre que eu estou sempre aí perto do seu coração. E eu fico com a Lua, esperando o momento em que a gente se encontra e se atrai de novo.",
  "Obrigado por ser essa mulher tão meiga, carinhosa e parceira em todos os momentos. Que esse novo ciclo seja tão doce e incrível quanto você é para mim.",
  "Te amo hoje e sempre! ❤️",
];

/** Texto integral da carta, recomposto localmente a partir dos parágrafos. */
const CANONICAL_LETTER_TEXT = canonicalLetterParagraphs.join("\n\n");

/** Espelho canônico de todos os campos textuais da configuração. */
const canonicalContent = {
  intro: {
    opening: "Para a mulher que ilumina todos os meus dias…",
    nameReveal: "Steicy ❤️",
    universeLine: "Hoje, o universo inteiro celebra você.",
    ctaLabel: "Abrir meu presente ✨",
  },
  birthday: {
    title: "26 voltas ao redor do Sol ☀️",
    subtitle: "E o universo ficou ainda mais bonito com você nele.",
    body: "Feliz 26 anos, meu amor!",
    ctaLabel: "Continue nossa história ❤️",
  },
  timeline: {
    milestoneLabel: "Fevereiro de 2018",
    milestoneBody:
      "Foi quando minha vida começou a brilhar de um jeito diferente.",
    closingLine: "Desde fevereiro de 2018, você ilumina todos os meus dias.",
    note:
      "Nota para o autor: adicione aqui, diretamente em src/config/content.ts, as legendas e datas reais da linha do tempo do casal. Nenhuma data ou acontecimento é inventado automaticamente.",
  },
  sunStory: {
    lines: [
      "Você sempre diz que eu sou o seu Sol…",
      "Por causa do meu calor.",
      "Mas a verdade é que…",
    ],
    highlightLine: "É VOCÊ QUEM ILUMINA TODOS OS MEUS DIAS.",
    ctaLabel: "Seguir para o nosso colar ☀️🌙",
  },
  sunAndMoon: {
    sunLines: [
      "Por isso, nesse colar, eu quero que o Sol fique com você…",
      "Para que, onde quer que você esteja, você sinta o meu abraço, o meu calor e lembre que eu estou sempre aí perto do seu coração.",
    ],
    moonLines: [
      "E eu fico com a Lua…",
      "Esperando o momento em que a gente se encontra e se atrai de novo.",
    ],
    necklacePlaceholderNote: "Espaço reservado para a foto do colar",
    ctaLabel: "Ler minha carta para você ❤️",
  },
  loveLetter: {
    letterParagraphs: canonicalLetterParagraphs,
    finaleLine: "Feliz aniversário, Steicy! ❤️",
    restartLabel: "Rever nossa história ☀️🌙",
  },
};

type CanonicalLeaf = string | string[];
type CanonicalNode = CanonicalLeaf | { [key: string]: CanonicalNode };

/**
 * Padrões de textos genéricos de demonstração proibidos na versão final.
 * Usa fronteiras de palavra para não acusar falsamente palavras válidas do
 * português (por exemplo "TODOS" no destaque do capítulo 4 não é um "TODO").
 */
const FORBIDDEN_PATTERNS: ReadonlyArray<{ label: string; pattern: RegExp }> = [
  { label: "Lorem", pattern: /lorem/ },
  { label: "placeholder de texto", pattern: /placeholder\s+de\s+texto/i },
  { label: "demo", pattern: /\bdemo\b/i },
  { label: "TODO", pattern: /\bTODO\b/ },
];

/* ------------------------------------------------------------------ */
/* Utilitários de caminhos e comparação                               */
/* ------------------------------------------------------------------ */

/** Enumera todos os caminhos pontilhados até folhas textuais do espelho. */
function enumerateLeafPaths(node: CanonicalNode, prefix: string[] = []): string[][] {
  if (typeof node === "string" || Array.isArray(node)) {
    return [prefix];
  }
  return Object.keys(node).flatMap((key) =>
    enumerateLeafPaths(node[key], [...prefix, key])
  );
}

const ALL_LEAF_PATHS: string[][] = enumerateLeafPaths(canonicalContent);
const ALL_LEAF_PATH_STRINGS: string[] = ALL_LEAF_PATHS.map((p) => p.join("."));

/** Resolve um caminho pontilhado na configuração real (retorna unknown). */
function resolvePath(root: unknown, path: string[]): unknown {
  let current: unknown = root;
  for (const key of path) {
    if (typeof current !== "object" || current === null) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

/** Extrai os textos folha de um valor resolvido (string ou string[]). */
function textualLeaves(value: unknown, path: string): string[] {
  if (typeof value === "string") {
    return [value];
  }
  if (Array.isArray(value)) {
    expect(
      value.every((item) => typeof item === "string"),
      `Todo elemento do array em "${path}" deve ser string`
    ).toBe(true);
    return value as string[];
  }
  throw new Error(
    `Valor inesperado em "${path}": esperado string ou string[], recebido ${typeof value}`
  );
}

/** Valor canônico espelhado correspondente a um caminho pontilhado. */
function canonicalValueAtPath(path: string[]): CanonicalLeaf {
  let node: CanonicalNode = canonicalContent;
  for (const key of path) {
    node = (node as Record<string, CanonicalNode>)[key];
  }
  return node as CanonicalLeaf;
}

/** Compara duas strings byte a byte (unidades e pontos de código UTF-8/UTF-16). */
function assertByteIdentical(actual: string, expected: string, label: string): void {
  expect(actual.length, `${label}: comprimento`).toBe(expected.length);
  for (let i = 0; i < expected.length; i += 1) {
    expect(actual.charCodeAt(i), `${label}: código em ${i}`).toBe(
      expected.charCodeAt(i)
    );
  }
  expect(Array.from(actual).length, `${label}: pontos de código`).toBe(
    Array.from(expected).length
  );
  expect(actual, `${label}: igualdade estrita`).toBe(expected);
}

/** Verifica que um texto é string não vazia e sem textos de demonstração. */
function assertCleanText(text: string, path: string): void {
  expect(typeof text, `${path}: tipo`).toBe("string");
  expect(text.length > 0, `${path}: não vazio`).toBe(true);
  for (const { label, pattern } of FORBIDDEN_PATTERNS) {
    expect(
      pattern.test(text),
      `${path} não deve conter texto de demonstração "${label}"`
    ).toBe(false);
  }
}

/* ------------------------------------------------------------------ */
/* Property 4 — Fidelidade da configuração de conteúdo                  */
/* Validates: Requirements 3.1–3.9, 9.3                                */
/* ------------------------------------------------------------------ */

describe("Property 4: fidelidade da configuração de conteúdo", () => {
  it(
    "para qualquer seleção arbitrária de campos, todo texto recuperado é string não vazia idêntica ao espelho canônico",
    () => {
      fc.assert(
        fc.property(
          fc.uniqueArray(fc.constantFrom(...ALL_LEAF_PATH_STRINGS), {
            minLength: 1,
            maxLength: ALL_LEAF_PATH_STRINGS.length,
          }),
          (selectedPaths) => {
            expect(selectedPaths.length).toBeGreaterThan(0);
            for (const dotted of selectedPaths) {
              const path = dotted.split(".");
              const actual = resolvePath(content, path);
              const canonical = canonicalValueAtPath(path);
              const label = dotted;

              const actualLeaves = textualLeaves(actual, label);
              const canonicalLeaves =
                typeof canonical === "string" ? [canonical] : canonical;

              expect(actualLeaves.length, `${label}: contagem de textos`).toBe(
                canonicalLeaves.length
              );
              for (let i = 0; i < canonicalLeaves.length; i += 1) {
                assertCleanText(actualLeaves[i], `${label}[${i}]`);
                assertByteIdentical(
                  actualLeaves[i],
                  canonicalLeaves[i],
                  `${label}[${i}]`
                );
              }
            }
          }
        ),
        { numRuns: 100 }
      );
    }
  );

  it(
    "nenhum campo textual da configuração contém textos genéricos de demonstração",
    () => {
      fc.assert(
        fc.property(
          fc.shuffledSubarray(ALL_LEAF_PATH_STRINGS),
          (pathsInAnyOrder) => {
            for (const dotted of pathsInAnyOrder) {
              const path = dotted.split(".");
              const actual = resolvePath(content, path);
              for (const text of textualLeaves(actual, dotted)) {
                assertCleanText(text, dotted);
              }
            }
          }
        ),
        { numRuns: 100 }
      );
    }
  );

  it("a configuração expõe exatamente os capítulos e campos do espelho canônico", () => {
    expect(Object.keys(content).sort()).toEqual(
      Object.keys(canonicalContent).sort()
    );
    for (const chapter of Object.keys(canonicalContent)) {
      const actualChapter = (content as unknown as Record<string, unknown>)[
        chapter
      ];
      const canonicalChapter = (
        canonicalContent as unknown as Record<string, Record<string, unknown>>
      )[chapter];
      expect(Object.keys(actualChapter as object).sort()).toEqual(
        Object.keys(canonicalChapter).sort()
      );
    }
    // Varredura exaustiva (todos os caminhos, sem sorteio) também deve passar.
    for (const dotted of ALL_LEAF_PATH_STRINGS) {
      const path = dotted.split(".");
      const actual = resolvePath(content, path);
      const canonical = canonicalValueAtPath(path);
      const actualLeaves = textualLeaves(actual, dotted);
      const canonicalLeaves =
        typeof canonical === "string" ? [canonical] : canonical;
      expect(actualLeaves).toEqual(canonicalLeaves);
    }
  });
});

/* ------------------------------------------------------------------ */
/* Property 5 — Integridade integral da carta                           */
/* Validates: Requirements 4.1, 4.2, 4.3                               */
/* ------------------------------------------------------------------ */

describe("Property 5: integridade integral da carta", () => {
  const paragraphs = content.loveLetter.letterParagraphs;

  it(
    "qualquer seleção arbitrária de parágrafos é idêntica ao espelho canônico, e os 5 parágrafos unidos por \\n\\n reproduzem a constante byte a byte",
    () => {
      fc.assert(
        fc.property(
          fc.uniqueArray(fc.integer({ min: 0, max: 4 }), {
            minLength: 1,
            maxLength: 5,
          }),
          (indices) => {
            for (const index of indices) {
              const actual = paragraphs[index];
              const canonical = canonicalLetterParagraphs[index];
              assertCleanText(actual, `letterParagraphs[${index}]`);
              assertByteIdentical(
                actual,
                canonical,
                `letterParagraphs[${index}]`
              );
            }
          }
        ),
        { numRuns: 100 }
      );

      expect(paragraphs.length).toBe(5);
      assertByteIdentical(
        paragraphs.join("\n\n"),
        CANONICAL_LETTER_TEXT,
        "carta recomposta (espelho local)"
      );
      assertByteIdentical(
        paragraphs.join("\n\n"),
        LETTER_CANONICAL_TEXT,
        "carta recomposta (LETTER_CANONICAL_TEXT)"
      );
      assertByteIdentical(CANONICAL_LETTER_TEXT, LETTER_CANONICAL_TEXT, "constante da carta");
    }
  );

  it("pontos-chave da carta estão preservados (emojis ☀️🌙❤️, travessão —, reticências …)", () => {
    expect(paragraphs[0]).toContain("Feliz 26 anos, meu amor! ☀️🌙");
    expect(paragraphs[paragraphs.length - 1]).toContain(
      "Te amo hoje e sempre! ❤️"
    );
    expect(paragraphs[2]).toContain("— para que, onde quer que você esteja");
    // A carta canônica não usa reticências; reticências "…" são exigidas nos
    // textos dos capítulos 1, 4 e 5, garantidas pela igualdade com o espelho.
    for (const marker of ["☀️", "🌙", "❤️", "—"] as const) {
      expect(LETTER_CANONICAL_TEXT.includes(marker)).toBe(true);
    }
    for (const dotted of [
      "intro.opening",
      "sunStory.lines",
      "sunAndMoon.sunLines",
      "sunAndMoon.moonLines",
    ]) {
      const leaves = textualLeaves(resolvePath(content, dotted.split(".")), dotted);
      expect(leaves.some((text) => text.includes("…"))).toBe(true);
    }
  });

  it(
    "qualquer recomposição dos parágrafos (ordem preservada) permanece igual à constante",
    () => {
      const n = paragraphs.length;
      fc.assert(
        fc.property(
          fc.record({
            passes: fc.nat(5),
            preSplit: fc.uniqueArray(fc.integer({ min: 0, max: n - 1 }), {
              minLength: 0,
              maxLength: n,
            }),
            cuts: fc.uniqueArray(fc.integer({ min: 1, max: n - 1 }), {
              minLength: 0,
              maxLength: n - 1,
            }),
          }),
          ({ passes, preSplit, cuts }) => {
            const preSplitSet = new Set(preSplit);

            // 1) Decomposição/rejunção idempotente por parágrafo.
            let recomposed = paragraphs.map((paragraph, index) =>
              preSplitSet.has(index)
                ? paragraph.split("\n\n").join("\n\n")
                : paragraph
            );
            for (let pass = 0; pass < passes; pass += 1) {
              recomposed = recomposed.flatMap((p) => p.split("\n\n"));
            }
            assertByteIdentical(
              recomposed.join("\n\n"),
              CANONICAL_LETTER_TEXT,
              "recomposição por divisões idempotentes"
            );

            // 2) Reagrupamento contíguo arbitrário (ordem preservada),
            //    reunindo cada grupo e depois os textos dos grupos.
            const sortedCuts = [...new Set(cuts)].sort((a, b) => a - b);
            const chunkTexts: string[] = [];
            let start = 0;
            for (const cut of [...sortedCuts, n]) {
              chunkTexts.push(
                paragraphs.slice(start, cut).join("\n\n")
              );
              start = cut;
            }
            assertByteIdentical(
              chunkTexts.join("\n\n"),
              CANONICAL_LETTER_TEXT,
              "recomposição por reagrupamento contíguo"
            );
          }
        ),
        { numRuns: 100 }
      );
    }
  );
});
