/**
 * Property 8: Filtragem das fotos reais do workspace
 * **Validates: Requirements 5.6**
 *
 * Property 9: Coerência da distribuição de slots com os arquivos copiados
 * **Validates: Requirements 5.7, 5.3**
 */
import fc from "fast-check";
import { describe, it, expect } from "vitest";
import { filterCopyableImages, isCopyableImage } from "./copyFilter";
import {
  PHOTO_SLOTS,
  AVAILABLE_IMAGE_FILES,
  photosConfig,
  resolvePhoto,
} from "./photos";

const arbBase = fc.stringMatching(/^[A-Za-z0-9_-]{1,20}$/);
const arbFileName = fc.oneof(
  arbBase.map((b) => `${b}.jpg`),
  arbBase.map((b) => `${b}.jpgZone.Identifier`),
  arbBase.map((b) => `${b}.jpg:Zone.Identifier`),
  arbBase.map((b) => `${b}.png`),
  arbBase.map((b) => `${b}.txt`),
  arbBase.map((b) => `${b}Zone.Identifier.jpg`),
  arbBase
);

describe("Property 8: filtragem das fotos reais do workspace", () => {
  it("mantém exatamente os .jpg sem Zone.Identifier, preservando a ordem", () => {
    fc.assert(
      fc.property(fc.array(arbFileName, { maxLength: 40 }), (names) => {
        const result = filterCopyableImages(names);
        const expected = names.filter(
          (n) => n.endsWith(".jpg") && !n.includes("Zone.Identifier")
        );
        expect(result).toEqual(expected);
        for (const n of result) {
          expect(n.endsWith(".jpg")).toBe(true);
          expect(n.includes("Zone.Identifier")).toBe(false);
        }
      }),
      { numRuns: 100 }
    );
  });

  it("rejeita sempre nomes com Zone.Identifier e não-.jpg", () => {
    expect(isCopyableImage("a.jpg")).toBe(true);
    expect(isCopyableImage("a.jpgZone.Identifier")).toBe(false);
    expect(isCopyableImage("a.png")).toBe(false);
  });
});

describe("Property 9: coerência da distribuição de slots", () => {
  const slotIds = PHOTO_SLOTS.map((s) => s.slotId);
  const slotFiles = PHOTO_SLOTS.map((s) => s.file);

  it("photosConfig referencia apenas slots existentes e todos resolvem com os arquivos declarados", () => {
    fc.assert(
      fc.property(
        fc.constantFrom(
          photosConfig.heroSlot,
          photosConfig.sunStorySlot,
          photosConfig.necklaceSlot,
          ...photosConfig.timelineSlots
        ),
        (id) => {
          expect(slotIds).toContain(id);
          const r = resolvePhoto(id, AVAILABLE_IMAGE_FILES);
          expect(r.available).toBe(AVAILABLE_IMAGE_FILES.includes(r.slot.file));
          if (r.available) expect(r.src).toBe(`images/${r.slot.file}`);
        }
      ),
      { numRuns: 100 }
    );
  });

  it("slots são únicos, arquivos declarados são canônicos e sem duplicatas", () => {
    expect(new Set(slotIds).size).toBe(slotIds.length);
    expect(new Set(slotFiles).size).toBe(slotFiles.length);
    expect(new Set(AVAILABLE_IMAGE_FILES).size).toBe(AVAILABLE_IMAGE_FILES.length);
    for (const f of AVAILABLE_IMAGE_FILES) expect(slotFiles).toContain(f);
    for (const f of slotFiles) expect(isCopyableImage(f)).toBe(true);
  });

  it("todos os slots steicy/casal da galeria estão disponíveis", () => {
    const expected = slotIds.filter(
      (id) => id.startsWith("steicy-") || id.startsWith("casal-")
    );
    expect([...photosConfig.timelineSlots].sort()).toEqual([...expected].sort());
    for (const id of expected) {
      expect(resolvePhoto(id, AVAILABLE_IMAGE_FILES).available).toBe(true);
    }
  });

  it("integração: arquivos declarados existem em public/images e vice-versa para slots", async () => {
    const nodeFs = "node:" + "fs";
    const fs = (await import(/* @vite-ignore */ nodeFs)) as {
      readdirSync(p: string): string[];
    };
    const onDisk = fs.readdirSync("public/images");
    for (const f of AVAILABLE_IMAGE_FILES) expect(onDisk).toContain(f);
    for (const f of onDisk) {
      expect(isCopyableImage(f)).toBe(true);
      expect(slotFiles).toContain(f);
    }
  });
});
