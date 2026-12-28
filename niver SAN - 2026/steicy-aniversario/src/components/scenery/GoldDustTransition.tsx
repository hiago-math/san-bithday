/**
 * GoldDustTransition — partículas douradas para a transição cinematográfica do capítulo 1.
 * Disparadas quando "Abrir meu presente ✨" é clicado.
 * Requirements: 6.4
 */
import React, { useEffect } from "react";
import { useReducedMotion } from "../ReducedMotionGate";
import "./scenery.css";

/** Número de partículas douradas (fixo e pequeno, ≤ 20). */
export const GOLD_DUST_COUNT = 16;

/** Duração total da animação em ms (600–900 ms conforme design). */
export const GOLD_DUST_DURATION_MS = 800;

export interface GoldDustTransitionProps {
  /** Quando true, renderiza e anima as partículas. */
  active: boolean;
  /** Chamado após o término da animação. */
  onComplete?: () => void;
}

/** Deterministic pseudo-random position/timing per particle index. */
function dustVars(index: number): React.CSSProperties {
  const seed = (index * 2246822519) >>> 0;
  const left  = 5 + (seed % 90);                 // 5–95 %
  const top   = 10 + ((seed >> 5)  % 70);         // 10–80 %
  const delay = ((seed >> 8)  % 30) / 100;         // 0.00–0.30 s (stagger within 300ms)
  const size  = 4 + ((seed >> 3) % 8);             // 4–12 px
  return {
    left: `${left}%`,
    top: `${top}%`,
    width:  `${size}px`,
    height: `${size}px`,
    "--dust-delay":    `${delay}s`,
    "--dust-duration": `${(GOLD_DUST_DURATION_MS / 1000).toFixed(2)}s`,
  } as React.CSSProperties;
}

export function GoldDustTransition({ active, onComplete }: GoldDustTransitionProps) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!active) return;
    // Call onComplete after the animation finishes (or immediately if reduced motion).
    const delay = reducedMotion ? 0 : GOLD_DUST_DURATION_MS;
    const id = window.setTimeout(() => onComplete?.(), delay);
    return () => window.clearTimeout(id);
  }, [active, reducedMotion, onComplete]);

  // With reduced motion or inactive, render nothing (the callback still fires via useEffect).
  if (!active || reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}
    >
      {Array.from({ length: GOLD_DUST_COUNT }, (_, i) => (
        <span
          key={i}
          className="gold-dust-particle"
          style={dustVars(i)}
        />
      ))}
    </div>
  );
}

export default GoldDustTransition;
