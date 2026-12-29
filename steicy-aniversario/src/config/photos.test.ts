import {
  AVAILABLE_IMAGE_FILES,
  PHOTO_SLOTS,
  photosConfig,
  resolveGallery,
  resolvePhoto,
} from "./photos";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Nomes canônicos esperados por slot (a fonte de verdade para os testes). */
const CANONICAL_FILES: Record<string, string> = {
  "steicy-01": "steicy-01.jpg",
  "steicy-02": "steicy-02.jpg",
  "steicy-03": "steicy-03.jpg",
  "steicy-04": "steicy-04.jpg",
  "steicy-05": "steicy-05.jpg",
  "steicy-06": "steicy-06.jpg",
  "casal-01": "casal-01.jpg",
  "casal-02": "casal-02.jpg",
  "colar": "colar.jpg",
};

// ---------------------------------------------------------------------------
// PHOTO_SLOTS — estrutura e cardinalidade
// ---------------------------------------------------------------------------

describe("PHOTO_SLOTS", () => {
  it("declara exatamente 9 slots canônicos", () => {
    expect(PHOTO_SLOTS).toHaveLength(9);
  });

  it("contém os 9 slotIds esperados sem duplicatas", () => {
    const ids = PHOTO_SLOTS.map((s) => s.slotId);
    const expected = [
      "steicy-01",
      "steicy-02",
      "steicy-03",
      "steicy-04",
      "steicy-05",
      "steicy-06",
      "casal-01",
      "casal-02",
      "colar",
    ];
    expect(ids).toEqual(expected);
    // sem duplicatas
    expect(new Set(ids).size).toBe(9);
  });

  it("cada slot tem o arquivo canônico esperado", () => {
    for (const slot of PHOTO_SLOTS) {
      expect(slot.file).toBe(CANONICAL_FILES[slot.slotId]);
    }
  });

  it("cada slot tem um alt não-vazio em pt-BR", () => {
    for (const slot of PHOTO_SLOTS) {
      expect(typeof slot.alt).toBe("string");
      expect(slot.alt.length).toBeGreaterThan(0);
    }
  });

  it("nenhum slot tem caption inventado por padrão", () => {
    for (const slot of PHOTO_SLOTS) {
      // caption é opcional; quando ausente, deve ser undefined (não string vazia)
      expect(slot.caption).toBeUndefined();
    }
  });
});

// ---------------------------------------------------------------------------
// AVAILABLE_IMAGE_FILES — arquivos canônicos declarados
// ---------------------------------------------------------------------------

describe("AVAILABLE_IMAGE_FILES", () => {
  it("declara os 9 nomes canônicos (steicy-01..06, casal-01..02, colar)", () => {
    expect([...AVAILABLE_IMAGE_FILES].sort()).toEqual(
      PHOTO_SLOTS.map((s) => s.file).sort()
    );
  });

  it("todos os slots da photosConfig resolvem como disponíveis", () => {
    const ids = [
      photosConfig.heroSlot,
      photosConfig.sunStorySlot,
      photosConfig.necklaceSlot,
      ...photosConfig.timelineSlots,
    ];
    for (const id of ids) {
      expect(resolvePhoto(id, AVAILABLE_IMAGE_FILES).available).toBe(true);
    }
  });
});

// ---------------------------------------------------------------------------
// photosConfig — configuração por capítulo
// ---------------------------------------------------------------------------

describe("photosConfig", () => {
  it("heroSlot aponta para steicy-01", () => {
    expect(photosConfig.heroSlot).toBe("steicy-01");
  });

  it("sunStorySlot aponta para steicy-02", () => {
    expect(photosConfig.sunStorySlot).toBe("steicy-02");
  });

  it("necklaceSlot aponta para colar", () => {
    expect(photosConfig.necklaceSlot).toBe("colar");
  });

  it("timelineSlots contém os 8 slots steicy e casal na ordem de exibição", () => {
    expect(photosConfig.timelineSlots).toEqual([
      "steicy-01",
      "steicy-02",
      "steicy-03",
      "steicy-04",
      "steicy-05",
      "steicy-06",
      "casal-01",
      "casal-02",
    ]);
  });
});

// ---------------------------------------------------------------------------
// resolvePhoto — slot indisponível (arquivo não declarado)
// ---------------------------------------------------------------------------

