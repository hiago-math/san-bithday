/**
 * Raiz da aplicação "Steicy, meu Sol e minha Lua".
 *
 * Responsabilidades:
 *   - Gerenciar o estado de navegação via `useChapterNavigation`.
 *   - Rotear para o componente de capítulo correto pelo índice.
 *   - Aplicar classes de transição baseadas na direção da navegação.
 *   - Montar ProgressIndicator e MusicControl (stub).
 *
 * Requisitos: 1.1, 1.3, 2.1
 */

import { useChapterNavigation } from "./hooks/useChapterNavigation";
import type { ChapterIndex, NavEvent } from "./hooks/useChapterNavigation";
import ProgressIndicator from "./components/ProgressIndicator";
import Intro from "./components/Intro";
import Birthday from "./components/Birthday";
import Timeline from "./components/Timeline";
import PhotoGallery from "./components/PhotoGallery";
import SunStory from "./components/SunStory";
import SunAndMoon from "./components/SunAndMoon";
import LoveLetter from "./components/LoveLetter";
import MusicControl from "./components/MusicControl";
import { content } from "./config/content";
import { resolveAudioSrc } from "./config/audio";

// ---------------------------------------------------------------------------
// Stubs de capítulos — serão substituídos pelos componentes reais nas
// tarefas 6 a 11. Por ora, renderizam um div identificado com o título.
// ---------------------------------------------------------------------------


// Mapeamento fixo dos índices para os componentes de capítulo.
const CHAPTER_COMPONENTS = [
  Intro,
  Birthday,
  Timeline,
  SunStory,
  SunAndMoon,
  LoveLetter,
] as const;

const TOTAL_CHAPTERS = 6;

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

export default function App() {
  const nav = useChapterNavigation(TOTAL_CHAPTERS);
  const { state } = nav;

  // Componente do capítulo corrente
  const Chapter = CHAPTER_COMPONENTS[state.index];

  /**
   * onJump: salta diretamente para o capítulo do índice fornecido via jumpTo.
   */
  function handleJump(targetIndex: number) {
    nav.jumpTo(targetIndex);
  }

  /** Despacha eventos de navegação disparados pelos CTAs dos capítulos. */
  function handleNavigate(event: NavEvent) {
    if (event === "next") nav.next();
    else if (event === "prev") nav.prev();
    else if (event === "restart") nav.restart();
    else nav.jumpTo(event.index);
  }

  return (
    <>
      <main
        className={`chapter chapter--${state.index} enter-${state.direction}`}
        aria-label="Steicy, meu Sol e minha Lua"
        key={state.index}
      >
        {state.index === 2 ? (
          <Timeline
            content={content}
            onNavigate={handleNavigate}
            gallery={<PhotoGallery />}
          />
        ) : (
          <Chapter content={content} onNavigate={handleNavigate} />
        )}
      </main>

      <ProgressIndicator
        total={TOTAL_CHAPTERS}
        current={state.index as ChapterIndex}
        onNext={nav.next}
        onPrev={nav.prev}
        onJump={handleJump}
      />

      <MusicControl audioSrc={resolveAudioSrc()} />
    </>
  );
}
