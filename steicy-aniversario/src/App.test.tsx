import { render, screen } from "@testing-library/react";
import App from "./App";

describe("App — integração de navegação", () => {
  it("renderiza um contêiner <main> com as classes de capítulo e direção iniciais", () => {
    render(<App />);
    const main = screen.getByRole("main");
    // Capítulo inicial: índice 0, direção "forward"
    expect(main).toHaveClass("chapter");
    expect(main).toHaveClass("chapter--0");
    expect(main).toHaveClass("enter-forward");
  });

  it("usa o rótulo acessível da apresentação em pt-BR", () => {
    render(<App />);
    expect(screen.getByLabelText("Steicy, meu Sol e minha Lua")).toBeInTheDocument();
  });

  it("exibe o stub do capítulo 1 inicialmente", () => {
    render(<App />);
    expect(screen.getByText("Uma surpresa para você")).toBeInTheDocument();
  });

  it("renderiza o ProgressIndicator com 6 pontos", () => {
    render(<App />);
    const dots = screen.getAllByRole("tab", { name: /Ir para o capítulo/i });
    expect(dots).toHaveLength(6);
  });

  it("botão 'Capítulo anterior' está desabilitado no primeiro capítulo", () => {
    render(<App />);
    const prevBtn = screen.getByRole("button", { name: "Capítulo anterior" });
    expect(prevBtn).toBeDisabled();
  });

  it("botão 'Próximo capítulo' está habilitado no primeiro capítulo", () => {
    render(<App />);
    const nextBtn = screen.getByRole("button", { name: "Próximo capítulo" });
    expect(nextBtn).not.toBeDisabled();
  });
});
