/**
 * Testes unitários de PhotoFrame.
 *
 * Cobrem:
 * - Renderização com foto disponível: src correto, alt correto, loading eager (padrão)
 * - loading="lazy" quando lazy=true
 * - Renderização sem foto (available: false): exibe placeholder com nome do arquivo
 * - onError troca para placeholder mantendo o layout estável (aspect-ratio reservado)
 *
 * Requirements: 5.3, 5.8, 5.9
 */
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import PhotoFrame from "./PhotoFrame";
import type { ResolvedPhoto } from "../config/photos";

// ---------------------------------------------------------------------------
// Helpers para montar ResolvedPhoto de forma concisa
// ---------------------------------------------------------------------------

function makeAvailable(
  overrides: Partial<{ slotId: string; file: string; alt: string; src: string }> = {}
): ResolvedPhoto {
  const file = overrides.file ?? "steicy-01.jpg";
  return {
    slot: {
      slotId: (overrides.slotId ?? "steicy-01") as ResolvedPhoto["slot"]["slotId"],
      file,
      alt: overrides.alt ?? "Fotografia de Steicy",
    },
    available: true,
    src: overrides.src ?? `images/${file}`,
  };
}

function makeUnavailable(
  overrides: Partial<{ slotId: string; file: string; alt: string }> = {}
): ResolvedPhoto {
  const file = overrides.file ?? "steicy-01.jpg";
  return {
    slot: {
      slotId: (overrides.slotId ?? "steicy-01") as ResolvedPhoto["slot"]["slotId"],
      file,
      alt: overrides.alt ?? "Fotografia de Steicy",
    },
    available: false,
    src: undefined,
  };
}

// ---------------------------------------------------------------------------
// Testes: foto disponível
// ---------------------------------------------------------------------------

describe("PhotoFrame — foto disponível", () => {
  it("renderiza <img> com src correto", () => {
    const resolved = makeAvailable({ src: "images/steicy-01.jpg" });
    render(<PhotoFrame resolved={resolved} />);
    const img = screen.getByRole("img");
    expect(img).toHaveAttribute("src", "images/steicy-01.jpg");
  });

  it("renderiza <img> com alt correto", () => {
    const resolved = makeAvailable({ alt: "Fotografia de Steicy" });
    render(<PhotoFrame resolved={resolved} />);
    const img = screen.getByRole("img");
    expect(img).toHaveAttribute("alt", "Fotografia de Steicy");
  });

  it("usa loading='eager' por padrão (lazy=false)", () => {
    const resolved = makeAvailable();
    render(<PhotoFrame resolved={resolved} />);
    const img = screen.getByRole("img");
    expect(img).toHaveAttribute("loading", "eager");
  });

  it("usa loading='lazy' quando lazy=true", () => {
    const resolved = makeAvailable();
    render(<PhotoFrame resolved={resolved} lazy={true} />);
    const img = screen.getByRole("img");
    expect(img).toHaveAttribute("loading", "lazy");
  });

  it("não renderiza o placeholder quando a foto está disponível", () => {
    const resolved = makeAvailable();
    render(<PhotoFrame resolved={resolved} />);
    expect(screen.queryByText(/Fotografia ainda não adicionada/i)).not.toBeInTheDocument();
  });

  it("aplica aspectRatio como inline style na div raiz", () => {
    const resolved = makeAvailable();
    const { container } = render(
      <PhotoFrame resolved={resolved} aspectRatio="1/1" />
    );
    const root = container.firstChild as HTMLElement;
    expect(root.style.aspectRatio).toBe("1/1");
  });

  it("usa aspectRatio '3/4' por padrão", () => {
    const resolved = makeAvailable();
    const { container } = render(<PhotoFrame resolved={resolved} />);
    const root = container.firstChild as HTMLElement;
    expect(root.style.aspectRatio).toBe("3/4");
  });
});

// ---------------------------------------------------------------------------
// Testes: foto indisponível (available: false)
// ---------------------------------------------------------------------------

