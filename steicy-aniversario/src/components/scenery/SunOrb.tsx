/**
 * SunOrb — Sol dourado com respiração luminosa.
 * SVG puro com radialGradient em tons dourados, animado pelo keyframe `breathe`.
 * Requirements: 6.1
 */
import "./scenery.css";

export interface SunOrbProps {
  /** Tamanho em px do quadrado delimitador. Padrão: 80. */
  size?: number;
  /** Intensidade do brilho externo (0–1). Padrão: 0.8. */
  intensity?: number;
  /** Classe extra para o <svg>. */
  className?: string;
  /** Estilo extra para o <svg>. */
  style?: React.CSSProperties;
}

export function SunOrb({ size = 80, intensity = 0.8, className, style }: SunOrbProps) {
  return (
    <svg
      className={["sun-orb", className].filter(Boolean).join(" ")}
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      style={{ overflow: "visible", ...style }}
    >
      <defs>
        {/* Núcleo dourado claro ao centro, ouro mais intenso nas bordas */}
        <radialGradient id="sun-core" cx="50%" cy="40%" r="60%">
          <stop offset="0%"   stopColor="#fff9e6" stopOpacity="1" />
          <stop offset="40%"  stopColor="#FFE3A3" stopOpacity="1" />
          <stop offset="100%" stopColor="#F5C76B" stopOpacity="0.9" />
        </radialGradient>
        {/* Halo externo: ouro translúcido modulado pela intensidade */}
        <radialGradient id="sun-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#F5C76B" stopOpacity={String(0.55 * intensity)} />
          <stop offset="55%"  stopColor="#F5C76B" stopOpacity={String(0.18 * intensity)} />
          <stop offset="100%" stopColor="#F5C76B" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Halo externo animado em breathe com leve delay */}
      <circle
        className="sun-orb__glow"
        cx="50"
        cy="50"
        r="38"
        fill="url(#sun-glow)"
      />

      {/* Núcleo principal */}
      <circle
        cx="50"
        cy="50"
        r="20"
        fill="url(#sun-core)"
      />
    </svg>
  );
}

export default SunOrb;
