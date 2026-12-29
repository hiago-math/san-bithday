/**
 * Testes unitários de cenografia e animações.
 *
 * Property 13: Durações de entrada de animação dentro do limite
 * **Validates: Requirements 7.2**
 *
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 7.2
 */
import { describe, it, expect, vi, afterEach, beforeAll } from "vitest";
import { render, cleanup, act } from "@testing-library/react";
import StarField from "./StarField";
import SunOrb from "./SunOrb";
import MoonOrb from "./MoonOrb";
import HeartParticles, { MAX_PARTICLES } from "./HeartParticles";
import GoldDustTransition, { GOLD_DUST_COUNT, GOLD_DUST_DURATION_MS } from "./GoldDustTransition";
import { ReducedMotionContext } from "../ReducedMotionGate";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

// css:false no Vitest zera imports de CSS (inclusive `?raw`); lê direto do disco (cwd = raiz do projeto).
// O projeto não depende de @types/node, então o módulo é carregado sem tipos.
let sceneryCss = "";
let globalCss = "";
beforeAll(async () => {
  const nodeFs = "node:" + "fs";
  const fs = (await import(/* @vite-ignore */ nodeFs)) as { readFileSync(p: string, enc: string): string };
  sceneryCss = fs.readFileSync("src/components/scenery/scenery.css", "utf8");
  globalCss = fs.readFileSync("src/styles/global.css", "utf8");
});

const MAX_ENTER_MS = 900;

/** Extrai o corpo de um bloco `@keyframes nome { ... }` (chaves balanceadas). */
function keyframesBody(css: string, name: string): string {
  const start = css.indexOf(`@keyframes ${name}`);
  if (start < 0) throw new Error(`keyframes ${name} não encontrado`);
  let i = css.indexOf("{", start);
  const bodyStart = i + 1;
  let depth = 0;
  for (; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}" && --depth === 0) return css.slice(bodyStart, i);
  }
  throw new Error(`keyframes ${name} não fechado`);
}

/** Propriedades CSS declaradas dentro de um bloco de keyframes. */
function animatedProps(body: string): Set<string> {
  const props = new Set<string>();
  for (const m of body.matchAll(/([a-z-]+)\s*:/g)) props.add(m[1]);
  return props;
}

function toMs(value: string): number {
  const m = value.trim().match(/^([\d.]+)(ms|s)$/);
  if (!m) throw new Error(`duração inválida: ${value}`);
  return m[2] === "s" ? parseFloat(m[1]) * 1000 : parseFloat(m[1]);
}

