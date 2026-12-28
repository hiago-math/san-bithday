/**
 * PhotoFrame — moldura dourada responsiva com dois estados:
 *   1. Foto real disponível: renderiza <img> com lazy loading opcional e
 *      transição suave de revelação (opacity 0→1).
 *   2. Placeholder: exibe mensagem elegante identificando o arquivo esperado,
 *      mantendo o layout estável via aspect-ratio reservado.
 *
 * Dependências: apenas React + config/photos.ts (ResolvedPhoto).
 * Sem bibliotecas externas.
 */
import { useState } from "react";
import type { ResolvedPhoto } from "../config/photos";
import "./PhotoFrame.css";

export interface PhotoFrameProps {
  /** Foto resolvida por `resolvePhoto()` de config/photos.ts. */
  resolved: ResolvedPhoto;
  /**
   * Quando true, aplica `loading="lazy"` na <img>.
   * Padrão: false (eager) — adequado para fotos acima da dobra.
   */
  lazy?: boolean;
  /**
   * Proporção da moldura (CSS aspect-ratio). Padrão: "3/4" (portrait mobile-first).
   * Exemplos: "1/1" (quadrado), "4/3" (paisagem).
   */
  aspectRatio?: string;
  /** Classe extra para customização pelo componente pai. */
  className?: string;
}

/**
 * Ícone SVG de câmera — inline, sem dependência externa.
 * Dimensão fixa 40 × 40, acessível com aria-hidden.
 */
function CameraIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      width={40}
      height={40}
      aria-hidden="true"
      focusable="false"
      className="photo-frame__placeholder-icon"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Corpo da câmera */}
      <rect x={5} y={13} width={30} height={21} rx={3} ry={3} />
      {/* Visor / lente */}
      <circle cx={20} cy={23} r={6} />
      {/* Flash / pequeno detalhe */}
      <rect x={14} y={8} width={12} height={5} rx={2} ry={2} />
    </svg>
  );
}

export default function PhotoFrame({
  resolved,
  lazy = false,
  aspectRatio = "3/4",
  className,
}: PhotoFrameProps) {
  const [errored, setErrored] = useState(false);

  const showPhoto = resolved.available && !errored;

  const frameStyle: React.CSSProperties = {
    aspectRatio,
  };

  const classes = ["photo-frame", className].filter(Boolean).join(" ");

  if (showPhoto) {
    return (
      <div className={classes} style={frameStyle}>
        <img
          src={resolved.src}
          alt={resolved.slot.alt}
          loading={lazy ? "lazy" : "eager"}
          style={{ objectFit: "cover" }}
          className="photo-frame__img"
          onError={() => setErrored(true)}
          width="100%"
          height="100%"
        />
      </div>
    );
  }

  return (
    <div className={classes} style={frameStyle}>
      <div className="photo-frame__placeholder" aria-label="Fotografia indisponível">
        <CameraIcon />
        <p className="photo-frame__placeholder-text">
          Fotografia ainda não adicionada — coloque o arquivo{" "}
          <code>{resolved.slot.file}</code> em{" "}
          <code>public/images/</code>
        </p>
      </div>
    </div>
  );
}
