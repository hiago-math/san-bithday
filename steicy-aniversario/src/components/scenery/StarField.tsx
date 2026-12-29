/**
 * StarField — céu estrelado SVG/CSS com brilho suave.
 * Parametrizável por intensidade.
 * Requirements: 6.1
 */
import "./scenery.css";

export interface StarFieldProps {
  /** Intensidade do brilho (0–1). Padrão: 0.7. */
  intensity?: number;
  /** Classe extra para o contêiner SVG. */
  className?: string;
}

/** Número fixo e pequeno de estrelas. */
const STAR_COUNT = 40;

/** Dados de uma estrela gerados deterministicamente a partir do índice. */
function starData(index: number) {
  // Pseudo-aleatório determinístico (sem Math.random para renders reproduzíveis)
  const seed = (index * 2654435761) >>> 0;
  const x        = ((seed % 1000) / 1000) * 100;
  const y        = (((seed >> 10) % 1000) / 1000) * 100;
  const r        = 0.4 + ((seed >> 20) % 10) / 10; // 0.4–1.4
  const delay    = ((seed >> 5)  % 30) / 10;        // 0–3s
  const duration = 2 + ((seed >> 15) % 30) / 10;   // 2–5s
  return { x, y, r, delay, duration };
}

export function StarField({ intensity = 0.7, className }: StarFieldProps) {
  const stars = Array.from({ length: STAR_COUNT }, (_, i) => starData(i));

  return (
    <svg
      className={["star-field", className].filter(Boolean).join(" ")}
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
      }}
    >
      {stars.map((s, i) => (
        <circle
          key={i}
          className="star"
          cx={s.x}
          cy={s.y}
          r={s.r}
          fill="var(--color-text)"
          style={
            {
              "--star-delay":        `${s.delay}s`,
              "--star-duration":     `${s.duration}s`,
              "--star-opacity-low":  String(0.15 * intensity),
              "--star-opacity-high": String(intensity),
            } as React.CSSProperties
          }
        />
      ))}
    </svg>
  );
}

export default StarField;
