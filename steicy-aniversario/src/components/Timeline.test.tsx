/**
 * Testes de renderização do capítulo 3 (Timeline).
 *
 * Requirements: 3.4, 3.5
 */
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import Timeline from "./Timeline";
import { content } from "../config/content";

const { milestoneLabel, milestoneBody, closingLine, note } = content.timeline;

afterEach(() => {
  cleanup();
});

describe("Timeline (capítulo 3)", () => {
  it("renderiza marco, frase do marco e frase final da configuração", () => {
    render(<Timeline content={content} />);
    expect(screen.getByRole("heading", { name: milestoneLabel })).toBeInTheDocument();
    expect(milestoneLabel).toBe("Fevereiro de 2018");
    expect(screen.getByText(milestoneBody)).toBeInTheDocument();
    expect(screen.getByText(closingLine)).toBeInTheDocument();
  });

  it("não exibe a nota do autor", () => {
    render(<Timeline content={content} />);
    expect(screen.queryByText(note)).not.toBeInTheDocument();
  });

  it("renderiza o ponto de composição da galeria entre marco e fechamento", () => {
    render(<Timeline content={content} gallery={<div>galeria-teste</div>} />);
    const gallery = screen.getByTestId("timeline-gallery");
    expect(gallery).toHaveTextContent("galeria-teste");
    const closing = screen.getByText(closingLine);
    expect(
      gallery.compareDocumentPosition(closing) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("sem galeria não renderiza o contêiner de composição", () => {
    render(<Timeline content={content} />);
    expect(screen.queryByTestId("timeline-gallery")).not.toBeInTheDocument();
  });
});
