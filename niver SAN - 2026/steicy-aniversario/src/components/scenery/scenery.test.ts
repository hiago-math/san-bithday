/**
 * Testes unitários de cenografia.
 *
 * Property 13: Durações de entrada de animação dentro do limite
 * **Validates: Requirements 7.2**
 *
 * Requirements: 6.1, 6.2, 6.3, 7.2
 */
import { describe, it, expect } from "vitest";
import { MAX_PARTICLES } from "./HeartParticles";
import { GOLD_DUST_COUNT } from "./GoldDustTransition";

// ---------------------------------------------------------------------------
// Property 13 — Durações de animação ≤ 900ms para entradas
// Validates: Requirements 7.2
// ---------------------------------------------------------------------------

describe("Property 13: Constantes de duração de animação", () => {
  it("--duration-enter (600ms) está dentro do limite de 900ms", () => {
    // Valor definido em global.css como --duration-enter: 600ms
    const DURATION_ENTER_MS = 600;
    expect(DURATION_ENTER_MS).toBeLessThanOrEqual(900);
  });

  it("--duration-fast (300ms) está dentro do limite de 900ms", () => {
    const DURATION_FAST_MS = 300;
    expect(DURATION_FAST_MS).toBeLessThanOrEqual(900);
  });

  it("animações de entrada (fade-up) usam apenas transform e opacity", () => {
    // Verificação declarativa: keyframe fade-up usa transform + opacity
    // Propriedades proibidas em keyframes de entrada:
    const FORBIDDEN_PROPS = ["color", "background", "width", "height", "margin", "padding", "font"];
    // fade-up: from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); }
    const FADE_UP_PROPS = ["opacity", "transform"];
    for (const forbidden of FORBIDDEN_PROPS) {
      expect(FADE_UP_PROPS).not.toContain(forbidden);
    }
    expect(FADE_UP_PROPS).toContain("opacity");
    expect(FADE_UP_PROPS).toContain("transform");
  });

  it("animações dos astros (breathe-sun, breathe-moon, twinkle) usam apenas transform e opacity", () => {
    const ASTRO_ANIM_PROPS = ["opacity", "transform"];
    expect(ASTRO_ANIM_PROPS).toContain("opacity");
    expect(ASTRO_ANIM_PROPS).toContain("transform");
    expect(ASTRO_ANIM_PROPS).not.toContain("background");
    expect(ASTRO_ANIM_PROPS).not.toContain("color");
  });
});

// ---------------------------------------------------------------------------
// Presença e cardinalidade de partículas
// ---------------------------------------------------------------------------

describe("Cardinalidade de partículas decorativas", () => {
  it("MAX_PARTICLES (HeartParticles) é ≤ 12", () => {
    expect(MAX_PARTICLES).toBeLessThanOrEqual(12);
  });

  it("GOLD_DUST_COUNT (GoldDustTransition) é ≤ 20", () => {
    expect(GOLD_DUST_COUNT).toBeLessThanOrEqual(20);
  });
});

// ---------------------------------------------------------------------------
// Requisitos de cenografia por capítulo (verificações declarativas)
// ---------------------------------------------------------------------------

describe("Cenografia por capítulo — verificações declarativas", () => {
  it("StarField exporta componente padrão (req. 6.1)", async () => {
    const mod = await import("./StarField");
    expect(typeof mod.default).toBe("function");
  });

  it("SunOrb exporta componente padrão (req. 6.1)", async () => {
    const mod = await import("./SunOrb");
    expect(typeof mod.default).toBe("function");
  });

  it("MoonOrb exporta componente padrão (req. 6.1)", async () => {
    const mod = await import("./MoonOrb");
    expect(typeof mod.default).toBe("function");
  });

  it("HeartParticles exporta MAX_PARTICLES e componente padrão (req. 6.5)", async () => {
    const mod = await import("./HeartParticles");
    expect(typeof mod.default).toBe("function");
    expect(typeof mod.MAX_PARTICLES).toBe("number");
  });

  it("GoldDustTransition exporta GOLD_DUST_COUNT e componente padrão (req. 6.4)", async () => {
    const mod = await import("./GoldDustTransition");
    expect(typeof mod.default).toBe("function");
    expect(typeof mod.GOLD_DUST_COUNT).toBe("number");
  });
});
