import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import fc from "fast-check";
import MusicControl from "./MusicControl";

type PlayMode = "ok" | "reject" | "throw";

class FakeAudio {
  static instances: FakeAudio[] = [];
  static ctorThrows = false;
  static playMode: PlayMode = "ok";
  static playCalls = 0;
  loop = false;
  listeners: Record<string, Array<() => void>> = {};
  constructor(public src?: string) {
    if (FakeAudio.ctorThrows) throw new Error("audio indisponível");
    FakeAudio.instances.push(this);
  }
  addEventListener(type: string, cb: () => void) {
    (this.listeners[type] ??= []).push(cb);
  }
  emit(type: string) {
    (this.listeners[type] ?? []).forEach((cb) => cb());
  }
  play(): Promise<void> {
    FakeAudio.playCalls++;
    if (FakeAudio.playMode === "throw") throw new Error("play falhou");
    if (FakeAudio.playMode === "reject") return Promise.reject(new Error("bloqueado"));
    return Promise.resolve();
  }
  pause() {}
}

const button = () => screen.getByRole("button");
const stateOf = () => button().getAttribute("data-state");

async function click() {
  await act(async () => {
    fireEvent.click(button());
  });
}

beforeEach(() => {
  FakeAudio.instances = [];
  FakeAudio.ctorThrows = false;
  FakeAudio.playMode = "ok";
  FakeAudio.playCalls = 0;
  vi.stubGlobal("Audio", FakeAudio);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("MusicControl — casos-limite", () => {
  it("não renderiza nada sem áudio declarado (8.2)", () => {
    const { container } = render(<MusicControl />);
    expect(container).toBeEmptyDOMElement();
    const r2 = render(<MusicControl audioSrc="" />);
    expect(r2.container).toBeEmptyDOMElement();
  });

  it("não cria Audio nem chama play() antes do clique (8.1)", () => {
    render(<MusicControl audioSrc="audio/musica.mp3" />);
    expect(stateOf()).toBe("paused");
    expect(FakeAudio.instances).toHaveLength(0);
    expect(FakeAudio.playCalls).toBe(0);
  });

  it("alterna paused → playing → paused → playing (8.3)", async () => {
    render(<MusicControl audioSrc="audio/musica.mp3" />);
    await click();
    expect(stateOf()).toBe("playing");
    await click();
    expect(stateOf()).toBe("paused");
    await click();
    expect(stateOf()).toBe("playing");
    expect(FakeAudio.instances).toHaveLength(1);
  });

  it("new Audio lançando não propaga erro e mantém paused (8.4)", async () => {
    FakeAudio.ctorThrows = true;
    render(<MusicControl audioSrc="audio/musica.mp3" />);
    await click();
    expect(stateOf()).toBe("paused");
  });

  it("play() lançando de forma síncrona volta a paused (8.4)", async () => {
    FakeAudio.playMode = "throw";
    render(<MusicControl audioSrc="audio/musica.mp3" />);
    await click();
    expect(stateOf()).toBe("paused");
  });

  it("play() rejeitando volta a paused (8.4)", async () => {
    FakeAudio.playMode = "reject";
    render(<MusicControl audioSrc="audio/musica.mp3" />);
    await click();
    expect(stateOf()).toBe("paused");
  });

  it("evento error durante a reprodução volta a paused (8.4)", async () => {
    render(<MusicControl audioSrc="audio/musica.mp3" />);
    await click();
    expect(stateOf()).toBe("playing");
    await act(async () => {
      FakeAudio.instances[0].emit("error");
    });
    expect(stateOf()).toBe("paused");
  });
});

describe("MusicControl — propriedades", () => {
  /**
   * Property 14: Estados do controle de música são fechados e alternantes
   * **Validates: Requirements 8.1, 8.3, 8.4**
   */
  it("Property 14: com áudio saudável, N cliques deixam playing sse N for ímpar", async () => {
    await fc.assert(
      fc.asyncProperty(fc.integer({ min: 0, max: 8 }), async (n) => {
        FakeAudio.instances = [];
        FakeAudio.ctorThrows = false;
        FakeAudio.playCalls = 0;
        FakeAudio.playMode = "ok";
        const { unmount } = render(<MusicControl audioSrc="audio/musica.mp3" />);
        try {
          expect(FakeAudio.playCalls).toBe(0);
          for (let i = 0; i < n; i++) {
            await click();
            expect(["paused", "playing"]).toContain(stateOf());
          }
          expect(stateOf()).toBe(n % 2 === 1 ? "playing" : "paused");
        } finally {
          unmount();
        }
      }),
      { numRuns: 50 },
    );
  }, 60_000);

  /**
   * Property 14: qualquer falha de áudio não propaga erro e resulta em paused
   * **Validates: Requirements 8.3, 8.4**
   */
  it("Property 14: qualquer falha de áudio mantém/volta a paused sem lançar", async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom<"ctor" | PlayMode>("ctor", "reject", "throw"),
        fc.integer({ min: 1, max: 6 }),
        async (failure, clicks) => {
          FakeAudio.instances = [];
          FakeAudio.playCalls = 0;
          FakeAudio.ctorThrows = failure === "ctor";
          FakeAudio.playMode = failure === "ctor" ? "ok" : failure;
          const { unmount } = render(<MusicControl audioSrc="audio/musica.mp3" />);
          try {
            for (let i = 0; i < clicks; i++) {
              await click();
              expect(stateOf()).toBe("paused");
            }
          } finally {
            unmount();
          }
        },
      ),
      { numRuns: 50 },
    );
  }, 60_000);

  /**
   * Property 14: sem áudio declarado o estado é hidden (nada renderizado)
   * **Validates: Requirements 8.2**
   */
  it("Property 14: audioSrc ausente/vazio nunca renderiza", () => {
    fc.assert(
      fc.property(fc.constantFrom<string | undefined>(undefined, ""), (src) => {
        const { container, unmount } = render(<MusicControl audioSrc={src} />);
        const empty = container.innerHTML === "";
        unmount();
        return empty;
      }),
      { numRuns: 100 },
    );
  });
});
