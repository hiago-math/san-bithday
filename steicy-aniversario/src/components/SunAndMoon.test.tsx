/**
 * Testes do slot da foto do colar no capítulo 5 (SunAndMoon).
 *
 * Requirements: 5.13, 6.3
 */
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, cleanup, screen, fireEvent, act } from "@testing-library/react";
import SunAndMoon, { SUNANDMOON_STEP_MS } from "./SunAndMoon";
import { content } from "../config/content";
import { AVAILABLE_IMAGE_FILES } from "../config/photos";

afterEach(() => cleanup());

function withDeclaredFiles(files: string[], fn: () => void) {
  const original = [...AVAILABLE_IMAGE_FILES];
  AVAILABLE_IMAGE_FILES.splice(0, AVAILABLE_IMAGE_FILES.length, ...files);
  try {
    fn();
  } finally {
    AVAILABLE_IMAGE_FILES.splice(0, AVAILABLE_IMAGE_FILES.length, ...original);
  }
}

describe("SunAndMoon — slot do colar", () => {
  it("mostra a foto do colar quando colar.jpg está declarado", () => {
    const { container } = render(
      <SunAndMoon content={content} onNavigate={() => {}} />
    );
    const slot = container.querySelector(".sunandmoon__necklace-slot")!;
    const img = slot.querySelector("img");
    expect(img).not.toBeNull();
    expect(img!.getAttribute("src")).toBe("images/colar.jpg");
    expect(slot.textContent).not.toContain(
      content.sunAndMoon.necklacePlaceholderNote
    );
  });

  it("mostra placeholder identificado quando colar.jpg não está declarado", () => {
    withDeclaredFiles([], () => {
      const { container } = render(
        <SunAndMoon content={content} onNavigate={() => {}} />
      );
      const slot = container.querySelector(".sunandmoon__necklace-slot")!;
      expect(slot.querySelector("img")).toBeNull();
      expect(slot.textContent).toContain("colar.jpg");
      expect(slot.textContent).toContain(
        content.sunAndMoon.necklacePlaceholderNote
      );
    });
  });
});

describe("SunAndMoon — renderização do capítulo", () => {
  const { sunLines, moonLines, ctaLabel } = content.sunAndMoon;
  const allLines = [...sunLines, ...moonLines];

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("renderiza Sol e Lua e os pingentes SVG", () => {
    const { container } = render(
      <SunAndMoon content={content} onNavigate={() => {}} />
    );
    expect(container.querySelector(".sunandmoon__astro--sun")).not.toBeNull();
    expect(container.querySelector(".sunandmoon__astro--moon")).not.toBeNull();
    expect(screen.getByRole("img", { name: "Pingente do Sol" }).tagName.toLowerCase()).toBe("svg");
    expect(screen.getByRole("img", { name: "Pingente da Lua" }).tagName.toLowerCase()).toBe("svg");
  });

  it("revela os textos do Sol e depois da Lua em sequência e só então mostra o CTA", () => {
    vi.useFakeTimers();
    const onNavigate = vi.fn();
    const { container } = render(
      <SunAndMoon content={content} onNavigate={onNavigate} />
    );
    const texts = () =>
      Array.from(container.querySelectorAll(".sunandmoon__line")).map(
        (p) => p.textContent
      );

    expect(texts()).toEqual([allLines[0]]);
    expect(screen.queryByRole("button", { name: ctaLabel })).toBeNull();

    for (let i = 1; i < allLines.length; i++) {
      act(() => {
        vi.advanceTimersByTime(SUNANDMOON_STEP_MS);
      });
      expect(texts()).toEqual(allLines.slice(0, i + 1));
    }

    const rendered = Array.from(container.querySelectorAll(".sunandmoon__line"));
    rendered.forEach((el, i) =>
      expect(el.classList.contains(i < sunLines.length ? "sunandmoon__line--sun" : "sunandmoon__line--moon")).toBe(true)
    );

    fireEvent.click(screen.getByRole("button", { name: ctaLabel }));
    expect(onNavigate).toHaveBeenCalledWith("next");
  });

  it("com movimento reduzido mostra todos os textos e o CTA imediatamente", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const { container } = render(
      <SunAndMoon content={content} onNavigate={() => {}} />
    );
    const texts = Array.from(container.querySelectorAll(".sunandmoon__line")).map(
      (p) => p.textContent
    );
    expect(texts).toEqual(allLines);
    expect(screen.getByRole("button", { name: ctaLabel })).toBeInTheDocument();
  });
});
