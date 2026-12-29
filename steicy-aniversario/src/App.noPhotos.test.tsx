/**
 * Teste de integração: site completo sem nenhuma fotografia declarada.
 *
 * Requirements: 5.4, 8.2
 */
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import App from "./App";
import { content } from "./config/content";
import { AVAILABLE_IMAGE_FILES, photosConfig, resolvePhoto } from "./config/photos";

/** Executa `fn` com AVAILABLE_IMAGE_FILES vazia e restaura o conteúdo original depois. */
function withNoPhotos(fn: () => void) {
  const original = [...AVAILABLE_IMAGE_FILES];
  AVAILABLE_IMAGE_FILES.splice(0, AVAILABLE_IMAGE_FILES.length);
  try {
    fn();
  } finally {
    AVAILABLE_IMAGE_FILES.splice(0, AVAILABLE_IMAGE_FILES.length, ...original);
  }
}

/** Movimento reduzido: exibe todo o conteúdo sequencial imediatamente. */
beforeEach(() => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("prefers-reduced-motion"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const expectedPlaceholders = [
  0, // capítulo 1: sem fotos
  1, // capítulo 2: hero
  photosConfig.timelineSlots.length, // capítulo 3: álbum
  1, // capítulo 4: foto cênica
  1, // capítulo 5: colar
  0, // capítulo 6: carta
];

const chapterTexts: string[][] = [
  [],
  [content.birthday.title, content.birthday.subtitle, content.birthday.body],
  [content.timeline.milestoneLabel, content.timeline.closingLine],
  [content.sunStory.highlightLine],
  [content.sunAndMoon.necklacePlaceholderNote],
  [content.loveLetter.finaleLine, content.loveLetter.restartLabel],
];

describe("App sem nenhuma fotografia", () => {
  it("percorre os 6 capítulos sem erro, sem <img>, com placeholders identificados e navegação intacta", () => {
    withNoPhotos(() => {
      expect(AVAILABLE_IMAGE_FILES).toHaveLength(0);
      render(<App />);
      const next = () => screen.getByRole("button", { name: "Próximo capítulo" });

      for (let i = 0; i < 6; i++) {
        const main = screen.getByRole("main");
        expect(main).toHaveClass(`chapter--${i}`);
        expect(screen.getAllByRole("tab", { name: /Ir para o capítulo/i })).toHaveLength(6);

        // Nenhum <img> (nem quebrado) no site inteiro.
        expect(document.querySelectorAll("img")).toHaveLength(0);

        // Placeholders: quantidade esperada, cada um identificando um arquivo .jpg.
        const placeholders = screen.queryAllByLabelText("Fotografia indisponível");
        expect(placeholders).toHaveLength(expectedPlaceholders[i]);
        placeholders.forEach((p) => {
          const file = p.querySelector("code")?.textContent ?? "";
          expect(file).toMatch(/\.jpg$/);
        });

        // Textos da configuração permanecem intactos.
        for (const text of chapterTexts[i]) {
          expect(main.textContent).toContain(text);
        }

        if (i < 5) {
          expect(next()).not.toBeDisabled();
          fireEvent.click(next());
        } else {
          expect(next()).toBeDisabled();
        }
      }
    });
  });

  it("o placeholder do capítulo 5 identifica colar.jpg e o do capítulo 2 identifica o heroSlot", () => {
    withNoPhotos(() => {
      render(<App />);
      fireEvent.click(screen.getByRole("tab", { name: "Ir para o capítulo 2" }));
      expect(screen.getByText(resolvePhoto(photosConfig.heroSlot, []).slot.file)).toBeInTheDocument();
      fireEvent.click(screen.getByRole("tab", { name: "Ir para o capítulo 5" }));
      expect(screen.getByText(resolvePhoto(photosConfig.necklaceSlot, []).slot.file)).toBeInTheDocument();
    });
  });

  it("o botão de reinício do capítulo 6 volta ao capítulo 1", () => {
    withNoPhotos(() => {
      render(<App />);
      fireEvent.click(screen.getByRole("tab", { name: "Ir para o capítulo 6" }));
      fireEvent.click(screen.getByRole("button", { name: content.loveLetter.restartLabel }));
      expect(screen.getByRole("main")).toHaveClass("chapter--0");
    });
  });
});
