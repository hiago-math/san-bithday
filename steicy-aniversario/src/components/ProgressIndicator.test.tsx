/**
 * Testes de renderização do ProgressIndicator e integração de navegação.
 *
 * Requirements: 1.1, 1.2, 2.5, 2.6
 */
import { render, screen, fireEvent } from "@testing-library/react";
import ProgressIndicator from "./ProgressIndicator";
import type { ChapterIndex } from "../hooks/useChapterNavigation";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function renderIndicator(
  current: ChapterIndex = 0,
  overrides: Partial<{
    onNext: () => void;
    onPrev: () => void;
    onJump: (i: number) => void;
  }> = {}
) {
  const onNext = overrides.onNext ?? vi.fn();
  const onPrev = overrides.onPrev ?? vi.fn();
  const onJump = overrides.onJump ?? vi.fn();
  const utils = render(
    <ProgressIndicator
      total={6}
      current={current}
      onNext={onNext}
      onPrev={onPrev}
      onJump={onJump}
    />
  );
  return { ...utils, onNext, onPrev, onJump };
}

// ---------------------------------------------------------------------------
// Estrutura e acessibilidade
// ---------------------------------------------------------------------------

describe("ProgressIndicator — estrutura e acessibilidade", () => {
  it("renderiza 6 pontos (tabs) com aria-label correto", () => {
    renderIndicator(0);
    for (let i = 1; i <= 6; i++) {
      expect(
        screen.getByRole("tab", { name: `Ir para o capítulo ${i}` })
      ).toBeInTheDocument();
    }
  });

  it("botão anterior tem aria-label 'Capítulo anterior'", () => {
    renderIndicator(0);
    expect(
      screen.getByRole("button", { name: "Capítulo anterior" })
    ).toBeInTheDocument();
  });

  it("botão próximo tem aria-label 'Próximo capítulo'", () => {
    renderIndicator(0);
    expect(
      screen.getByRole("button", { name: "Próximo capítulo" })
    ).toBeInTheDocument();
  });

  it("ponto ativo tem aria-selected=true", () => {
    renderIndicator(2);
    const dot = screen.getByRole("tab", { name: "Ir para o capítulo 3" });
    expect(dot).toHaveAttribute("aria-selected", "true");
  });

  it("pontos inativos têm aria-selected=false", () => {
    renderIndicator(2);
    for (let i = 1; i <= 6; i++) {
      const dot = screen.getByRole("tab", { name: `Ir para o capítulo ${i}` });
      if (i === 3) continue; // índice 2 → capítulo 3 está ativo
      expect(dot).toHaveAttribute("aria-selected", "false");
    }
  });
});

// ---------------------------------------------------------------------------
// Desabilitação dos botões
// ---------------------------------------------------------------------------

describe("ProgressIndicator — desabilitação", () => {
  it("botão anterior desabilitado no primeiro capítulo (index 0)", () => {
    renderIndicator(0);
    expect(screen.getByRole("button", { name: "Capítulo anterior" })).toBeDisabled();
  });

  it("botão próximo habilitado no primeiro capítulo", () => {
    renderIndicator(0);
    expect(screen.getByRole("button", { name: "Próximo capítulo" })).not.toBeDisabled();
  });

  it("botão próximo desabilitado no último capítulo (index 5)", () => {
    renderIndicator(5);
    expect(screen.getByRole("button", { name: "Próximo capítulo" })).toBeDisabled();
  });

  it("botão anterior habilitado no último capítulo", () => {
    renderIndicator(5);
    expect(screen.getByRole("button", { name: "Capítulo anterior" })).not.toBeDisabled();
  });

  it("ambos habilitados em capítulo intermediário (index 3)", () => {
    renderIndicator(3);
    expect(screen.getByRole("button", { name: "Capítulo anterior" })).not.toBeDisabled();
    expect(screen.getByRole("button", { name: "Próximo capítulo" })).not.toBeDisabled();
  });
});

// ---------------------------------------------------------------------------
// Interações
// ---------------------------------------------------------------------------

describe("ProgressIndicator — interações", () => {
  it("clicar em próximo chama onNext", () => {
    const { onNext } = renderIndicator(0);
    fireEvent.click(screen.getByRole("button", { name: "Próximo capítulo" }));
    expect(onNext).toHaveBeenCalledOnce();
  });

  it("clicar em anterior chama onPrev", () => {
    const { onPrev } = renderIndicator(3);
    fireEvent.click(screen.getByRole("button", { name: "Capítulo anterior" }));
    expect(onPrev).toHaveBeenCalledOnce();
  });

  it("clicar em um ponto chama onJump com o índice correto", () => {
    const { onJump } = renderIndicator(0);
    fireEvent.click(screen.getByRole("tab", { name: "Ir para o capítulo 4" }));
    expect(onJump).toHaveBeenCalledWith(3); // índice 3 = capítulo 4
  });

  it("clicar no ponto do primeiro capítulo chama onJump(0)", () => {
    const { onJump } = renderIndicator(3);
    fireEvent.click(screen.getByRole("tab", { name: "Ir para o capítulo 1" }));
    expect(onJump).toHaveBeenCalledWith(0);
  });

  it("clicar no ponto do último capítulo chama onJump(5)", () => {
    const { onJump } = renderIndicator(0);
    fireEvent.click(screen.getByRole("tab", { name: "Ir para o capítulo 6" }));
    expect(onJump).toHaveBeenCalledWith(5);
  });

  it("clicar anterior não chama onPrev quando desabilitado (primeiro capítulo)", () => {
    const { onPrev } = renderIndicator(0);
    const prevBtn = screen.getByRole("button", { name: "Capítulo anterior" });
    fireEvent.click(prevBtn); // botão desabilitado — click não deve propagar
    // O botão está disabled, o handler não deve ser invocado
    expect(onPrev).not.toHaveBeenCalled();
  });
});
