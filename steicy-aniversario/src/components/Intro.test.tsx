/**
 * Testes de renderização do capítulo 1 (Intro).
 *
 * Requirements: 1.4, 3.2, 6.1, 6.2, 6.3, 6.4, 7.1
 */
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import Intro, { INTRO_STEP_MS, INTRO_START_LABEL } from "./Intro";
import { content } from "../config/content";
import { ReducedMotionContext } from "./ReducedMotionGate";
import { GOLD_DUST_DURATION_MS } from "./scenery/GoldDustTransition";

const { opening, nameReveal, universeLine, ctaLabel } = content.intro;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe("Intro (capítulo 1)", () => {
  it("renderiza StarField, Sol e Lua (req. 6.1–6.3)", () => {
    const { container } = render(<Intro content={content} onNavigate={vi.fn()} />);
    expect(container.querySelector("svg.star-field")).not.toBeNull();
    expect(container.querySelector("svg.sun-orb")).not.toBeNull();
    expect(container.querySelector("svg.moon-orb")).not.toBeNull();
  });

  it("não exibe textos nem CTA antes de 'Iniciar', mesmo após o tempo passar", () => {
    render(<Intro content={content} onNavigate={vi.fn()} />);
    advance(INTRO_STEP_MS * 10);
    expect(screen.queryByText(opening)).toBeNull();
    expect(screen.queryByText(nameReveal)).toBeNull();
    expect(screen.queryByText(universeLine)).toBeNull();
    expect(screen.queryByText(ctaLabel)).toBeNull();
    expect(screen.getByRole("button", { name: INTRO_START_LABEL })).toBeInTheDocument();
  });

  it("após 'Iniciar' exibe os textos em sequência e então o CTA", () => {
    render(<Intro content={content} onNavigate={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: INTRO_START_LABEL }));

    expect(screen.queryByRole("button", { name: INTRO_START_LABEL })).toBeNull();
    expect(screen.getByText(opening)).toBeInTheDocument();
    expect(screen.queryByText(nameReveal)).toBeNull();
    expect(screen.queryByText(ctaLabel)).toBeNull();

    advance(INTRO_STEP_MS);
    expect(screen.getByText(nameReveal)).toBeInTheDocument();
    expect(screen.queryByText(universeLine)).toBeNull();

    advance(INTRO_STEP_MS);
    expect(screen.getByText(universeLine)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Abrir meu presente ✨" })).toBeInTheDocument();
  });

  it("CTA dispara onNavigate('next') uma vez após a transição de partículas", () => {
    const onNavigate = vi.fn();
    const { container } = render(<Intro content={content} onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole("button", { name: INTRO_START_LABEL }));
    advance(INTRO_STEP_MS);
    advance(INTRO_STEP_MS);

    fireEvent.click(screen.getByRole("button", { name: ctaLabel }));
    expect(container.querySelector(".gold-dust-particle")).not.toBeNull();
    expect(onNavigate).not.toHaveBeenCalled();

    advance(GOLD_DUST_DURATION_MS);
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith("next");
  });

  it("com movimento reduzido mostra todos os textos e o CTA logo após 'Iniciar', sem partículas", () => {
    const onNavigate = vi.fn();
    const { container } = render(
      <ReducedMotionContext.Provider value={{ reducedMotion: true }}>
        <Intro content={content} onNavigate={onNavigate} />
      </ReducedMotionContext.Provider>
    );

    // Textos continuam condicionados à interação
    expect(screen.queryByText(opening)).toBeNull();
    expect(screen.queryByText(ctaLabel)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: INTRO_START_LABEL }));
    expect(screen.getByText(opening)).toBeInTheDocument();
    expect(screen.getByText(nameReveal)).toBeInTheDocument();
    expect(screen.getByText(universeLine)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: ctaLabel }));
    expect(container.querySelector(".gold-dust-particle")).toBeNull();
    advance(0);
    expect(onNavigate).toHaveBeenCalledWith("next");
  });
});
