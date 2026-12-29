/**
 * Testes de renderização do capítulo 6 (LoveLetter).
 *
 * Property 5: Integridade integral da carta
 * **Validates: Requirements 4.1, 4.2, 4.3**
 * Também: Requirements 2.6, 3.8
 */
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, cleanup, screen, fireEvent, act } from "@testing-library/react";
import LoveLetter, { LOVELETTER_STEP_MS } from "./LoveLetter";
import { content, LETTER_CANONICAL_TEXT } from "../config/content";

const { letterParagraphs, finaleLine, restartLabel } = content.loveLetter;

function stubReducedMotion() {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("prefers-reduced-motion"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

const paragraphTexts = (c: HTMLElement) =>
  Array.from(c.querySelectorAll(".loveletter__paragraph")).map((p) => p.textContent);

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("LoveLetter — cenário", () => {
  it("renderiza céu estrelado e Lua", () => {
    const { container } = render(
      <LoveLetter content={content} onNavigate={() => {}} />
    );
    expect(container.querySelector(".star-field")).not.toBeNull();
    expect(container.querySelector(".moon-orb")).not.toBeNull();
  });
});

describe("LoveLetter — revelação gradual", () => {
  it("revela um parágrafo por vez, em ordem, e só então mostra finale e CTA", () => {
    vi.useFakeTimers();
    const { container } = render(
      <LoveLetter content={content} onNavigate={() => {}} />
    );

    expect(paragraphTexts(container)).toEqual([letterParagraphs[0]]);
    expect(screen.queryByText(finaleLine)).toBeNull();
    expect(screen.queryByRole("button", { name: restartLabel })).toBeNull();

    for (let i = 1; i < letterParagraphs.length; i++) {
      act(() => {
        vi.advanceTimersByTime(LOVELETTER_STEP_MS);
      });
      expect(paragraphTexts(container)).toEqual(letterParagraphs.slice(0, i + 1));
    }

    expect(screen.getByText(finaleLine)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: restartLabel })).toBeInTheDocument();
  });

  it("após a revelação completa, o texto no DOM é idêntico à constante canônica", () => {
    vi.useFakeTimers();
    const { container } = render(
      <LoveLetter content={content} onNavigate={() => {}} />
    );
    // O hook agenda cada passo após o re-render; avançar um passo por vez.
    for (let i = 1; i < letterParagraphs.length; i++) {
      act(() => {
        vi.advanceTimersByTime(LOVELETTER_STEP_MS);
      });
    }
    expect(paragraphTexts(container).join("\n\n")).toBe(LETTER_CANONICAL_TEXT);
  });
});

describe("LoveLetter — movimento reduzido", () => {
  it("mostra todos os parágrafos, a mensagem final e o CTA imediatamente", () => {
    stubReducedMotion();
    const { container } = render(
      <LoveLetter content={content} onNavigate={() => {}} />
    );
    expect(paragraphTexts(container)).toEqual(letterParagraphs);
    expect(paragraphTexts(container).join("\n\n")).toBe(LETTER_CANONICAL_TEXT);
    expect(screen.getByText("Feliz aniversário, Steicy! ❤️")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Rever nossa história ☀️🌙" })).toBeInTheDocument();
  });
});

describe("LoveLetter — CTA de reinício", () => {
  it("chama onNavigate('restart') ao clicar em 'Rever nossa história ☀️🌙'", () => {
    stubReducedMotion();
    const onNavigate = vi.fn();
    render(<LoveLetter content={content} onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole("button", { name: "Rever nossa história ☀️🌙" }));
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith("restart");
  });
});
