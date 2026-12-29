/**
 * Hook de navegação por capítulos — núcleo puro testável.
 *
 * Algoritmo 1 do design.md: redutor puro `chapterReducer` + hook `useChapterNavigation`.
 * Requirements: 1.2, 1.3, 2.1, 2.2, 2.3, 2.4, 2.6
 */
import { useReducer } from "react";

/** Índice válido de capítulo (0–5 para 6 capítulos). */
export type ChapterIndex = 0 | 1 | 2 | 3 | 4 | 5;

/** Direção da transição de entrada do próximo capítulo. */
export type NavDirection = "forward" | "backward" | "restart";

/** Eventos de navegação. */
export type NavEvent = "next" | "prev" | "restart" | { type: "jump"; index: number };

/** Estado interno da navegação. */
export interface ChapterNavigationState {
  /** Capítulo atualmente renderizado. */
  index: ChapterIndex;
  /** Orienta a animação CSS de transição. */
  direction: NavDirection;
}

/** API pública exposta pelo hook. */
export interface ChapterNavigationApi {
  state: ChapterNavigationState;
  /** Avança um capítulo; saturação no último (sem efeito). */
  next(): void;
  /** Retrocede um capítulo; saturação no primeiro (sem efeito). */
  prev(): void;
  /** Retorna ao capítulo 0 com direção "restart". */
  restart(): void;
  /** Salta diretamente para o índice fornecido. */
  jumpTo(index: number): void;
}

/**
 * Redutor puro de navegação — extraído para facilitar testes de propriedade.
 *
 * Pré-condições: totalChapters >= 1; 0 <= state.index < totalChapters.
 * Pós-condições: novo índice ∈ [0, totalChapters-1] em qualquer evento.
 */
export function chapterReducer(
  state: ChapterNavigationState,
  event: NavEvent,
  totalChapters: number
): ChapterNavigationState {
  if (typeof event === "object" && event.type === "jump") {
    const idx = Math.max(0, Math.min(totalChapters - 1, event.index));
    const direction: NavDirection =
      idx > state.index ? "forward" : idx < state.index ? "backward" : state.direction;
    return { index: idx as ChapterIndex, direction };
  }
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
    default:
      return { index: 0, direction: "restart" };
  }
}

/**
 * Hook de navegação por capítulos.
 *
 * @param totalChapters — Número total de capítulos (pré-condição: >= 1).
 */
export function useChapterNavigation(totalChapters: number): ChapterNavigationApi {
  const [state, dispatch] = useReducer(
    (s: ChapterNavigationState, event: NavEvent) =>
      chapterReducer(s, event, totalChapters),
    { index: 0 as ChapterIndex, direction: "forward" as NavDirection }
  );

  return {
    state,
    next: () => dispatch("next"),
    prev: () => dispatch("prev"),
    restart: () => dispatch("restart"),
    jumpTo: (index: number) => dispatch({ type: "jump", index }),
  };
}
