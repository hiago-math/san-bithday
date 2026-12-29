import { content, LETTER_CANONICAL_TEXT } from "./content";

describe("configuração centralizada de conteúdo", () => {
  it("preserva exatamente os textos do capítulo 1", () => {
    expect(content.intro).toEqual({
      opening: "Para a mulher que ilumina todos os meus dias…",
      nameReveal: "Steicy ❤️",
      universeLine: "Hoje, o universo inteiro celebra você.",
      ctaLabel: "Abrir meu presente ✨",
    });
  });

  it("preserva exatamente os textos do capítulo 2", () => {
    expect(content.birthday).toEqual({
      title: "26 voltas ao redor do Sol ☀️",
      subtitle: "E o universo ficou ainda mais bonito com você nele.",
      body: "Feliz 26 anos, meu amor!",
      ctaLabel: "Continue nossa história ❤️",
    });
  });

  it("preserva exatamente os textos do capítulo 3", () => {
    expect(content.timeline.milestoneLabel).toBe("Fevereiro de 2018");
    expect(content.timeline.milestoneBody).toBe(
      "Foi quando minha vida começou a brilhar de um jeito diferente."
    );
    expect(content.timeline.closingLine).toBe(
      "Desde fevereiro de 2018, você ilumina todos os meus dias."
    );
    expect(content.timeline.note.length).toBeGreaterThan(0);
  });

  it("preserva a sequência do capítulo 4 com o destaque dourado por último", () => {
    expect(content.sunStory.lines).toEqual([
      "Você sempre diz que eu sou o seu Sol…",
      "Por causa do meu calor.",
      "Mas a verdade é que…",
    ]);
    expect(content.sunStory.highlightLine).toBe(
      "É VOCÊ QUEM ILUMINA TODOS OS MEUS DIAS."
    );
    expect(content.sunStory.ctaLabel.length).toBeGreaterThan(0);
  });

  it("preserva exatamente os textos de Sol e Lua do capítulo 5", () => {
    expect(content.sunAndMoon.sunLines).toEqual([
      "Por isso, nesse colar, eu quero que o Sol fique com você…",
      "Para que, onde quer que você esteja, você sinta o meu abraço, o meu calor e lembre que eu estou sempre aí perto do seu coração.",
    ]);
    expect(content.sunAndMoon.moonLines).toEqual([
      "E eu fico com a Lua…",
      "Esperando o momento em que a gente se encontra e se atrai de novo.",
    ]);
    expect(content.sunAndMoon.necklacePlaceholderNote).toBe(
      "Espaço reservado para a foto do colar"
    );
  });

  it("deriva os parágrafos da carta sem transformação (byte a byte)", () => {
    expect(content.loveLetter.letterParagraphs.join("\n\n")).toBe(
      LETTER_CANONICAL_TEXT
    );
    expect(LETTER_CANONICAL_TEXT).toContain("Feliz 26 anos, meu amor! ☀️🌙");
    expect(LETTER_CANONICAL_TEXT).toContain("Te amo hoje e sempre! ❤️");
    expect(LETTER_CANONICAL_TEXT).toContain(
      "Por isso, nesse colar, eu quero que o Sol fique com você —"
    );
  });

  it("preserva a mensagem final e o rótulo de reinício do capítulo 6", () => {
    expect(content.loveLetter.finaleLine).toBe("Feliz aniversário, Steicy! ❤️");
    expect(content.loveLetter.restartLabel).toBe("Rever nossa história ☀️🌙");
  });
});
