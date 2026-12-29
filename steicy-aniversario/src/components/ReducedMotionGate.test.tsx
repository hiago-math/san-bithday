/**
 * Testes de ReducedMotionGate.
 * Requirements: 7.1
 */
import { render, screen, act } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ReducedMotionGate, { useReducedMotion } from "./ReducedMotionGate";

function mockMatchMedia(matches: boolean) {
  const listeners = new Set<(e: MediaQueryListEvent) => void>();
  window.matchMedia = vi.fn().mockImplementation(() => ({
    matches,
    addEventListener: (_: string, cb: (e: MediaQueryListEvent) => void) => listeners.add(cb),
    removeEventListener: (_: string, cb: (e: MediaQueryListEvent) => void) => listeners.delete(cb),
  })) as unknown as typeof window.matchMedia;
  return (value: boolean) =>
    listeners.forEach((cb) => cb({ matches: value } as MediaQueryListEvent));
}

function Probe() {
  return <span data-testid="rm">{String(useReducedMotion())}</span>;
}

afterEach(() => document.documentElement.removeAttribute("data-reduced-motion"));

describe("ReducedMotionGate", () => {
  it("provê true e marca o <html> quando a preferência está ativa", () => {
    mockMatchMedia(true);
    render(<ReducedMotionGate><Probe /></ReducedMotionGate>);
    expect(screen.getByTestId("rm")).toHaveTextContent("true");
    expect(document.documentElement).toHaveAttribute("data-reduced-motion", "true");
  });

  it("provê false e não marca o <html> sem a preferência", () => {
    mockMatchMedia(false);
    render(<ReducedMotionGate><Probe /></ReducedMotionGate>);
    expect(screen.getByTestId("rm")).toHaveTextContent("false");
    expect(document.documentElement).not.toHaveAttribute("data-reduced-motion");
  });

  it("reage a mudanças da preferência", () => {
    const emit = mockMatchMedia(false);
    render(<ReducedMotionGate><Probe /></ReducedMotionGate>);
    act(() => emit(true));
    expect(screen.getByTestId("rm")).toHaveTextContent("true");
    expect(document.documentElement).toHaveAttribute("data-reduced-motion", "true");
  });
});
