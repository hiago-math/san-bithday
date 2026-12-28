/**
 * HeartParticles — partículas românticas discretas flutuando para cima.
 * Quantidade fixa e pequena (máx. MAX_PARTICLES).
 * Requirements: 6.5
 */
import React from "react";
import { useReducedMotion } from "../ReducedMotionGate";
import "./scenery.css";

/** Número máximo de partículas (fixo e pequeno, ≤ 12). */
export const MAX_PARTICLES = 8;

export interface HeartParticlesProps {
  /** Quando false, nada é renderizado. Padrão: true. */
  active?: boolean;
  /** Classe extra para o contêiner. */
  className?: string;
}

/** Deterministic pseudo-random spread per particle index. */
function particleVars(index: number): React.CSSProperties {
  const seed = (index * 1664525 + 1013904223) >>> 0;
  const left    = 10 + (seed % 80);              // 10–90 %
  const delay   = ((seed >> 8)  % 30) / 10;      // 0.0–3.0 s
  const dur     = 3 + ((seed >> 16) % 20) / 10;  // 3.0–5.0 s
  const size    = 10 + ((seed >> 4) % 10);        // 10–20 px
  return {
    left: `${left}%`,
    bottom: "10%",
    fontSize: `${size}px`,
    "--heart-delay":    `${delay}s`,
    "--heart-duration": `${dur}s`,
  } as React.CSSProperties;
}

export function HeartParticles({ active = true, className }: HeartParticlesProps) {
  const reducedMotion = useReducedMotion();

  // With reduced motion, skip the decorative animation entirely.
  if (!active || reducedMotion) return null;

  return (
    <div
      className={["heart-particles", className].filter(Boolean).join(" ")}
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}
    >
      {Array.from({ length: MAX_PARTICLES }, (_, i) => (
        <span
          key={i}
          className="heart-particle"
          style={{ position: "absolute", ...particleVars(i) }}
        >
          ❤️
        </span>
      ))}
    </div>
  );
}

export default HeartParticles;
