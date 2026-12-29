/**
 * Configuração do áudio opcional.
 *
 * `AVAILABLE_AUDIO_FILES` lista os arquivos presentes em `public/audio/`.
 * Enquanto `musica.mp3` não for declarado (e fornecido pelo usuário), o
 * controle de música não é renderizado.
 */

/** Nome canônico do arquivo de música. */
export const AUDIO_FILE = "musica.mp3";

/** Arquivos de áudio declarados em `public/audio/`. Vazio por padrão. */
export const AVAILABLE_AUDIO_FILES: string[] = [];

/**
 * Resolve o caminho do áudio relativo à base, ou `undefined` quando não declarado.
 */
export function resolveAudioSrc(
  declaredFiles: string[] = AVAILABLE_AUDIO_FILES
): string | undefined {
  return declaredFiles.includes(AUDIO_FILE) ? `audio/${AUDIO_FILE}` : undefined;
}
