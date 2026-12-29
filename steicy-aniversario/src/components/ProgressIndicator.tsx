/**
 * ProgressIndicator — indicador de progresso com 6 pontos clicáveis
 * e botões anterior/próximo fixos na base da tela.
 *
 * Requirements: 2.1, 2.5, 7.4
 */
import type { ChapterIndex } from "../hooks/useChapterNavigation";
import "./ProgressIndicator.css";

export interface ProgressIndicatorProps {
  /** Total de capítulos (deve ser 6). */
  total: number;
  /** Índice do capítulo atual. */
  current: ChapterIndex;
  /** Avança ao próximo capítulo. */
  onNext: () => void;
  /** Retrocede ao capítulo anterior. */
  onPrev: () => void;
  /** Salta diretamente para o capítulo de índice `index`. */
  onJump: (index: number) => void;
}

export default function ProgressIndicator({
  total,
  current,
  onNext,
  onPrev,
  onJump,
}: ProgressIndicatorProps) {
  const isFirst = current === 0;
  const isLast = current === total - 1;

  return (
    <nav
      className="progress-indicator"
      aria-label="Navegação entre capítulos"
    >
      {/* Botão anterior */}
      <button
        className="progress-indicator__nav-btn"
        aria-label="Capítulo anterior"
        onClick={onPrev}
        disabled={isFirst}
        type="button"
      >
        ←
      </button>

      {/* Pontos de capítulo */}
      <div className="progress-indicator__dots" role="tablist">
        {Array.from({ length: total }, (_, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={i === current}
            aria-label={`Ir para o capítulo ${i + 1}`}
            className={[
              "progress-indicator__dot",
              i === current ? "progress-indicator__dot--active" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={() => onJump(i)}
            type="button"
          >
            <span className="progress-indicator__dot-inner" />
          </button>
        ))}
      </div>

      {/* Botão próximo */}
      <button
        className="progress-indicator__nav-btn"
        aria-label="Próximo capítulo"
        onClick={onNext}
        disabled={isLast}
        type="button"
      >
        →
      </button>
    </nav>
  );
}