describe("resolvePhoto — slot indisponível", () => {
  const noFiles: string[] = [];

  it("retorna available: false quando o arquivo não está declarado", () => {
    const result = resolvePhoto("steicy-01", noFiles);
    expect(result.available).toBe(false);
  });

  it("retorna src === undefined quando o slot é indisponível", () => {
    const result = resolvePhoto("steicy-01", noFiles);
    expect(result.src).toBeUndefined();
  });

  it("retorna o slot correto mesmo quando indisponível", () => {
    const result = resolvePhoto("casal-01", noFiles);
    expect(result.slot.slotId).toBe("casal-01");
    expect(result.slot.file).toBe("casal-01.jpg");
  });

  it("colar é indisponível quando colar.jpg não está declarado", () => {
    const result = resolvePhoto("colar", noFiles);
    expect(result.available).toBe(false);
    expect(result.src).toBeUndefined();
  });

  it("colar é disponível com AVAILABLE_IMAGE_FILES", () => {
    const result = resolvePhoto("colar", AVAILABLE_IMAGE_FILES);
    expect(result.available).toBe(true);
    expect(result.src).toBe("images/colar.jpg");
  });

  it("slotId desconhecido retorna available: false sem crash", () => {
    const result = resolvePhoto("foto-inexistente", noFiles);
    expect(result.available).toBe(false);
    expect(result.src).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// resolvePhoto — slot disponível (arquivo declarado)
// ---------------------------------------------------------------------------

describe("resolvePhoto — slot disponível", () => {
  it("retorna available: true quando o arquivo está declarado", () => {
    const result = resolvePhoto("steicy-01", ["steicy-01.jpg"]);
    expect(result.available).toBe(true);
  });

  it("src começa com 'images/' quando o slot está disponível", () => {
    const result = resolvePhoto("steicy-01", ["steicy-01.jpg"]);
    expect(result.src).toMatch(/^images\//);
  });

  it("src termina com o nome canônico do arquivo", () => {
    const result = resolvePhoto("casal-02", ["casal-02.jpg"]);
    expect(result.src).toBe("images/casal-02.jpg");
  });

  it("src é exactly 'images/<file>' para cada slot steicy", () => {
    const steicySlots = ["steicy-01", "steicy-02", "steicy-03", "steicy-04", "steicy-05", "steicy-06"];
    for (const slotId of steicySlots) {
      const file = CANONICAL_FILES[slotId];
      const result = resolvePhoto(slotId, [file]);
      expect(result.src).toBe(`images/${file}`);
    }
  });

  it("outros arquivos declarados não alteram a disponibilidade de um slot ausente", () => {
    // declaramos steicy-02.jpg mas não steicy-01.jpg
    const result = resolvePhoto("steicy-01", ["steicy-02.jpg"]);
    expect(result.available).toBe(false);
    expect(result.src).toBeUndefined();
  });

  it("not generating paths outside images/ prefix", () => {
    const result = resolvePhoto("steicy-03", ["steicy-03.jpg"]);
    // src deve começar APENAS com "images/", sem "../" ou "/" absoluto
    expect(result.src).toBe("images/steicy-03.jpg");
    expect(result.src?.startsWith("/")).toBe(false);
    expect(result.src?.includes("..")).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// resolveGallery — ordem e comprimento preservados
// ---------------------------------------------------------------------------

describe("resolveGallery", () => {
  const noFiles: string[] = [];
  const allFiles = Object.values(CANONICAL_FILES);

  it("retorna array com mesmo comprimento que a entrada (todos indisponíveis)", () => {
    const slots = photosConfig.timelineSlots;
    const result = resolveGallery(slots, noFiles);
    expect(result).toHaveLength(slots.length);
  });

  it("retorna array com mesmo comprimento que a entrada (todos disponíveis)", () => {
    const slots = photosConfig.timelineSlots;
    const result = resolveGallery(slots, allFiles);
    expect(result).toHaveLength(slots.length);
  });

  it("preserva a ordem dos slots na saída", () => {
    const slots = ["steicy-01", "casal-01", "steicy-03"];
    const result = resolveGallery(slots, noFiles);
    expect(result[0].slot.slotId).toBe("steicy-01");
    expect(result[1].slot.slotId).toBe("casal-01");
    expect(result[2].slot.slotId).toBe("steicy-03");
  });

  it("array vazio de slots retorna array vazio", () => {
    const result = resolveGallery([], noFiles);
    expect(result).toEqual([]);
  });

  it("cada elemento é equivalente a resolvePhoto individual", () => {
    const slots = ["steicy-01", "steicy-02", "casal-01"];
    const declared = ["steicy-01.jpg", "casal-01.jpg"];
    const gallery = resolveGallery(slots, declared);
    for (let i = 0; i < slots.length; i++) {
      const direct = resolvePhoto(slots[i], declared);
      expect(gallery[i]).toEqual(direct);
    }
  });

  it("todos os slots ficam disponíveis quando todos os arquivos são declarados", () => {
    const slots = photosConfig.timelineSlots;
    const files = slots.map((id) => CANONICAL_FILES[id]);
    const result = resolveGallery(slots, files);
    expect(result.every((r) => r.available)).toBe(true);
    expect(result.every((r) => r.src !== undefined)).toBe(true);
  });

  it("todos os slots ficam indisponíveis com lista vazia", () => {
    const slots = photosConfig.timelineSlots;
    const result = resolveGallery(slots, []);
    expect(result.every((r) => !r.available)).toBe(true);
    expect(result.every((r) => r.src === undefined)).toBe(true);
  });
});