function withReducedMotion(ui: React.ReactElement) {
  return (
    <ReducedMotionContext.Provider value={{ reducedMotion: true }}>{ui}</ReducedMotionContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Property 13 — Durações de entrada ≤ 900 ms e keyframes só com transform/opacity
// Validates: Requirements 7.2
// ---------------------------------------------------------------------------

describe("Property 13: durações e keyframes de animação", () => {
  it("--duration-enter e --duration-fast em global.css são ≤ 900 ms", () => {
    for (const token of ["--duration-enter", "--duration-fast"]) {
      const m = globalCss.match(new RegExp(`${token}\\s*:\\s*([^;]+);`));
      expect(m, `${token} ausente`).not.toBeNull();
      expect(toMs(m![1])).toBeLessThanOrEqual(MAX_ENTER_MS);
    }
  });

  it("animação de entrada de capítulo usa a duração ≤ 900 ms", () => {
    const m = sceneryCss.match(/\.enter-forward[^{]*\{[^}]*animation:\s*fade-up\s+var\(--duration-enter,\s*([^)]+)\)/);
    expect(m).not.toBeNull();
    expect(toMs(m![1])).toBeLessThanOrEqual(MAX_ENTER_MS);
  });

  it("GOLD_DUST_DURATION_MS é ≤ 900 ms e o CSS padrão também", () => {
    expect(GOLD_DUST_DURATION_MS).toBeLessThanOrEqual(MAX_ENTER_MS);
    const m = sceneryCss.match(/animation:\s*gold-dust\s+var\(--dust-duration,\s*([^)]+)\)/);
    expect(m).not.toBeNull();
    expect(toMs(m![1])).toBeLessThanOrEqual(MAX_ENTER_MS);
  });

  it.each([
    "twinkle",
    "breathe",
    "float",
    "orbit",
    "pulse-slow",
    "fade-up",
    "float-up",
    "gold-dust",
  ])("keyframes %s animam apenas transform e opacity", (name) => {
    const props = animatedProps(keyframesBody(sceneryCss, name));
    for (const p of props) expect(["transform", "opacity"]).toContain(p);
    expect(props.has("transform")).toBe(true);
  });

  it("global.css desativa animações e transições sob movimento reduzido", () => {
    expect(globalCss).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
    expect(globalCss).toMatch(/html\[data-reduced-motion="true"\]/);
    expect(globalCss).toMatch(/animation:\s*none/);
    expect(globalCss).toMatch(/transition-duration:\s*0\.01ms/);
  });
});

// ---------------------------------------------------------------------------
// Presença e parametrização dos elementos de cenografia (req. 6.1–6.3)
// ---------------------------------------------------------------------------

describe("StarField, SunOrb e MoonOrb", () => {
  it("StarField renderiza SVG decorativo com estrelas animadas", () => {
    const { container } = render(<StarField />);
    const svg = container.querySelector("svg.star-field");
    expect(svg).not.toBeNull();
    expect(svg!.getAttribute("aria-hidden")).toBe("true");
    expect(svg!.querySelectorAll("circle.star").length).toBeGreaterThan(0);
  });

  it("StarField propaga a intensidade para a opacidade das estrelas", () => {
    const { container } = render(<StarField intensity={0.5} />);
    const star = container.querySelector("circle.star") as SVGElement;
    expect(star.style.getPropertyValue("--star-opacity-high")).toBe("0.5");
  });

  it("SunOrb respeita size e className e é decorativo", () => {
    const { container } = render(<SunOrb size={120} className="extra" />);
    const svg = container.querySelector("svg.sun-orb")!;
    expect(svg.getAttribute("width")).toBe("120");
    expect(svg.getAttribute("height")).toBe("120");
    expect(svg.classList.contains("extra")).toBe(true);
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.querySelector(".sun-orb__glow")).not.toBeNull();
  });

  it("SunOrb modula o halo pela intensidade", () => {
    const { container } = render(<SunOrb intensity={0.5} />);
    const stop = container.querySelector("#sun-glow stop")!;
    expect(parseFloat(stop.getAttribute("stop-opacity")!)).toBeCloseTo(0.275);
  });

  it("MoonOrb respeita size e className e é decorativo", () => {
    const { container } = render(<MoonOrb size={90} className="extra" />);
    const svg = container.querySelector("svg.moon-orb")!;
    expect(svg.getAttribute("width")).toBe("90");
    expect(svg.classList.contains("extra")).toBe(true);
    expect(svg.getAttribute("aria-hidden")).toBe("true");
  });

  it("MoonOrb deriva a opacidade da intensidade", () => {
    const { container } = render(<MoonOrb intensity={0.8} />);
    const svg = container.querySelector("svg.moon-orb") as SVGElement;
    expect(svg.style.getPropertyValue("--moon-opacity-high")).toBe("0.8");
  });
});

// ---------------------------------------------------------------------------
// HeartParticles (req. 6.5)
// ---------------------------------------------------------------------------

describe("HeartParticles", () => {
  it("renderiza exatamente MAX_PARTICLES (≤ 12) partículas decorativas", () => {
    const { container } = render(<HeartParticles />);
    expect(container.querySelectorAll(".heart-particle")).toHaveLength(MAX_PARTICLES);
    expect(MAX_PARTICLES).toBeLessThanOrEqual(12);
    expect(container.firstElementChild!.getAttribute("aria-hidden")).toBe("true");
  });

  it("não renderiza nada quando active=false", () => {
    const { container } = render(<HeartParticles active={false} />);
    expect(container.firstChild).toBeNull();
  });

  it("não renderiza partículas sob movimento reduzido", () => {
    const { container } = render(withReducedMotion(<HeartParticles />));
    expect(container.querySelector(".heart-particle")).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// GoldDustTransition (req. 6.4, 6.5)
// ---------------------------------------------------------------------------

describe("GoldDustTransition", () => {
  it("renderiza GOLD_DUST_COUNT (≤ 20) partículas quando ativo", () => {
    const { container } = render(<GoldDustTransition active />);
    expect(container.querySelectorAll(".gold-dust-particle")).toHaveLength(GOLD_DUST_COUNT);
    expect(GOLD_DUST_COUNT).toBeLessThanOrEqual(20);
  });

  it("não renderiza partículas quando inativo", () => {
    const { container } = render(<GoldDustTransition active={false} />);
    expect(container.firstChild).toBeNull();
  });

  it("chama onComplete somente após GOLD_DUST_DURATION_MS", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    render(<GoldDustTransition active onComplete={onComplete} />);
    act(() => {
      vi.advanceTimersByTime(GOLD_DUST_DURATION_MS - 1);
    });
    expect(onComplete).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("sob movimento reduzido não renderiza partículas e conclui imediatamente", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    const { container } = render(withReducedMotion(<GoldDustTransition active onComplete={onComplete} />));
    expect(container.querySelector(".gold-dust-particle")).toBeNull();
    act(() => {
      vi.advanceTimersByTime(0);
    });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("não chama onComplete quando inativo", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn();
    render(<GoldDustTransition active={false} onComplete={onComplete} />);
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(onComplete).not.toHaveBeenCalled();
  });
});
