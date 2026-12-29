/**
 * Sistema centralizado de fotografias: slots canônicos, resolução e placeholders.
 *
 * Regras:
 * - `AVAILABLE_IMAGE_FILES` lista os nomes canônicos copiados para
 *   `public/images/` (steicy-01..06, casal-01..02 e colar).
 * - `resolvePhoto` marca um slot como disponível se e somente se o nome do
 *   arquivo do slot consta em `declaredFiles` (que, em produção, recebe
 *   `AVAILABLE_IMAGE_FILES`).
 * - Quando disponível, `src` é `"images/<arquivo>"` (relativo à base Vite).
 * - Quando indisponível, `src === undefined` e o componente renderiza um
 *   placeholder elegante identificando o arquivo esperado.
 * - O slot `colar` está disponível (`colar.jpg` copiado e declarado); se o
 *   arquivo deixar de ser declarado, volta a mostrar o placeholder.
 */

/** Identificadores canônicos de cada slot de fotografia. */
export type SlotId =
  | "steicy-01"
  | "steicy-02"
  | "steicy-03"
  | "steicy-04"
  | "steicy-05"
  | "steicy-06"
  | "casal-01"
  | "casal-02"
  | "colar";

/** Metadados de um slot de fotografia. */
export interface PhotoSlot {
  slotId: SlotId;
  /** Nome do arquivo esperado em `public/images/`. */
  file: string;
  /** Descrição acessível em pt-BR (respeitosa; sem datas ou legendas inventadas). */
  alt: string;
  /** Legenda opcional; ausente por padrão — nunca preenchida com dados inventados. */
  caption?: string;
}

/** Resultado da resolução de um slot: foto disponível ou placeholder. */
export interface ResolvedPhoto {
  slot: PhotoSlot;
  /** Verdadeiro somente se o nome canônico do arquivo consta em `declaredFiles`. */
  available: boolean;
  /**
   * Caminho relativo à base da aplicação, e.g. `"images/steicy-01.jpg"`.
   * Ausente quando `available === false`.
   */
  src?: string;
}

/**
 * Configuração das fotos utilizadas por capítulo.
 * Contém apenas os `slotId`s; a resolução real é feita por `resolvePhoto`.
 */
export interface PhotosConfig {
  /** Slot da foto em destaque no capítulo 2 (moldura dourada). */
  heroSlot: SlotId;
  /** Slot da foto integrada ao cenário do capítulo 4. */
  sunStorySlot: SlotId;
  /** Slots do álbum de memórias do capítulo 3 (ordem de exibição). */
  timelineSlots: SlotId[];
  /** Slot do capítulo 5 — foto do colar (placeholder até a foto real existir). */
  necklaceSlot: SlotId;
}

// ---------------------------------------------------------------------------
// Dados canônicos
// ---------------------------------------------------------------------------

/**
 * Os 9 slots canônicos da apresentação.
 * Os `alt` são respeitosos e em pt-BR; nenhuma legenda ou data é inventada.
 */
export const PHOTO_SLOTS: PhotoSlot[] = [
  {
    slotId: "steicy-01",
    file: "steicy-01.jpg",
    alt: "Fotografia de Steicy",
  },
  {
    slotId: "steicy-02",
    file: "steicy-02.jpg",
    alt: "Fotografia de Steicy",
  },
  {
    slotId: "steicy-03",
    file: "steicy-03.jpg",
    alt: "Fotografia de Steicy",
  },
  {
    slotId: "steicy-04",
    file: "steicy-04.jpg",
    alt: "Fotografia de Steicy",
  },
  {
    slotId: "steicy-05",
    file: "steicy-05.jpg",
    alt: "Fotografia de Steicy",
  },
  {
    slotId: "steicy-06",
    file: "steicy-06.jpg",
    alt: "Fotografia de Steicy",
  },
  {
    slotId: "casal-01",
    file: "casal-01.jpg",
    alt: "Fotografia do casal",
  },
  {
    slotId: "casal-02",
    file: "casal-02.jpg",
    alt: "Fotografia do casal",
  },
  {
    slotId: "colar",
    file: "colar.jpg",
    alt: "Foto do colar Sol e Lua",
  },
];