describe("PhotoFrame — foto indisponível", () => {
  it("renderiza o placeholder quando available=false", () => {
    const resolved = makeUnavailable({ file: "steicy-03.jpg" });
    render(<PhotoFrame resolved={resolved} />);
    expect(
      screen.getByText(/Fotografia ainda não adicionada/i)
    ).toBeInTheDocument();
  });

  it("identifica o arquivo esperado no placeholder", () => {
    const resolved = makeUnavailable({ file: "colar.jpg" });
    render(<PhotoFrame resolved={resolved} />);
    expect(screen.getByText("colar.jpg")).toBeInTheDocument();
  });

  it("identifica o diretório public/images/ no placeholder", () => {
    const resolved = makeUnavailable({ file: "casal-01.jpg" });
    render(<PhotoFrame resolved={resolved} />);
    expect(screen.getByText("public/images/")).toBeInTheDocument();
  });

  it("não renderiza <img> quando indisponível", () => {
    const resolved = makeUnavailable();
    render(<PhotoFrame resolved={resolved} />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("reserva o aspect-ratio no placeholder (layout estável)", () => {
    const resolved = makeUnavailable();
    const { container } = render(
      <PhotoFrame resolved={resolved} aspectRatio="4/3" />
    );
    const root = container.firstChild as HTMLElement;
    expect(root.style.aspectRatio).toBe("4/3");
  });
});

// ---------------------------------------------------------------------------
// Testes: fallback onError
// ---------------------------------------------------------------------------

describe("PhotoFrame — fallback onError", () => {
  it("troca para placeholder quando <img> dispara onError", () => {
    const resolved = makeAvailable({ file: "steicy-02.jpg" });
    render(<PhotoFrame resolved={resolved} />);

    // Antes do erro, deve haver <img> e não o placeholder
    const img = screen.getByRole("img");
    expect(img).toBeInTheDocument();
    expect(
      screen.queryByText(/Fotografia ainda não adicionada/i)
    ).not.toBeInTheDocument();

    // Dispara o evento de erro na imagem
    fireEvent.error(img);

    // Após o erro, placeholder deve aparecer e <img> sumir
    expect(
      screen.getByText(/Fotografia ainda não adicionada/i)
    ).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("mantém o aspect-ratio reservado após onError (layout estável)", () => {
    const resolved = makeAvailable();
    const { container } = render(
      <PhotoFrame resolved={resolved} aspectRatio="3/4" />
    );

    const img = screen.getByRole("img");
    fireEvent.error(img);

    // A div raiz deve manter o aspect-ratio mesmo após o switch para placeholder
    const root = container.firstChild as HTMLElement;
    expect(root.style.aspectRatio).toBe("3/4");
  });

  it("identifica o arquivo esperado no placeholder após onError", () => {
    const resolved = makeAvailable({ file: "steicy-05.jpg" });
    render(<PhotoFrame resolved={resolved} />);

    fireEvent.error(screen.getByRole("img"));

    expect(screen.getByText("steicy-05.jpg")).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Testes: className extra
// ---------------------------------------------------------------------------

describe("PhotoFrame — className", () => {
  it("adiciona className extra à div raiz", () => {
    const resolved = makeAvailable();
    const { container } = render(
      <PhotoFrame resolved={resolved} className="photo-hero" />
    );
    const root = container.firstChild as HTMLElement;
    expect(root.classList.contains("photo-hero")).toBe(true);
  });

  it("sempre inclui a classe base 'photo-frame'", () => {
    const resolved = makeAvailable();
    const { container } = render(<PhotoFrame resolved={resolved} />);
    const root = container.firstChild as HTMLElement;
    expect(root.classList.contains("photo-frame")).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Testes: slot "colar" — placeholder correto
// ---------------------------------------------------------------------------

describe("PhotoFrame — slot colar", () => {
  it("placeholder do slot colar mostra 'colar.jpg'", () => {
    const resolved = makeUnavailable({ slotId: "colar", file: "colar.jpg" });
    render(<PhotoFrame resolved={resolved} />);
    expect(screen.getByText("colar.jpg")).toBeInTheDocument();
    expect(screen.getByText(/Fotografia ainda não adicionada/i)).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Testes: loading — todos os valores
// ---------------------------------------------------------------------------

describe("PhotoFrame — atributo loading", () => {
  it("lazy=true produz loading='lazy'", () => {
    const resolved = makeAvailable();
    render(<PhotoFrame resolved={resolved} lazy={true} />);
    expect(screen.getByRole("img")).toHaveAttribute("loading", "lazy");
  });

  it("lazy=false produz loading='eager'", () => {
    const resolved = makeAvailable();
    render(<PhotoFrame resolved={resolved} lazy={false} />);
    expect(screen.getByRole("img")).toHaveAttribute("loading", "eager");
  });

  it("lazy omitido produz loading='eager'", () => {
    const resolved = makeAvailable();
    render(<PhotoFrame resolved={resolved} />);
    expect(screen.getByRole("img")).toHaveAttribute("loading", "eager");
  });
});

// ---------------------------------------------------------------------------
// Testes: nome de arquivo vazio no placeholder (casos-limite)
// ---------------------------------------------------------------------------

describe("PhotoFrame — nome de arquivo vazio", () => {
  it("placeholder com file='' não quebra e renderiza sem crash", () => {
    const resolved: ResolvedPhoto = {
      slot: { slotId: "steicy-01", file: "", alt: "Sem arquivo" },
      available: false,
      src: undefined,
    };
    // Não deve lançar exceção
    expect(() => render(<PhotoFrame resolved={resolved} />)).not.toThrow();
    expect(screen.getByText(/Fotografia ainda não adicionada/i)).toBeInTheDocument();
  });

  it("layout permanece estável (aspect-ratio preservado) com file vazio", () => {
    const resolved: ResolvedPhoto = {
      slot: { slotId: "steicy-01", file: "", alt: "Sem arquivo" },
      available: false,
      src: undefined,
    };
    const { container } = render(
      <PhotoFrame resolved={resolved} aspectRatio="1/1" />
    );
    const root = container.firstChild as HTMLElement;
    expect(root.style.aspectRatio).toBe("1/1");
  });
});
