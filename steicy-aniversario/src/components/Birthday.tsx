/**
 * Birthday — Capítulo 2: "26 voltas ao redor do Sol ☀️".
 *
 * Foto em destaque (heroSlot) em moldura dourada com iluminação suave e
 * profundidade discreta, estrelas animadas, mensagem de parabéns e CTA.
 * Textos vêm exclusivamente de `content.birthday`.
 *
 * Requirements: 3.3, 5.10
 */
import type { ChapterTexts } from "../config/content";
import type { NavEvent } from "../hooks/useChapterNavigation";
import { AVAILABLE_IMAGE_FILES, photosConfig, resolvePhoto } from "../config/photos";
import PhotoFrame from "./PhotoFrame";
import StarField from "./scenery/StarField";
import "./Birthday.css";

export interface BirthdayProps {
  content: ChapterTexts;
  onNavigate: (event: NavEvent) => void;
}

/** Posições fixas (em %) das pequenas estrelas decorativas ao redor da foto. */
const SPARKLES = [
  { top: "6%", left: "8%", delay: "0s" },
  { top: "14%", left: "88%", delay: "0.8s" },
  { top: "46%", left: "2%", delay: "1.6s" },
  { top: "62%", left: "94%", delay: "0.4s" },
  { top: "90%", left: "14%", delay: "1.2s" },
  { top: "92%", left: "84%", delay: "2s" },
] as const;

export default function Birthday({ content, onNavigate }: BirthdayProps) {
  const { title, subtitle, body, ctaLabel } = content.birthday;
  const hero = resolvePhoto(photosConfig.heroSlot, AVAILABLE_IMAGE_FILES);

  return (
    <section className="birthday" aria-labelledby="birthday-title">
      <StarField intensity={0.7} />
      <div className="birthday__glow" aria-hidden="true" />

      <div className="birthday__content">
        <h1 id="birthday-title" className="birthday__title">
          {title}
        </h1>
        <p className="birthday__subtitle">{subtitle}</p>

        <div className="birthday__photo">
          {SPARKLES.map((s, i) => (
            <span
              key={i}
              className="birthday__sparkle"
              aria-hidden="true"
              style={{ top: s.top, left: s.left, animationDelay: s.delay }}
            />
          ))}
          <PhotoFrame
            resolved={hero}
            aspectRatio="3/4"
            className="birthday__frame"
          />
        </div>

        <p className="birthday__body">{body}</p>

        <button
          type="button"
          className="birthday__cta"
          onClick={() => onNavigate("next")}
        >
          {ctaLabel}
        </button>
      </div>
    </section>
  );
}
