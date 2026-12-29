/**
 * Testes de propriedade (fast-check) do redutor de navegação por capítulos.
 *
 * Property 1: Navegação permanece dentro dos limites de capítulos
 * **Validates: Requirements 1.2, 1.3, 2.1, 2.2, 2.3**
 *
 * Property 2: Percurso completo e reinício da narrativa
 * **Validates: Requirements 1.1, 2.4, 2.6**
 */
import fc from "fast-check";
import {
  chapterReducer,
  type ChapterNavigationState,
  type NavEvent,
} from "./useChapterNavigation";

const TOTAL_CHAPTERS = 6;

// ---------------------------------------------------------------------------
// Geradores de apoio
// ---------------------------------------------------------------------------

/** Estado inicial válido com index ∈ [0, TOTAL_CHAPTERS-1]. */
const arbInitialState = fc.record({
  index: fc.integer({ min: 0, max: TOTAL_CHAPTERS - 1 }) as fc.Arbitrary<
    0 | 1 | 2 | 3 | 4 | 5
  >,
  direction: fc.constantFrom(
    "forward" as const,
    "backward" as const,
    "restart" as const
  ),
});

/** Evento de navegação simples (string). */
const arbSimpleEvent = fc.constantFrom(
  "next" as const,
  "prev" as const,
  "restart" as const
);

/** Evento de navegação incluindo jump. */
const arbAnyEvent: fc.Arbitrary<NavEvent> = fc.oneof(
  arbSimpleEvent,
  fc.record({
    type: fc.constant("jump" as const),
    index: fc.integer({ min: -2, max: TOTAL_CHAPTERS + 2 }),
  })
);

/** Sequência arbitrária de eventos (mínimo 1, máximo 20). */
const arbEventSequence = fc.array(arbSimpleEvent, {
  minLength: 1,
  maxLength: 20,
});

// ---------------------------------------------------------------------------
// Property 1 — Navegação permanece dentro dos limites de capítulos
// Validates: Requirements 1.2, 1.3, 2.1, 2.2, 2.3
// ---------------------------------------------------------------------------

describe(
  "Property 1: Navegação permanece dentro dos limites de capítulos",
  () => {
    it(
      "para qualquer sequência de eventos, o índice permanece em [0, TOTAL_CHAPTERS-1]",
      () => {
        fc.assert(
          fc.property(
            arbInitialState,
            arbEventSequence,
            (initialState, events) => {
              let state: ChapterNavigationState = initialState;
              for (const event of events) {
                state = chapterReducer(state, event, TOTAL_CHAPTERS);
                expect(state.index).toBeGreaterThanOrEqual(0);
                expect(state.index).toBeLessThan(TOTAL_CHAPTERS);
              }
            }
          ),
          { numRuns: 100 }
        );
      }
    );

    it(
      "next no último capítulo não altera o estado (saturação)",
      () => {
        fc.assert(
          fc.property(
            fc.constantFrom(
              "forward" as const,
              "backward" as const,
              "restart" as const
            ),
            (direction) => {
              const lastState: ChapterNavigationState = {
                index: (TOTAL_CHAPTERS - 1) as 0 | 1 | 2 | 3 | 4 | 5,
                direction,
              };
              const after = chapterReducer(lastState, "next", TOTAL_CHAPTERS);
              expect(after.index).toBe(TOTAL_CHAPTERS - 1);
              expect(after).toBe(lastState); // referência idêntica (mesmo objeto)
            }
          ),
          { numRuns: 100 }
        );
      }
    );

    it(
      "prev no primeiro capítulo não altera o estado (saturação)",
      () => {
        fc.assert(
          fc.property(
            fc.constantFrom(
              "forward" as const,
              "backward" as const,
              "restart" as const
            ),
            (direction) => {
              const firstState: ChapterNavigationState = {
                index: 0,
                direction,
              };
              const after = chapterReducer(firstState, "prev", TOTAL_CHAPTERS);
              expect(after.index).toBe(0);
              expect(after).toBe(firstState); // referência idêntica (mesmo objeto)
            }
          ),
          { numRuns: 100 }
        );
      }
    );

    it(
      "next avança no máximo 1 posição por evento",
      () => {
        fc.assert(
          fc.property(arbInitialState, (state) => {
            const after = chapterReducer(state, "next", TOTAL_CHAPTERS);
            const diff = after.index - state.index;
            expect(diff).toBeGreaterThanOrEqual(0);
            expect(diff).toBeLessThanOrEqual(1);
          }),
          { numRuns: 100 }
        );
      }
    );

    it(
      "prev retrocede no máximo 1 posição por evento",
      () => {
        fc.assert(
          fc.property(arbInitialState, (state) => {
            const after = chapterReducer(state, "prev", TOTAL_CHAPTERS);
            const diff = state.index - after.index;
            expect(diff).toBeGreaterThanOrEqual(0);
            expect(diff).toBeLessThanOrEqual(1);
          }),
          { numRuns: 100 }
        );
      }
    );

    it(
      "para qualquer evento (incluindo jump), o índice permanece em [0, TOTAL_CHAPTERS-1]",
      () => {
        fc.assert(
          fc.property(arbInitialState, arbAnyEvent, (state, event) => {
            const after = chapterReducer(state, event, TOTAL_CHAPTERS);
            expect(after.index).toBeGreaterThanOrEqual(0);
            expect(after.index).toBeLessThan(TOTAL_CHAPTERS);
          }),
          { numRuns: 100 }
        );
      }
    );
  }
);

