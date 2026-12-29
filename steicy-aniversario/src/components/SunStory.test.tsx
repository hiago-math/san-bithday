/**
 * Testes de renderização do capítulo 4 (SunStory).
 *
 * Requirements: 3.6, 5.12, 6.2
 */
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import SunStory, { SUNSTORY_STEP_MS } from "./SunStory";
import { content } from "../config/content";
import { AVAILABLE_IMAGE_FILES, photosConfig, resolvePhoto } from "../config/photos";
import { ReducedMotionContext } from "./ReducedMotionGate";

const { lines: preLines, highlightLine, ctaLabel } = content.sunStory;
const allLines = [...preLines, highlightLine];
const sunFile = resolvePhoto(photosConfig.sunStorySlot, []).slot.file;

/** Executa `fn` com `files` declarados em AVAILABLE_IMAGE_FILES e restaura depois. */
function withDeclaredFiles(files: string[], fn: () => void) {
  const original = [...AVAILABLE_IMAGE_FILES];
  AVAILABLE_IMAGE_FILES.splice(0, AVAILABLE_IMAGE_FILES.length, ...files);
  try {
    fn();
  } finally {
    AVAILABLE_IMAGE_FILES.splice(0, AVAILABLE_IMAGE_FILES.length, ...original);
  }
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("SunStory (capítulo 4)", () => {
  it("renderiza o Sol, as estrelas e as camadas de fundo noite→amanhecer (req. 6.2)", () => {
    const { container } = render(<SunStory content={content} onNavigate={vi.fn()} />);
    expect(container.querySelector("svg.sun-orb")).not.toBeNull();
    expect(container.querySelector("svg.star-field")).not.toBeNull();
    expect(container.querySelector(".sunstory__sky--night")).not.toBeNull();
    expect(container.querySelector(".sunstory__sky--dawn")).not.toBeNull();
  });

  it("exibe as quatro mensagens em sequência, com destaque somente na última", () => {
    const { container } = render(<SunStory content={content} onNavigate={vi.fn()} />);
    expect(allLines).toHaveLength(4);

    expect(screen.getByText(allLines[0])).toBeInTheDocument();
    expect(screen.queryByText(allLines[1])).toBeNull();
    expect(screen.queryByRole("button", { name: ctaLabel })).toBeNull();

    for (let i = 1; i < allLines.length; i++) {
      advance(SUNSTORY_STEP_MS);
      expect(screen.getByText(allLines[i])).toBeInTheDocument();
      if (i < allLines.length - 1) expect(screen.queryByText(allLines[i + 1])).toBeNull();
    }

    const paragraphs = container.querySelectorAll(".sunstory__line");
    expect(paragraphs).toHaveLength(4);
    paragraphs.forEach((p, i) => {
      expect(p.textContent).toBe(allLines[i]);
      expect(p.classList.contains("sunstory__line--highlight")).toBe(i === 3);
    });
  });

  it("sem arquivos declarados exibe placeholder identificando o sunStorySlot", () => {
    withDeclaredFiles([], () => {
      const { container } = render(<SunStory content={content} onNavigate={vi.fn()} />);
      expect(container.querySelector("img")).toBeNull();
      expect(screen.getByLabelText("Fotografia indisponível")).toBeInTheDocument();
      expect(screen.getByText(sunFile)).toBeInTheDocument();
    });
  });

  it("com o arquivo do sunStorySlot declarado exibe a foto no cenário", () => {
    withDeclaredFiles([sunFile], () => {
      const { container } = render(<SunStory content={content} onNavigate={vi.fn()} />);
      const img = container.querySelector(".sunstory__photo img");
      expect(img).not.toBeNull();
      expect(img).toHaveAttribute("src", `images/${sunFile}`);
      expect(screen.queryByLabelText("Fotografia indisponível")).toBeNull();
    });
  });

  it("CTA aparece após a última mensagem e dispara onNavigate('next')", () => {
    const onNavigate = vi.fn();
    render(<SunStory content={content} onNavigate={onNavigate} />);
    expect(screen.queryByRole("button", { name: ctaLabel })).toBeNull();
    for (let i = 0; i < 3; i++) advance(SUNSTORY_STEP_MS);

    fireEvent.click(screen.getByRole("button", { name: ctaLabel }));
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith("next");
  });

  it("com movimento reduzido mostra as quatro mensagens e o CTA imediatamente", () => {
    const { container } = render(
      <ReducedMotionContext.Provider value={{ reducedMotion: true }}>
        <SunStory content={content} onNavigate={vi.fn()} />
      </ReducedMotionContext.Provider>
    );
    allLines.forEach((line) => expect(screen.getByText(line)).toBeInTheDocument());
    expect(screen.getByRole("button", { name: ctaLabel })).toBeInTheDocument();
    expect(
      container.querySelector(".sunstory__line--highlight")?.textContent
    ).toBe(highlightLine);
  });
});
