/**
 * Testes de propriedade: sequência temporizada, movimento reduzido e partículas.
 * Property 3, 11 e 12 do design.md.
 */
import { act, cleanup, render, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fc from "fast-check";
import { useTimedSequence } from "./useTimedSequence";
import ReducedMotionGate from "../components/ReducedMotionGate";
import HeartParticles, { MAX_PARTICLES } from "../components/scenery/HeartParticles";
import GoldDustTransition, { GOLD_DUST_COUNT } from "../components/scenery/GoldDustTransition";

const RUNS = { numRuns: 100 };

function mockMatchMedia(reduced: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: reduced,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

const linesArb = fc.array(fc.string({ minLength: 1, maxLength: 30 }), { minLength: 1, maxLength: 8 });
const stepArb = fc.integer({ min: 100, max: 3000 });

beforeEach(() => {
  vi.useFakeTimers();
  mockMatchMedia(false);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  document.documentElement.removeAttribute("data-reduced-motion");
});

describe("Property 3: sequência temporizada só avança após interação", () => {
  /** **Validates: Requirements 1.4** */
  it("sem habilitação, o índice permanece 0 qualquer que seja o tempo decorrido", () => {
    fc.assert(
      fc.property(linesArb, stepArb, fc.integer({ min: 0, max: 60000 }), (lines, stepMs, elapsed) => {
        const { result, unmount } = renderHook(() =>
          useTimedSequence({ lines, stepMs, enabled: false })
        );
        act(() => {
          vi.advanceTimersByTime(elapsed);
        });
        const idx = result.current.visibleIndex;
        unmount();
        return idx === 0;
      }),
      RUNS
    );
  });

  /** **Validates: Requirements 1.4** */
  it("habilitada, o índice fica em [0, n-1] e satura na última linha", () => {
    fc.assert(
      fc.property(linesArb, stepArb, fc.integer({ min: 0, max: 20 }), (lines, stepMs, ticks) => {
        const { result, unmount } = renderHook(() =>
          useTimedSequence({ lines, stepMs, enabled: true })
        );
        for (let i = 0; i < ticks; i++) {
          act(() => {
            vi.advanceTimersByTime(stepMs);
          });
        }
        const idx = result.current.visibleIndex;
        unmount();
        return idx >= 0 && idx <= lines.length - 1 && idx === Math.min(ticks, lines.length - 1);
      }),
      RUNS
    );
  });
});

describe("Property 12: Reduced_Motion preserva conteúdo e desativa animações", () => {
  /** **Validates: Requirements 7.1** */
  it("com movimento reduzido, todas as linhas ficam visíveis e o atributo é aplicado", () => {
    mockMatchMedia(true);
    fc.assert(
      fc.property(linesArb, stepArb, fc.boolean(), (lines, stepMs, enabled) => {
        function Seq() {
          const { visibleIndex } = useTimedSequence({ lines, stepMs, enabled });
          return (
            <ul>
              {lines.slice(0, visibleIndex + 1).map((l, i) => (
                <li key={i} data-testid="line">{l}</li>
              ))}
            </ul>
          );
        }
        const { container, unmount } = render(
          <ReducedMotionGate>
            <Seq />
            <HeartParticles />
          </ReducedMotionGate>
        );
        const visible = container.querySelectorAll("[data-testid='line']").length;
        const attr = document.documentElement.getAttribute("data-reduced-motion");
        const particles = container.querySelectorAll(".heart-particle").length;
        unmount();
        return visible === lines.length && attr === "true" && particles === 0;
      }),
      RUNS
    );
  });
});

describe("Property 11: quantidade limitada de partículas", () => {
  /** **Validates: Requirements 6.5** */
  it("HeartParticles e GoldDustTransition nunca excedem seus limites fixos e pequenos", () => {
    expect(MAX_PARTICLES).toBeLessThanOrEqual(12);
    expect(GOLD_DUST_COUNT).toBeLessThanOrEqual(20);
    fc.assert(
      fc.property(fc.boolean(), fc.option(fc.string({ maxLength: 10 }), { nil: undefined }), (active, cls) => {
        const { container, unmount } = render(
          <>
            <HeartParticles active={active} className={cls} />
            <GoldDustTransition active={active} />
          </>
        );
        const hearts = container.querySelectorAll(".heart-particle").length;
        const dust = container.querySelectorAll(".gold-dust-particle").length;
        unmount();
        return hearts <= MAX_PARTICLES && dust <= GOLD_DUST_COUNT && (!active || hearts === MAX_PARTICLES);
      }),
      RUNS
    );
  });
});
