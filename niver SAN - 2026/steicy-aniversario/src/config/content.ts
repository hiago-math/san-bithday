/**
 * Fonte única de verdade de todos os textos da apresentação
 * "Steicy, meu Sol e minha Lua".
 *
 * Os textos abaixo são o roteiro canônico do presente e devem ser
 * preservados exatamente: palavras, pontuação, acentuação pt-BR,
 * reticências ("…", caractere único), travessão ("—") e emojis
 * (☀️ 🌙 ❤️ ✨). Não normalize, não corrija, não traduza.
 */

/** Texto integral da carta do capítulo 6 (fonte canônica). */
export const LETTER_CANONICAL_TEXT = [
  "Feliz 26 anos, meu amor! ☀️🌙",
  "Steicy, você sempre diz que eu sou o seu Sol por causa do meu calor, mas a verdade é que é você quem ilumina todos os meus dias desde fevereiro de 2018.",
  "Por isso, nesse colar, eu quero que o Sol fique com você — para que, onde quer que você esteja, você sinta o meu abraço, o meu calor e lembre que eu estou sempre aí perto do seu coração. E eu fico com a Lua, esperando o momento em que a gente se encontra e se atrai de novo.",
  "Obrigado por ser essa mulher tão meiga, carinhosa e parceira em todos os momentos. Que esse novo ciclo seja tão doce e incrível quanto você é para mim.",
  "Te amo hoje e sempre! ❤️",
].join("\n\n");

/** Parágrafos da carta, derivados da constante canônica sem transformação. */
const letterParagraphs: string[] = LETTER_CANONICAL_TEXT.split("\n\n");

/** Contrato dos textos dos 6 capítulos da apresentação. */
export interface ChapterTexts {
  intro: {
    /** "Para a mulher que ilumina todos os meus dias…" */
    opening: string;
    /** "Steicy ❤️" */
    nameReveal: string;
    /** "Hoje, o universo inteiro celebra você." */
    universeLine: string;
    /** "Abrir meu presente ✨" */
    ctaLabel: string;
  };
  birthday: {
    /** "26 voltas ao redor do Sol ☀️" */
    title: string;
    /** "E o universo ficou ainda mais bonito com você nele." */
    subtitle: string;
    /** "Feliz 26 anos, meu amor!" */
    body: string;
    /** "Continue nossa história ❤️" */
    ctaLabel: string;
  };
  timeline: {
    /** "Fevereiro de 2018" */
    milestoneLabel: string;
    /** "Foi quando minha vida começou a brilhar de um jeito diferente." */
    milestoneBody: string;
    /** "Desde fevereiro de 2018, você ilumina todos os meus dias." */
    closingLine: string;
    /** Aviso ao autor: onde adicionar legendas/datas reais depois. */
    note: string;
  };
  sunStory: {
    /** Mensagens preliminares em sequência; a última mensagem (destaque dourado) é `highlightLine`. */
    lines: string[];
    /** "É VOCÊ QUEM ILUMINA TODOS OS MEUS DIAS." — destaque dourado. */
    highlightLine: string;
    ctaLabel: string;
  };
  sunAndMoon: {
    /** Textos do pingente Sol. */
    sunLines: string[];
    /** Textos do pingente Lua. */
    moonLines: string[];
    /** "Espaço reservado para a foto do colar" */
    necklacePlaceholderNote: string;
    ctaLabel: string;
  };
  loveLetter: {
    /** Parágrafos exatos da carta (derivados de LETTER_CANONICAL_TEXT). */
    letterParagraphs: string[];
    /** "Feliz aniversário, Steicy! ❤️" */
    finaleLine: string;
    /** "Rever nossa história ☀️🌙" */
    restartLabel: string;
  };
}

/** Todos os textos exibidos pela apresentação, por capítulo. */
export const content: ChapterTexts = {
  intro: {
    opening: "Para a mulher que ilumina todos os meus dias…",
    nameReveal: "Steicy ❤️",
    universeLine: "Hoje, o universo inteiro celebra você.",
    ctaLabel: "Abrir meu presente ✨",
  },
  birthday: {
    title: "26 voltas ao redor do Sol ☀️",
    subtitle: "E o universo ficou ainda mais bonito com você nele.",
    body: "Feliz 26 anos, meu amor!",
    ctaLabel: "Continue nossa história ❤️",
  },
  timeline: {
    milestoneLabel: "Fevereiro de 2018",
    milestoneBody: "Foi quando minha vida começou a brilhar de um jeito diferente.",
    closingLine: "Desde fevereiro de 2018, você ilumina todos os meus dias.",
    note:
      "Nota para o autor: adicione aqui, diretamente em src/config/content.ts, as legendas e datas reais da linha do tempo do casal. Nenhuma data ou acontecimento é inventado automaticamente.",
  },
  sunStory: {
    lines: [
      "Você sempre diz que eu sou o seu Sol…",
      "Por causa do meu calor.",
      "Mas a verdade é que…",
    ],
    highlightLine: "É VOCÊ QUEM ILUMINA TODOS OS MEUS DIAS.",
    ctaLabel: "Seguir para o nosso colar ☀️🌙",
  },
  sunAndMoon: {
    sunLines: [
      "Por isso, nesse colar, eu quero que o Sol fique com você…",
      "Para que, onde quer que você esteja, você sinta o meu abraço, o meu calor e lembre que eu estou sempre aí perto do seu coração.",
    ],
    moonLines: [
      "E eu fico com a Lua…",
      "Esperando o momento em que a gente se encontra e se atrai de novo.",
    ],
    necklacePlaceholderNote: "Espaço reservado para a foto do colar",
    ctaLabel: "Ler minha carta para você ❤️",
  },
  loveLetter: {
    letterParagraphs,
    finaleLine: "Feliz aniversário, Steicy! ❤️",
    restartLabel: "Rever nossa história ☀️🌙",
  },
};
