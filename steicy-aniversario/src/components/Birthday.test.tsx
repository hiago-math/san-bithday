/**
 * Testes de renderização do capítulo 2 (Birthday).
 *
 * Requirements: 3.3, 5.10
 */
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import Birthday from "./Birthday";
import { content } from "../config/content";
import { AVAILABLE_IMAGE_FILES, photosConfig, resolvePhoto } from "../config/photos";

const { title, subtitle, body, ctaLabel } = content.birthday;
const heroFile = resolvePhoto(photosConfig.heroSlot, []).slot.file;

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

afterEach(() => {
  cleanup();
});

describe("Birthday (capítulo 2)", () => {
  it("renderiza título, subtítulo e a mensagem de parabéns da configuração", () => {
    render(<Birthday content={content} onNavigate={vi.fn()} />);
    expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    expect(screen.getByText(subtitle)).toBeInTheDocument();
    expect(screen.getByText(body)).toBeInTheDocument();
    expect(body).toBe("Feliz 26 anos, meu amor!");
  });

  it("sem arquivos declarados exibe placeholder identificando o arquivo do heroSlot", () => {
    withDeclaredFiles([], () => {
      const { container } = render(<Birthday content={content} onNavigate={vi.fn()} />);
      expect(container.querySelector("img")).toBeNull();
      expect(screen.getByLabelText("Fotografia indisponível")).toBeInTheDocument();
      expect(screen.getByText(heroFile)).toBeInTheDocument();
    });
  });

  it("com o arquivo do heroSlot declarado exibe a foto dentro da moldura", () => {
    withDeclaredFiles([heroFile], () => {
      const { container } = render(<Birthday content={content} onNavigate={vi.fn()} />);
      const img = container.querySelector(".photo-frame img");
      expect(img).not.toBeNull();
      expect(img).toHaveAttribute("src", `images/${heroFile}`);
      expect(screen.queryByLabelText("Fotografia indisponível")).toBeNull();
    });
  });

  it("CTA 'Continue nossa história' dispara onNavigate('next')", () => {
    const onNavigate = vi.fn();
    render(<Birthday content={content} onNavigate={onNavigate} />);
    const cta = screen.getByRole("button", { name: ctaLabel });
    expect(ctaLabel).toContain("Continue nossa história");
    fireEvent.click(cta);
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith("next");
  });
});
