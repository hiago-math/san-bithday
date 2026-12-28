/**
 * MoonOrb — Lua prateada com iluminação sutil.
 * SVG puro com radialGradient em tons prata/branco-azulado,
 * animada pelo keyframe `float`.
 * Requirements: 6.1
 */
import "./scenery.css";

export interface MoonOrbProps {
  /** Tamanho em px. Padrão: 60. */
  size?: number;
  /** Intensidade do brilho (0–1). Padrão: 0.7. */
  intensity?: number;
  /** Classe extra para o <svg>. */
  className?: string;
  /** Estilo extra para o <svg>. */
  style?: React.CSSProperties;
}

export function MoonOrb({ size = 60, intensity = 0.7, className, style }: MoonOrbProps) {
  return (
    <svg
      className={["moon-orb", className].filter(Boolean).join(" ")}
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      style={{
        overflow: "visible",
        "--moon-opacity-low":  String(0.55 * intensity),
        "--moon-opacity-high": String(intensity),
        ...style,
      } as React.CSSProperties}
    >
      <defs>
        {/* Núcleo: branco brilhante no ponto de luz, azul-prata nas bordas */}
        <radialGradient id="moon-core" cx="38%" cy="32%" r="65%">
          <stop offset="0%"   stopColor="#f0f4f8" stopOpacity="1" />
          <stop offset="45%"  stopColor="#c8d8e8" stopOpacity="1" />
          <stop offset="100%" stopColor="#8898a8" stopOpacity="0.9" />
        </radialGradient>
        {/* Halo suave em rosa-azulado modulado pela intensidade */}
        <radialGradient id="moon-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#d0e0f0" stopOpacity={String(0.4 * intensity)} />
          <stop offset="60%"  stopColor="#c8d4e8" stopOpacity={String(0.12 * intensity)} />
          <stop offset="100%" stopColor="#c8d4e8" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Halo suave */}
      <circle cx="50" cy="50" r="38" fill="url(#moon-glow)" />

      {/* Disco principal */}
      <circle cx="50" cy="50" r="22" fill="url(#moon-core)" />

      {/* Recorte de meia-lua: sombra interna que cria a silhueta crescente */}
      <circle cx="62" cy="44" r="20" fill="var(--color-night-deep)" opacity="0.52" />
    </svg>
  );
}

export default MoonOrb;
