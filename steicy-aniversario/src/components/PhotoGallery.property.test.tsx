/**
 * Testes de propriedade da galeria/álbum (PhotoGallery + Timeline).
 *
 * **Property 10: Renderização de galeria com lazy loading e cartões por slot**
 * **Validates: Requirements 5.8, 5.10, 5.11, 5.12, 5.13**
 */
import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect } from "vitest";
import * as fc from "fast-check";
import PhotoGallery from "./PhotoGallery";
import Timeline from "./Timeline";
import { content } from "../config/content";
import { PHOTO_SLOTS, photosConfig } from "../config/photos";

afterEach(cleanup);

const ALL_SLOT_IDS = PHOTO_SLOTS.map((s) => s.slotId);
const FILE_OF = new Map(PHOTO_SLOTS.map((s) => [s.slotId, s.file]));

/** Subconjunto arbitrário de arquivos declarados (inclui vazio). */
const declaredArb = fc
  .subarray(PHOTO_SLOTS.map((s) => s.file))
  .map((files) => [...files]);

/** Lista arbitrária de slots do álbum (pode ser vazia e ter repetições). */
const slotsArb = fc.array(fc.constantFrom(...ALL_SLOT_IDS), { maxLength: 12 });

describe("Property 10: galeria — um cartão por slot", () => {
  it("renderiza exatamente um cartão por slot, na ordem, com lazy loading ou placeholder identificado", () => {
    fc.assert(
      fc.property(slotsArb, declaredArb, (slots, declared) => {
        const { container, unmount } = render(
          <PhotoGallery slots={slots} declaredFiles={declared} />
        );
        const cards = container.querySelectorAll(
          '[data-testid="photo-gallery-card"]'
        );
        expect(cards.length).toBe(slots.length);

        cards.forEach((card, i) => {
          const slotId = slots[i];
          const file = FILE_OF.get(slotId)!;
          expect(card.getAttribute("data-slot")).toBe(slotId);
          const img = card.querySelector("img");
          if (declared.includes(file)) {
            expect(img).not.toBeNull();
            expect(img!.getAttribute("loading")).toBe("lazy");
            expect(img!.getAttribute("src")).toBe(`images/${file}`);
            expect((card as HTMLElement).innerHTML).not.toContain("ainda não adicionada");
          } else {
            expect(img).toBeNull();
            const code = card.querySelector("code");
            expect(code?.textContent).toBe(file);
            expect(card.textContent).toContain("Fotografia ainda não adicionada");
          }
        });
        unmount();
      }),
      { numRuns: 100 }
    );
  });

  it("robustez: sem nenhuma foto declarada, todos os cartões são placeholders identificados", () => {
    const { container } = render(
      <PhotoGallery slots={photosConfig.timelineSlots} declaredFiles={[]} />
    );
    const cards = container.querySelectorAll(
      '[data-testid="photo-gallery-card"]'
    );
    expect(cards.length).toBe(photosConfig.timelineSlots.length);
    expect(container.querySelectorAll("img").length).toBe(0);
    expect(container.querySelectorAll("code").length).toBe(
      photosConfig.timelineSlots.length * 2
    );
  });
});

describe("Property 10: capítulo 3 — álbum integrado ao Timeline", () => {
  it("o Timeline com galeria exibe um cartão por slot do álbum para qualquer conjunto declarado", () => {
    fc.assert(
      fc.property(declaredArb, (declared) => {
        const { container, unmount } = render(
          <Timeline
            content={content}
            gallery={
              <PhotoGallery
                slots={photosConfig.timelineSlots}
                declaredFiles={declared}
              />
            }
          />
        );
        const cards = container.querySelectorAll(
          '[data-testid="timeline-gallery"] [data-testid="photo-gallery-card"]'
        );
        expect(cards.length).toBe(photosConfig.timelineSlots.length);
        const imgs = container.querySelectorAll("img").length;
        const expectedImgs = photosConfig.timelineSlots.filter((id) =>
          declared.includes(FILE_OF.get(id)!)
        ).length;
        expect(imgs).toBe(expectedImgs);
        unmount();
      }),
      { numRuns: 100 }
    );
  });
});
