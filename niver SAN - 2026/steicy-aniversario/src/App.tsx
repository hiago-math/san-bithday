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
import type { ChapterIndex } from "./hooks/useChapterNavigation";
import ProgressIndicator from "./components/ProgressIndicator";

// ---------------------------------------------------------------------------
// Stubs de capítulos — serão substituídos pelos componentes reais nas
// tarefas 6 a 11. Por ora, renderizam um div identificado com o título.
// ---------------------------------------------------------------------------

function ChapterIntro() {
  return <div className="chapter-stub chapter-stub--intro">Uma surpresa para você</div>;
}

function ChapterBirthday() {
  return <div className="chapter-stub chapter-stub--birthday">26 voltas ao redor do Sol ☀️</div>;
}

function ChapterTimeline() {
  return <div className="chapter-stub chapter-stub--timeline">Desde fevereiro de 2018</div>;
}

function ChapterSunStory() {
  return <div className="chapter-stub chapter-stub--sunstory">Você é a minha luz</div>;
}

function ChapterSunAndMoon() {
  return <div className="chapter-stub chapter-stub--sunandmoon">O Sol e a Lua</div>;
}

function ChapterLoveLetter() {
  return <div className="chapter-stub chapter-stub--loveletter">Minha carta para você</div>;
}

/** Stub de MusicControl — será substituído na tarefa 12.1. */
function MusicControlStub() {
  return <div className="music-control-stub" aria-hidden="true" />;
}

// Mapeamento fixo dos índices para os componentes de capítulo.
const CHAPTER_COMPONENTS = [
  ChapterIntro,
  ChapterBirthday,
  ChapterTimeline,
  ChapterSunStory,
  ChapterSunAndMoon,
  ChapterLoveLetter,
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

  return (
    <>
      <main
        className={`chapter chapter--${state.index} enter-${state.direction}`}
        aria-label="Steicy, meu Sol e minha Lua"
        key={state.index}
      >
        <Chapter />
      </main>

      <ProgressIndicator
        total={TOTAL_CHAPTERS}
        current={state.index as ChapterIndex}
        onNext={nav.next}
        onPrev={nav.prev}
        onJump={handleJump}
      />

      <MusicControlStub />
    </>
  );
}