/**
 * Nomes canônicos dos arquivos presentes em `public/images/`.
 * Nunca altere esta lista manualmente sem copiar o arquivo correspondente
 * para `public/images/`.
 */
export const AVAILABLE_IMAGE_FILES: string[] = [
  "steicy-01.jpg",
  "steicy-02.jpg",
  "steicy-03.jpg",
  "steicy-04.jpg",
  "steicy-05.jpg",
  "steicy-06.jpg",
  "casal-01.jpg",
  "casal-02.jpg",
  "colar.jpg",
];

/**
 * Configuração das fotos utilizadas por capítulo na apresentação.
 * - `heroSlot`: foto em destaque do capítulo 2.
 * - `sunStorySlot`: foto integrada ao amanhecer do capítulo 4.
 * - `timelineSlots`: 8 slots (steicy-01..06 + casal-01..02) em ordem de exibição
 *   no álbum do capítulo 3.
 * - `necklaceSlot`: slot do colar (capítulo 5) — foto real quando declarada,
 *   placeholder caso contrário.
 */
export const photosConfig: PhotosConfig = {
  heroSlot: "steicy-01",
  sunStorySlot: "steicy-02",
  timelineSlots: [
    "steicy-01",
    "steicy-02",
    "steicy-03",
    "steicy-04",
    "steicy-05",
    "steicy-06",
    "casal-01",
    "casal-02",
  ],
  necklaceSlot: "colar",
};

// ---------------------------------------------------------------------------
// Funções puras de resolução (Algoritmo 2 do design)
// ---------------------------------------------------------------------------

/**
 * Resolve um slot de fotografia contra a lista de arquivos declarados.
 *
 * @param slotId - Identificador canônico do slot.
 * @param declaredFiles - Lista de nomes de arquivo presentes em `public/images/`.
 *   Em produção, passe `AVAILABLE_IMAGE_FILES`.
 * @returns `ResolvedPhoto` com `available: true` e `src` preenchido quando o
 *   arquivo do slot está em `declaredFiles`; caso contrário `available: false`
 *   e `src: undefined`. Se `slotId` for desconhecido, retorna deterministicamente
 *   `available: false, src: undefined` sem lançar exceção.
 *
 * **Pré-condições:** `declaredFiles` é uma lista de nomes sem caminho.
 * **Pós-condições:**
 *   - `available === declaredFiles.includes(slot.file)`
 *   - quando `available`, `src` começa com `"images/"` e termina com `slot.file`
 *   - quando `!available`, `src === undefined`
 *   - nenhum caminho fora do prefixo `images/` é gerado
 */
export function resolvePhoto(
  slotId: string,
  declaredFiles: string[]
): ResolvedPhoto {
  const slot = PHOTO_SLOTS.find((s) => s.slotId === slotId);

  // slotId desconhecido: retorno determinístico sem crash
  if (!slot) {
    const unknownSlot: PhotoSlot = {
      slotId: slotId as SlotId,
      file: "",
      alt: "",
    };
    return { slot: unknownSlot, available: false, src: undefined };
  }

  const available = declaredFiles.includes(slot.file);
  return {
    slot,
    available,
    src: available ? `images/${slot.file}` : undefined,
  };
}

/**
 * Resolve uma lista de slots contra os arquivos declarados, preservando
 * a ordem e o comprimento do array de entrada.
 *
 * @param slots - Ids dos slots a resolver (e.g. `photosConfig.timelineSlots`).
 * @param declaredFiles - Lista de nomes de arquivo presentes em `public/images/`.
 * @returns Array de `ResolvedPhoto` com um elemento por entrada em `slots`,
 *   na mesma ordem.
 *
 * **Pós-condições:**
 *   - `result.length === slots.length`
 *   - cada elemento é equivalente a `resolvePhoto(slots[i], declaredFiles)`
 */
export function resolveGallery(
  slots: string[],
  declaredFiles: string[]
): ResolvedPhoto[] {
  return slots.map((slotId) => resolvePhoto(slotId, declaredFiles));
}
