/**
 * Testes de propriedade (fast-check) do sistema de fotografias.
 *
 * Property 6: Resolução de slots é biestável, determinística e monotônica
 * **Validates: Requirements 5.1, 5.2, 5.3, 5.5**
 *
 * Property 7: Ausência total de fotos preserva a funcionalidade
 * **Validates: Requirements 5.4, 8.2**
 *
 * Property 15: Caminhos de mídia permanecem relativos à base
 * **Validates: Requirements 5.2, 10.1**
 */
import fc from "fast-check";
import {
  PHOTO_SLOTS,
  resolvePhoto,
  resolveGallery,
} from "./photos";

// ---------------------------------------------------------------------------
// Geradores de apoio
// ---------------------------------------------------------------------------

/** Nomes canônicos de todos os 9 arquivos de slot. */
const ALL_CANONICAL_FILES = PHOTO_SLOTS.map((s) => s.file);

/** IDs de todos os 9 slots canônicos. */
const ALL_SLOT_IDS = PHOTO_SLOTS.map((s) => s.slotId);

/**
 * Gerador de um subarray não-vazio dos arquivos canônicos.
 * Usado para testar subconjuntos arbitrários de arquivos declarados.
 */
const arbSubarrayOfFiles = fc.subarray(ALL_CANONICAL_FILES, { minLength: 0 });

/**
 * Gerador de um slotId canônico arbitrário.
 */
const arbSlotId = fc.constantFrom(...ALL_SLOT_IDS);

/**
 * Gerador de uma lista arbitrária de slotIds (possivelmente com repetição),
 * para testar resolveGallery com arrays variados.
 */
const arbSlotArray = fc.array(arbSlotId, { minLength: 0, maxLength: 20 });

// ---------------------------------------------------------------------------
// Property 6: Resolução de slots é biestável, determinística e monotônica
// Validates: Requirements 5.1, 5.2, 5.3, 5.5
// ---------------------------------------------------------------------------