// ---------------------------------------------------------------------------
// Property 2 — Percurso completo e reinício da narrativa
// Validates: Requirements 1.1, 2.4, 2.6
// ---------------------------------------------------------------------------

describe("Property 2: Percurso completo e reinício da narrativa", () => {
  it(
    "aplicar next repetidamente percorre os capítulos em ordem crescente até saturar no último",
    () => {
      fc.assert(
        fc.property(arbInitialState, (initialState) => {
          let state = initialState;
          const visited: number[] = [state.index];

          // Avança TOTAL_CHAPTERS vezes (suficiente para saturar)
          for (let i = 0; i < TOTAL_CHAPTERS; i++) {
            const before = state.index;
            state = chapterReducer(state, "next", TOTAL_CHAPTERS);
            visited.push(state.index);

            if (before < TOTAL_CHAPTERS - 1) {
              // Deve ter avançado exatamente 1
              expect(state.index).toBe(before + 1);
              expect(state.direction).toBe("forward");
            } else {
              // Saturação: mesmo índice
              expect(state.index).toBe(before);
            }
          }

          // O último índice visitado deve ser TOTAL_CHAPTERS - 1
          expect(state.index).toBe(TOTAL_CHAPTERS - 1);
        }),
        { numRuns: 100 }
      );
    }
  );

  it(
    "restart em qualquer estado retorna ao capítulo 0 com direção 'restart'",
    () => {
      fc.assert(
        fc.property(arbInitialState, (state) => {
          const after = chapterReducer(state, "restart", TOTAL_CHAPTERS);
          expect(after.index).toBe(0);
          expect(after.direction).toBe("restart");
        }),
        { numRuns: 100 }
      );
    }
  );

  it(
    "percurso completo 0→5 via next seguido de restart retorna ao início",
    () => {
      fc.assert(
        fc.property(arbInitialState, (initialState) => {
          let state = initialState;

          // Avança até o último capítulo
          for (let i = 0; i < TOTAL_CHAPTERS; i++) {
            state = chapterReducer(state, "next", TOTAL_CHAPTERS);
          }
          expect(state.index).toBe(TOTAL_CHAPTERS - 1);

          // Reinicia
          const restarted = chapterReducer(state, "restart", TOTAL_CHAPTERS);
          expect(restarted.index).toBe(0);
          expect(restarted.direction).toBe("restart");
        }),
        { numRuns: 100 }
      );
    }
  );

  it(
    "sequência next(5)→restart em estado inicial 0 passa por todos os 6 índices",
    () => {
      let state: ChapterNavigationState = { index: 0, direction: "forward" };
      const indices: number[] = [0];

      for (let i = 0; i < TOTAL_CHAPTERS - 1; i++) {
        state = chapterReducer(state, "next", TOTAL_CHAPTERS);
        indices.push(state.index);
      }

      expect(indices).toEqual([0, 1, 2, 3, 4, 5]);

      const restarted = chapterReducer(state, "restart", TOTAL_CHAPTERS);
      expect(restarted.index).toBe(0);
      expect(restarted.direction).toBe("restart");
    }
  );

  it(
    "direção é sempre 'forward' após next não-saturado e 'backward' após prev não-saturado",
    () => {
      fc.assert(
        fc.property(arbInitialState, (state) => {
          const afterNext = chapterReducer(state, "next", TOTAL_CHAPTERS);
          if (state.index < TOTAL_CHAPTERS - 1) {
            expect(afterNext.direction).toBe("forward");
          }

          const afterPrev = chapterReducer(state, "prev", TOTAL_CHAPTERS);
          if (state.index > 0) {
            expect(afterPrev.direction).toBe("backward");
          }
        }),
        { numRuns: 100 }
      );
    }
  );
});
