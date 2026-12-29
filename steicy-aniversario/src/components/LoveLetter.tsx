/**
 * LoveLetter — Capítulo 6: "Minha carta para você".
 *
 * Céu noturno (StarField + Lua + iluminação dourada) e cartão de carta que
 * renderiza os parágrafos de `letterParagraphs` SEM transformação. A revelação
 * é gradual (useTimedSequence); com movimento reduzido tudo aparece de uma vez.
 *
 * Após a revelação completa surgem a mensagem final, o coração dourado
 * pulsando lentamente e o CTA que reinicia a narrativa.
 *
 * Requirements: 2.6, 3.8, 4.1, 4.2, 4.3
 */
import type { ChapterTexts } from "../config/content";
import type { NavEvent } from "../hooks/useChapterNavigation";
import { useTimedSequence } from "../hooks/useTimedSequence";
import StarField from "./scenery/StarField";
import MoonOrb from "./scenery/MoonOrb";
import "./LoveLetter.css";

/** Intervalo entre os parágrafos (ms). */
export const LOVELETTER_STEP_MS = 2600;

export interface LoveLetterProps {
  content: ChapterTexts;
  onNavigate: (event: NavEvent) => void;
}

export default function LoveLetter({ content, onNavigate }: LoveLetterProps) {
  const { letterParagraphs, finaleLine, restartLabel } = content.loveLetter;

  const { visibleIndex, done } = useTimedSequence({
    lines: letterParagraphs,
    stepMs: LOVELETTER_STEP_MS,
    enabled: true,
  });

  return (
    <section className="loveletter" aria-labelledby="loveletter-title">
      <h1 id="loveletter-title" className="visually-hidden">
        Minha carta para você
      </h1>

      <StarField intensity={0.8} />

      <div className="loveletter__moon" aria-hidden="true">
        <MoonOrb size={88} intensity={0.8} />
      </div>
      <div className="loveletter__glow" aria-hidden="true" />

      <div className="loveletter__content">
        <article className="loveletter__card" aria-live="polite">
          {letterParagraphs.slice(0, visibleIndex + 1).map((paragraph, i) => (
            <p key={i} className="loveletter__paragraph">
              {paragraph}
            </p>
          ))}
        </article>

        {done && (
          <div className="loveletter__finale">
            <span className="loveletter__heart" aria-hidden="true">
              ❤
            </span>
            <p className="loveletter__finale-line">{finaleLine}</p>
            <button
              type="button"
              className="loveletter__cta"
              onClick={() => onNavigate("restart")}
            >
              {restartLabel}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
