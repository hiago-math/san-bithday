/**
 * Intro — Capítulo 1: "Uma surpresa para você".
 *
 * Tela cheia com céu estrelado, Lua e Sol. A sequência temporizada só inicia
 * após o clique no botão discreto "Iniciar". Ao final, o CTA dispara a
 * transição de partículas douradas e então `onNavigate("next")`.
 *
 * Requirements: 1.4, 3.2, 6.1, 6.4
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type { ChapterTexts } from "../config/content";
import type { NavEvent } from "../hooks/useChapterNavigation";
import { useTimedSequence } from "../hooks/useTimedSequence";
import StarField from "./scenery/StarField";
import SunOrb from "./scenery/SunOrb";
import MoonOrb from "./scenery/MoonOrb";
import GoldDustTransition from "./scenery/GoldDustTransition";
import "./Intro.css";

/** Intervalo entre as linhas da sequência (ms). */
export const INTRO_STEP_MS = 1800;

/** Rótulo do botão discreto que inicia a sequência. */
export const INTRO_START_LABEL = "Iniciar";

export interface IntroProps {
  content: ChapterTexts;
  onNavigate: (event: NavEvent) => void;
}

export default function Intro({ content, onNavigate }: IntroProps) {
  const { opening, nameReveal, universeLine, ctaLabel } = content.intro;
  const lines = [opening, nameReveal, universeLine];

  const [started, setStarted] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const { visibleIndex, done } = useTimedSequence({
    lines,
    stepMs: INTRO_STEP_MS,
    enabled: started,
  });

  // Mantém o callback estável para não reiniciar o timer da transição.
  const navRef = useRef(onNavigate);
  useEffect(() => {
    navRef.current = onNavigate;
  }, [onNavigate]);
  const handleDustComplete = useCallback(() => navRef.current("next"), []);

  return (
    <section className="intro" aria-labelledby="intro-title">
      <h1 id="intro-title" className="visually-hidden">
        Uma surpresa para você
      </h1>

      <StarField intensity={0.85} />

      <div className="intro__astros" aria-hidden="true">
        <MoonOrb size={96} intensity={0.8} className="intro__moon" />
        <SunOrb size={120} intensity={0.9} className="intro__sun" />
      </div>

      <div className="intro__content">
        {started && (
          <div className="intro__lines" aria-live="polite">
            {lines.slice(0, visibleIndex + 1).map((line, i) => (
              <p
                key={i}
                className={`intro__line${i === 1 ? " intro__line--name" : ""}`}
              >
                {line}
              </p>
            ))}
          </div>
        )}

        {started && done && (
          <button
            type="button"
            className="intro__cta"
            onClick={() => setLeaving(true)}
            disabled={leaving}
          >
            {ctaLabel}
          </button>
        )}
      </div>

      {!started && (
        <button
          type="button"
          className="intro__start"
          onClick={() => setStarted(true)}
        >
          {INTRO_START_LABEL}
        </button>
      )}

      <GoldDustTransition active={leaving} onComplete={handleDustComplete} />
    </section>
  );
}
