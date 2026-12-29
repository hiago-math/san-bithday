/**
 * MusicControl — botão discreto para ativar/pausar/retomar a música opcional.
 *
 * Estados: "hidden" (sem áudio declarado) | "paused" | "playing".
 * - A reprodução só começa após clique (política de autoplay).
 * - Qualquer falha de áudio é engolida: o estado volta a "paused".
 *
 * Requisitos: 8.1, 8.2, 8.3, 8.4
 */

import { useEffect, useRef, useState } from "react";
import "./MusicControl.css";

export type MusicState = "hidden" | "paused" | "playing";

export interface MusicControlProps {
  /** Caminho relativo à base, ex.: "audio/musica.mp3". Ausente = não renderiza. */
  audioSrc?: string;
}

export default function MusicControl({ audioSrc }: MusicControlProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  const state: MusicState = !audioSrc
    ? "hidden"
    : playing
      ? "playing"
      : "paused";

  // Libera o áudio ao desmontar ou quando a fonte muda.
  useEffect(() => {
    return () => {
      try {
        audioRef.current?.pause();
      } catch {
        /* silencioso */
      }
      audioRef.current = null;
    };
  }, [audioSrc]);

  if (state === "hidden") return null;

  function pause() {
    try {
      audioRef.current?.pause();
    } catch {
      /* silencioso */
    }
    setPlaying(false);
  }

  function handleClick() {
    if (playing) {
      pause();
      return;
    }
    try {
      if (!audioRef.current) {
        const audio = new Audio(audioSrc);
        audio.loop = true;
        audio.addEventListener("error", () => setPlaying(false));
        audioRef.current = audio;
      }
      const result = audioRef.current.play() as Promise<void> | undefined;
      setPlaying(true);
      if (result && typeof result.catch === "function") {
        result.catch(() => setPlaying(false));
      }
    } catch {
      setPlaying(false);
    }
  }

  return (
    <button
      type="button"
      className={`music-control music-control--${state}`}
      onClick={handleClick}
      aria-pressed={state === "playing"}
      aria-label={state === "playing" ? "Pausar música" : "Tocar música"}
      data-state={state}
    >
      <span aria-hidden="true">{state === "playing" ? "♪" : "♫"}</span>
    </button>
  );
}