describe("Property 6: Resolução de slots é biestável, determinística e monotônica", () => {
  it(
    "resolvePhoto é biestável: available iff arquivo do slot está em declaredFiles",
    () => {
      fc.assert(
        fc.property(
          arbSlotId,
          arbSubarrayOfFiles,
          (slotId, declaredFiles) => {
            const result = resolvePhoto(slotId, declaredFiles);
            const slot = PHOTO_SLOTS.find((s) => s.slotId === slotId)!;
            const expectedAvailable = declaredFiles.includes(slot.file);
            expect(result.available).toBe(expectedAvailable);
          }
        ),
        { numRuns: 100 }
      );
    }
  );

  it(
    "quando disponível, src começa com 'images/' e termina com o nome canônico do arquivo",
    () => {
      fc.assert(
        fc.property(
          arbSlotId,
          arbSubarrayOfFiles,
          (slotId, declaredFiles) => {
            const result = resolvePhoto(slotId, declaredFiles);
            const slot = PHOTO_SLOTS.find((s) => s.slotId === slotId)!;

            if (result.available) {
              expect(result.src).toBeDefined();
              expect(result.src!.startsWith("images/")).toBe(true);
              expect(result.src!.endsWith(slot.file)).toBe(true);
              expect(result.src).toBe(`images/${slot.file}`);
            }
          }
        ),
        { numRuns: 100 }
      );
    }
  );

  it(
    "quando indisponível, src é undefined",
    () => {
      fc.assert(
        fc.property(
          arbSlotId,
          arbSubarrayOfFiles,
          (slotId, declaredFiles) => {
            const result = resolvePhoto(slotId, declaredFiles);

            if (!result.available) {
              expect(result.src).toBeUndefined();
            }
          }
        ),
        { numRuns: 100 }
      );
    }
  );

  it(
    "é determinística: chamar resolvePhoto duas vezes com os mesmos argumentos produz o mesmo resultado",
    () => {
      fc.assert(
        fc.property(
          arbSlotId,
          arbSubarrayOfFiles,
          (slotId, declaredFiles) => {
            const r1 = resolvePhoto(slotId, declaredFiles);
            const r2 = resolvePhoto(slotId, declaredFiles);
            expect(r1.available).toBe(r2.available);
            expect(r1.src).toBe(r2.src);
            expect(r1.slot.slotId).toBe(r2.slot.slotId);
            expect(r1.slot.file).toBe(r2.slot.file);
          }
        ),
        { numRuns: 100 }
      );
    }
  );

  it(
    "é monotônica: adicionar o arquivo de um slot à lista de declarados nunca torna indisponível um slot que já estava disponível",
    () => {
      fc.assert(
        fc.property(
          // slotId cujo arquivo vamos adicionar à lista
          arbSlotId,
          // subconjunto inicial de arquivos declarados
          arbSubarrayOfFiles,
          (addedSlotId, initialFiles) => {
            const addedSlot = PHOTO_SLOTS.find((s) => s.slotId === addedSlotId)!;
            const expandedFiles = initialFiles.includes(addedSlot.file)
              ? initialFiles
              : [...initialFiles, addedSlot.file];

            // Para cada slot canônico, verifica monotonicity
            for (const slotId of ALL_SLOT_IDS) {
              const before = resolvePhoto(slotId, initialFiles);
              const after = resolvePhoto(slotId, expandedFiles);

              // Se estava disponível antes, deve continuar disponível depois
              if (before.available) {
                expect(after.available).toBe(true);
              }
            }

            // O slot adicionado deve estar disponível após a adição
            const result = resolvePhoto(addedSlotId, expandedFiles);
            expect(result.available).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    }
  );

  it(
    "resolveGallery preserva comprimento e ordem do array de slots de entrada",
    () => {
      fc.assert(
        fc.property(
          arbSlotArray,
          arbSubarrayOfFiles,
          (slots, declaredFiles) => {
            const gallery = resolveGallery(slots, declaredFiles);

            // Comprimento preservado
            expect(gallery.length).toBe(slots.length);

            // Ordem preservada: cada elemento corresponde ao slot na mesma posição
            for (let i = 0; i < slots.length; i++) {
              expect(gallery[i].slot.slotId).toBe(slots[i]);
            }
          }
        ),
        { numRuns: 100 }
      );
    }
  );

  it(
    "cada elemento de resolveGallery é idêntico a resolvePhoto individual para o mesmo slot e declaredFiles",
    () => {
      fc.assert(
        fc.property(
          arbSlotArray,
          arbSubarrayOfFiles,
          (slots, declaredFiles) => {
            const gallery = resolveGallery(slots, declaredFiles);

            for (let i = 0; i < slots.length; i++) {
              const direct = resolvePhoto(slots[i], declaredFiles);
              expect(gallery[i].available).toBe(direct.available);
              expect(gallery[i].src).toBe(direct.src);
              expect(gallery[i].slot.slotId).toBe(direct.slot.slotId);
              expect(gallery[i].slot.file).toBe(direct.slot.file);
            }
          }
        ),
        { numRuns: 100 }
      );
    }
  );
});

// ---------------------------------------------------------------------------
// Property 7: Ausência total de fotos preserva a funcionalidade
// Validates: Requirements 5.4, 8.2
// ---------------------------------------------------------------------------

describe("Property 7: Ausência total de fotos preserva a funcionalidade", () => {
  it(
    "com declaredFiles vazio, todos os 9 slots canônicos retornam available: false e src: undefined",
    () => {
      for (const slotId of ALL_SLOT_IDS) {
        const result = resolvePhoto(slotId, []);
        expect(result.available).toBe(false);
        expect(result.src).toBeUndefined();
        expect(result.slot.slotId).toBe(slotId);
      }
    }
  );

  it(
    "para qualquer array arbitrário de slots com lista vazia, resolveGallery retorna todos available: false",
    () => {
      fc.assert(
        fc.property(
          arbSlotArray,
          (slots) => {
            const gallery = resolveGallery(slots, []);
            expect(gallery.length).toBe(slots.length);
            for (const resolved of gallery) {
              expect(resolved.available).toBe(false);
              expect(resolved.src).toBeUndefined();
            }
          }
        ),
        { numRuns: 100 }
      );
    }
  );

  it(
    "resolvePhoto com lista vazia nunca lança exceção para qualquer slotId canônico",
    () => {
      fc.assert(
        fc.property(
          arbSlotId,
          (slotId) => {
            expect(() => resolvePhoto(slotId, [])).not.toThrow();
            const result = resolvePhoto(slotId, []);
            expect(result).toBeDefined();
            expect(result.slot).toBeDefined();
          }
        ),
        { numRuns: 100 }
      );
    }
  );

  it(
    "resolveGallery com lista vazia de slots e qualquer declaredFiles retorna array vazio",
    () => {
      fc.assert(
        fc.property(
          arbSubarrayOfFiles,
          (declaredFiles) => {
            const result = resolveGallery([], declaredFiles);
            expect(result).toEqual([]);
          }
        ),
        { numRuns: 100 }
      );
    }
  );

  it(
    "para qualquer subconjunto de arquivos declarados (incluindo vazio), resolvePhoto nunca lança e retorna resultado coerente",
    () => {
      fc.assert(
        fc.property(
          arbSlotId,
          arbSubarrayOfFiles,
          (slotId, declaredFiles) => {
            expect(() => resolvePhoto(slotId, declaredFiles)).not.toThrow();
            const result = resolvePhoto(slotId, declaredFiles);

            // Coerência: available implica src definido; !available implica src undefined
            if (result.available) {
              expect(result.src).toBeDefined();
            } else {
              expect(result.src).toBeUndefined();
            }
          }
        ),
        { numRuns: 100 }
      );
    }
  );
});

// ---------------------------------------------------------------------------
// Property 15: Caminhos de mídia permanecem relativos à base
// Validates: Requirements 5.2, 10.1
// ---------------------------------------------------------------------------

describe("Property 15: Caminhos de mídia permanecem relativos à base", () => {
  it(
    "nenhum src gerado começa com '/' (caminhos absolutos proibidos)",
    () => {
      fc.assert(
        fc.property(
          arbSlotId,
          arbSubarrayOfFiles,
          (slotId, declaredFiles) => {
            const result = resolvePhoto(slotId, declaredFiles);
            if (result.src !== undefined) {
              expect(result.src.startsWith("/")).toBe(false);
            }
          }
        ),
        { numRuns: 100 }
      );
    }
  );

  it(
    "nenhum src gerado contém '..' (travessias de diretório proibidas)",
    () => {
      fc.assert(
        fc.property(
          arbSlotId,
          arbSubarrayOfFiles,
          (slotId, declaredFiles) => {
            const result = resolvePhoto(slotId, declaredFiles);
            if (result.src !== undefined) {
              expect(result.src.includes("..")).toBe(false);
            }
          }
        ),
        { numRuns: 100 }
      );
    }
  );

  it(
    "todo src disponível começa exatamente com 'images/' (relativo à base)",
    () => {
      fc.assert(
        fc.property(
          arbSlotId,
          arbSubarrayOfFiles,
          (slotId, declaredFiles) => {
            const result = resolvePhoto(slotId, declaredFiles);
            if (result.src !== undefined) {
              expect(result.src.startsWith("images/")).toBe(true);
            }
          }
        ),
        { numRuns: 100 }
      );
    }
  );

  it(
    "para todos os slots canônicos com todos os arquivos declarados, src é 'images/<arquivo>'",
    () => {
      for (const slot of PHOTO_SLOTS) {
        const result = resolvePhoto(slot.slotId, ALL_CANONICAL_FILES);
        expect(result.available).toBe(true);
        expect(result.src).toBe(`images/${slot.file}`);
        expect(result.src!.startsWith("/")).toBe(false);
        expect(result.src!.includes("..")).toBe(false);
      }
    }
  );

  it(
    "resolveGallery: nenhum src no resultado começa com '/' ou contém '..'",
    () => {
      fc.assert(
        fc.property(
          arbSlotArray,
          arbSubarrayOfFiles,
          (slots, declaredFiles) => {
            const gallery = resolveGallery(slots, declaredFiles);
            for (const resolved of gallery) {
              if (resolved.src !== undefined) {
                expect(resolved.src.startsWith("/")).toBe(false);
                expect(resolved.src.includes("..")).toBe(false);
                expect(resolved.src.startsWith("images/")).toBe(true);
              }
            }
          }
        ),
        { numRuns: 100 }
      );
    }
  );
});
