/**
 * SunStory — Capítulo 4: "Você é a minha luz".
 *
 * Sol dourado com brilho suave, fundo em transição gradual noite→amanhecer,
 * sequência das quatro mensagens (a última com destaque dourado) e a foto do
 * `sunStorySlot` integrada ao cenário.
 *
 * A sequência é habilitada na montagem: a chegada ao capítulo já decorre do
 * clique do usuário no CTA/navegação do capítulo anterior (a exigência de
 * interação explícita do req. 1.4 vale apenas para o capítulo 1).
 *
 * Requirements: 3.6, 5.12, 6.2
 */
import type { ChapterTexts } from "../config/content";
import type { NavEvent } from "../hooks/useChapterNavigation";
import { useTimedSequence } from "../hooks/useTimedSequence";
import { AVAILABLE_IMAGE_FILES, photosConfig, resolvePhoto } from "../config/photos";
import PhotoFrame from "./PhotoFrame";
import StarField from "./scenery/StarField";
import SunOrb from "./scenery/SunOrb";
import "./SunStory.css";

/** Intervalo entre as mensagens (ms). */
export const SUNSTORY_STEP_MS = 2200;

export interface SunStoryProps {
  content: ChapterTexts;
  onNavigate: (event: NavEvent) => void;
}

export default function SunStory({ content, onNavigate }: SunStoryProps) {
  const { lines: preLines, highlightLine, ctaLabel } = content.sunStory;
  const lines = [...preLines, highlightLine];
  const photo = resolvePhoto(photosConfig.sunStorySlot, AVAILABLE_IMAGE_FILES);

  const { visibleIndex, done } = useTimedSequence({
    lines,
    stepMs: SUNSTORY_STEP_MS,
    enabled: true,
  });

  const lastIndex = lines.length - 1;

  return (
    <section className="sunstory" aria-labelledby="sunstory-title">
      <h1 id="sunstory-title" className="visually-hidden">
        Você é a minha luz
      </h1>

      {/* Fundo: noite → amanhecer por cross-fade de opacidade */}
      <div className="sunstory__sky sunstory__sky--night" aria-hidden="true" />
      <div className="sunstory__sky sunstory__sky--dawn" aria-hidden="true" />
      <StarField intensity={0.6} />

      <div className="sunstory__sun" aria-hidden="true">
        <SunOrb size={180} intensity={1} />
      </div>

      <div className="sunstory__content">
        <div className="sunstory__photo">
          <PhotoFrame resolved={photo} aspectRatio="3/4" className="sunstory__frame" />
        </div>

        <div className="sunstory__lines" aria-live="polite">
          {lines.slice(0, visibleIndex + 1).map((line, i) => (
            <p
              key={i}
              className={`sunstory__line${
                i === lastIndex ? " sunstory__line--highlight" : ""
              }`}
            >
              {line}
            </p>
          ))}
        </div>

        {done && (
          <button
            type="button"
            className="sunstory__cta"
            onClick={() => onNavigate("next")}
          >
            {ctaLabel}
          </button>
        )}
      </div>
    </section>
  );
}
