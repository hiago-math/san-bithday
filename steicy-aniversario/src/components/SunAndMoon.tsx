/**
 * SunAndMoon — Capítulo 5: "O Sol e a Lua".
 *
 * Palco cinematográfico com Sol e Lua em movimento orbital lento que se
 * aproximam simbolicamente, com brilho delicado no encontro. O palco fica
 * acima dos textos (sem sobreposição). Os textos do Sol e da Lua aparecem em
 * sequência, seguidos dos pingentes em SVG e do CTA.
 *
 * O espaço da foto do colar (`.sunandmoon__necklace-slot`) usa `necklaceSlot`
 * via resolvePhoto + PhotoFrame, com placeholder identificado se indisponível.
 *
 * Requirements: 3.7, 6.3, 5.13
 */
import type { ChapterTexts } from "../config/content";
import type { NavEvent } from "../hooks/useChapterNavigation";
import { useTimedSequence } from "../hooks/useTimedSequence";
import { AVAILABLE_IMAGE_FILES, photosConfig, resolvePhoto } from "../config/photos";
import PhotoFrame from "./PhotoFrame";
import StarField from "./scenery/StarField";
import SunOrb from "./scenery/SunOrb";
import MoonOrb from "./scenery/MoonOrb";
import "./SunAndMoon.css";

/** Intervalo entre as mensagens (ms). */
export const SUNANDMOON_STEP_MS = 2400;

export interface SunAndMoonProps {
  content: ChapterTexts;
  onNavigate: (event: NavEvent) => void;
}

/** Pingente simbólico do Sol (SVG). */
export function SunPendant() {
  return (
    <svg
      className="pendant pendant--sun"
      viewBox="0 0 60 80"
      width="60"
      height="80"
      role="img"
      aria-label="Pingente do Sol"
    >
      <path d="M30 0 V22" stroke="#F5C76B" strokeWidth="1.5" fill="none" />
      <g stroke="#F5C76B" strokeWidth="2" strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          const x1 = 30 + Math.cos(a) * 17;
          const y1 = 50 + Math.sin(a) * 17;
          const x2 = 30 + Math.cos(a) * 23;
          const y2 = 50 + Math.sin(a) * 23;
          return (
            <line
              key={i}
              x1={x1.toFixed(2)}
              y1={y1.toFixed(2)}
              x2={x2.toFixed(2)}
              y2={y2.toFixed(2)}
            />
          );
        })}
      </g>
      <circle cx="30" cy="50" r="13" fill="#FFE3A3" stroke="#F5C76B" strokeWidth="2" />
    </svg>
  );
}

/** Pingente simbólico da Lua (SVG). */
export function MoonPendant() {
  return (
    <svg
      className="pendant pendant--moon"
      viewBox="0 0 60 80"
      width="60"
      height="80"
      role="img"
      aria-label="Pingente da Lua"
    >
      <path d="M30 0 V22" stroke="#c8d8e8" strokeWidth="1.5" fill="none" />
      <path
        d="M38 28 A22 22 0 1 0 38 72 A17 17 0 1 1 38 28 Z"
        fill="#e4edf5"
        stroke="#c8d8e8"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function SunAndMoon({ content, onNavigate }: SunAndMoonProps) {
  const { sunLines, moonLines, ctaLabel, necklacePlaceholderNote } =
    content.sunAndMoon;
  const necklace = resolvePhoto(photosConfig.necklaceSlot, AVAILABLE_IMAGE_FILES);
  const lines = [...sunLines, ...moonLines];
  const sunCount = sunLines.length;

  const { visibleIndex, done } = useTimedSequence({
    lines,
    stepMs: SUNANDMOON_STEP_MS,
    enabled: true,
  });

  return (
    <section className="sunandmoon" aria-labelledby="sunandmoon-title">
      <h1 id="sunandmoon-title" className="visually-hidden">
        O Sol e a Lua
      </h1>

      <StarField intensity={0.7} />

      {/* Palco dos astros: acima dos textos, sem sobreposição */}
      <div className="sunandmoon__stage" aria-hidden="true">
        <div className="sunandmoon__astro sunandmoon__astro--sun">
          <SunOrb size={96} intensity={0.9} />
        </div>
        <div className="sunandmoon__astro sunandmoon__astro--moon">
          <MoonOrb size={80} intensity={0.8} />
        </div>
        <div className="sunandmoon__meeting-glow" />
      </div>

      <div className="sunandmoon__content">
        <div className="sunandmoon__lines" aria-live="polite">
          {lines.slice(0, visibleIndex + 1).map((line, i) => (
            <p
              key={i}
              className={`sunandmoon__line ${
                i < sunCount ? "sunandmoon__line--sun" : "sunandmoon__line--moon"
              }`}
            >
              {line}
            </p>
          ))}
        </div>

        <div className="sunandmoon__pendants">
          <SunPendant />
          <MoonPendant />
        </div>

        {/* Foto do colar; placeholder identificado quando não declarada */}
        <div className="sunandmoon__necklace-slot" data-slot="colar">
          <PhotoFrame resolved={necklace} lazy aspectRatio="4/5" />
          {!necklace.available && (
            <p className="sunandmoon__necklace-note">
              {necklacePlaceholderNote}
            </p>
          )}
        </div>

        {done && (
          <button
            type="button"
            className="sunandmoon__cta"
            onClick={() => onNavigate("next")}
          >
            {ctaLabel}
          </button>
        )}
      </div>
    </section>
  );
}
