/**
 * useTimedSequence — avança um índice linha a linha após interação do usuário.
 *
 * Algoritmo 3 do design.md:
 * - Sem habilitação (enabled=false) o índice permanece em 0.
 * - Habilitado, avança 1 posição a cada `stepMs` até o último índice.
 * - Com reducedMotion=true, exibe todas as linhas imediatamente (índice = lines.length-1).
 *
 * Requirements: 1.4, 7.1
 */
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../components/ReducedMotionGate";

/** Lê prefers-reduced-motion diretamente (funciona sem o ReducedMotionGate no contexto). */
function readReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export interface UseTimedSequenceOptions {
  /** Array de linhas a exibir sequencialmente. */
  lines: string[];
  /** Milissegundos entre cada avanço de linha. Padrão: 1200. */
  stepMs?: number;
  /** Se falso, a sequência não inicia (aguarda interação). */
  enabled: boolean;
}

export interface UseTimedSequenceResult {
  /** Índice da última linha visível (0 = apenas a primeira). */
  visibleIndex: number;
  /** Verdadeiro quando todas as linhas estão visíveis. */
  done: boolean;
}

export function useTimedSequence({
  lines,
  stepMs = 1200,
  enabled,
}: UseTimedSequenceOptions): UseTimedSequenceResult {
  const total = Math.max(lines.length, 1);
  const contextReduced = useReducedMotion();
  const [mediaReduced, setMediaReduced] = useState(readReducedMotion);
  const reducedMotion = contextReduced || mediaReduced;
  const [visibleIndex, setVisibleIndex] = useState(() =>
    readReducedMotion() ? total - 1 : 0
  );
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Escuta mudanças em prefers-reduced-motion
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setMediaReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Quando reducedMotion ativa, salta para o final imediatamente
  useEffect(() => {
    if (reducedMotion) setVisibleIndex(total - 1);
  }, [reducedMotion, total]);

  // Reseta quando `enabled` passa para false
  useEffect(() => {
    if (!enabled) {
      setVisibleIndex(reducedMotion ? total - 1 : 0);
    }
  }, [enabled, reducedMotion, total]);

  // Avança a sequência quando habilitado
  useEffect(() => {
    if (!enabled || reducedMotion || visibleIndex >= total - 1) return;

    timerRef.current = setTimeout(() => {
      setVisibleIndex((prev) => Math.min(prev + 1, total - 1));
    }, stepMs);

    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, [enabled, visibleIndex, total, stepMs, reducedMotion]);

  return { visibleIndex, done: visibleIndex >= total - 1 };
}
