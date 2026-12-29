/**
 * Timeline — Capítulo 3: "Desde fevereiro de 2018".
 *
 * Marco "Fevereiro de 2018" com a frase do design, linha do tempo visual
 * romântica e frase final de fechamento. Todo o texto vem de
 * `content.timeline`; nenhuma data ou acontecimento é inventado.
 * A nota do autor (`content.timeline.note`) não é exibida ao público.
 *
 * Ponto de composição: a prop `gallery` recebe o álbum de memórias
 * (PhotoGallery, tarefa 8.2), renderizado entre o marco e a frase final.
 *
 * Requirements: 3.4, 3.5
 */
import type { ReactNode } from "react";
import type { ChapterTexts } from "../config/content";
import type { NavEvent } from "../hooks/useChapterNavigation";
import StarField from "./scenery/StarField";
import "./Timeline.css";

export interface TimelineProps {
  content: ChapterTexts;
  onNavigate?: (event: NavEvent) => void;
  /** Ponto de composição para o álbum de memórias (PhotoGallery). */
  gallery?: ReactNode;
}

export default function Timeline({ content, gallery }: TimelineProps) {
  const { milestoneLabel, milestoneBody, closingLine } = content.timeline;

  return (
    <section className="timeline" aria-labelledby="timeline-milestone">
      <StarField intensity={0.6} />

      <div className="timeline__content">
        <ol className="timeline__track">
          <li className="timeline__milestone">
            <span className="timeline__node" aria-hidden="true">
              ❤
            </span>
            <h1 id="timeline-milestone" className="timeline__label">
              {milestoneLabel}
            </h1>
            <p className="timeline__body">{milestoneBody}</p>
          </li>
        </ol>

        <div className="timeline__line" aria-hidden="true" />

        {gallery ? (
          <div className="timeline__gallery" data-testid="timeline-gallery">
            {gallery}
          </div>
        ) : null}

        <p className="timeline__closing">{closingLine}</p>
      </div>
    </section>
  );
}
