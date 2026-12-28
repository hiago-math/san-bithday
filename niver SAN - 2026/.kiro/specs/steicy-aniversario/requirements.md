# Documento de Requisitos: Steicy, meu Sol e minha Lua

## Introdução

Este documento especifica os requisitos do site romântico, cinematográfico e interativo "Steicy, meu Sol e minha Lua", um presente de aniversário de 26 anos para Steicy, implementado como SPA React + TypeScript + Vite, mobile-first, publicável no GitHub Pages sob o subdiretório `/steicy-aniversario/`. Os requisitos derivam diretamente do design técnico aprovado (`design.md`) e cobrem: estrutura narrativa em 6 capítulos, sistema centralizado de conteúdo e fotografias, animações com respeito a `prefers-reduced-motion`, música opcional, acessibilidade, qualidade/testes e implantação.

## Glossário

- **Apresentação**: a experiência completa dos 6 capítulos do site, do início ao reinício.
- **Capítulo**: uma das seis telas narrativas completas da Apresentação (1 a 6).
- **Navegação**: mecanismo de troca do capítulo em exibição, controlado pelo redutor `chapterReducer`.
- **CTA**: botão principal de ação de um capítulo (por exemplo, "Abrir meu presente ✨").
- **Slot de foto**: identificador canônico de fotografia (`steicy-01`…`steicy-06`, `casal-01`, `casal-02`, `colar`) resolvido pelo sistema de fotografias.
- **Arquivo declarado**: nome de arquivo presente na lista `AVAILABLE_IMAGE_FILES` de `config/photos.ts`.
- **Placeholder de foto**: representação elegante e identificada exibida quando o arquivo de um slot não está declarado ou falha ao carregar.
- **Sequência temporizada**: conjunto de linhas exibidas progressivamente após interação do usuário.
- **Reduced_Motion**: preferência do usuário (`prefers-reduced-motion`) que desativa animações e temporizações.
- **Carta**: o texto integral do capítulo 6, conforme preservado em `config/content.ts`.
- **Controle de música**: botão discreto que ativa, pausa e retoma a reprodução do arquivo opcional `public/audio/musica.mp3`.
- **Indicador de progresso**: elemento visual persistente com 6 pontos clicáveis e botões avançar/voltar.
- **Build de produção**: saída do comando `vite build` válida para publicação sob a base `/steicy-aniversario/`.

## Requisitos

### Requisito 1: Estrutura narrativa em capítulos

**User Story:** Como o autor do presente, quero uma apresentação em 6 capítulos com começo, desenvolvimento e final, para que Steicy viva uma experiência cinematográfica contínua.

#### Critérios de Aceitação

1. THE Apresentação SHALL exibir exatamente 6 capítulos na ordem: "Uma surpresa para você", "26 voltas ao redor do Sol ☀️", "Desde fevereiro de 2018", "Você é a minha luz", "O Sol e a Lua" e "Minha carta para você".
2. WHEN o CTA de um capítulo é acionado, THE Apresentação SHALL avançar para o capítulo seguinte com uma transição suave de entrada.
3. WHEN um capítulo é exibido, THE Apresentação SHALL garantir que somente um capítulo esteja renderizado por vez.
4. THE Apresentação SHALL exigir interação do usuário antes de iniciar qualquer sequência temporizada do capítulo 1.

### Requisito 2: Modelo de navegação independente de scroll

**User Story:** Como leitora em celular, quero navegar entre capítulos com botões e indicador visual, para que eu não dependa de rolagem para seguir a história.

#### Critérios de Aceitação

1. THE Navegação SHALL manter o índice do capítulo dentro do intervalo `[0, 5]` para qualquer sequência de eventos `next`, `prev` ou `restart`.
2. WHEN o evento `next` ocorre no último capítulo, THE Navegação SHALL manter o capítulo atual sem alteração.
3. WHEN o evento `prev` ocorre no primeiro capítulo, THE Navegação SHALL manter o capítulo atual sem alteração.
4. WHEN o evento `restart` ocorre em qualquer capítulo, THE Navegação SHALL retornar ao capítulo 1 com direção de transição de reinício.
5. WHEN o Indicador de progresso é exibido, THE Apresentação SHALL apresentar 6 pontos clicáveis correspondentes aos capítulos e botões avançar/voltar persistentes.
6. WHEN o CTA "Rever nossa história ☀️🌙" do capítulo 6 é acionado, THE Apresentação SHALL reiniciar no capítulo 1 com todas as sequências temporizadas em estado inicial.

### Requisito 3: Conteúdo textual centralizado e fiel ao roteiro

**User Story:** Como o autor do presente, quero todos os textos do site provenientes de um único arquivo de configuração, para que eu personalize o conteúdo sem tocar nos componentes.

#### Critérios de Aceitação

1. THE Apresentação SHALL obter todos os textos exibidos (títulos, subtítulos, linhas, destaques, rótulos de CTA e mensagens de placeholder) exclusivamente de `src/config/content.ts` e `src/config/photos.ts`.
2. WHEN o capítulo 1 é exibido, THE Apresentação SHALL exibir em sequência "Para a mulher que ilumina todos os meus dias…", "Steicy ❤️" e "Hoje, o universo inteiro celebra você." com o CTA "Abrir meu presente ✨".
3. WHEN o capítulo 2 é exibido, THE Apresentação SHALL exibir o título "26 voltas ao redor do Sol ☀️", o subtítulo "E o universo ficou ainda mais bonito com você nele.", o texto "Feliz 26 anos, meu amor!" e o CTA "Continue nossa história ❤️".
4. WHEN o capítulo 3 é exibido, THE Apresentação SHALL exibir "Fevereiro de 2018", "Foi quando minha vida começou a brilhar de um jeito diferente." e a frase final "Desde fevereiro de 2018, você ilumina todos os meus dias."
5. THE Apresentação SHALL exibir no capítulo 3 somente datas e acontecimentos fornecidos pela configuração, sem datas ou histórias inventadas.
6. WHEN o capítulo 4 é exibido, THE Apresentação SHALL exibir em sequência "Você sempre diz que eu sou o seu Sol…", "Por causa do meu calor.", "Mas a verdade é que…" e o destaque "É VOCÊ QUEM ILUMINA TODOS OS MEUS DIAS." com efeito dourado delicado.
7. WHEN o capítulo 5 é exibido, THE Apresentação SHALL exibir em sequência os textos do Sol ("Por isso, nesse colar, eu quero que o Sol fique com você…" e a frase do abraço e do coração) e os textos da Lua ("E eu fico com a Lua…" e "Esperando o momento em que a gente se encontra e se atrai de novo.").
8. THE Apresentação SHALL exibir após a carta a mensagem "Feliz aniversário, Steicy! ❤️" com coração dourado pulsando lentamente.
9. THE Apresentação SHALL manter a versão final livre de textos genéricos de demonstração, exceto mensagens de placeholder claramente identificadas para fotos ausentes.

### Requisito 4: Preservação integral da carta

**User Story:** Como o autor do presente, quero que a carta do capítulo 6 seja exibida palavra por palavra, para que o meu sentimento chegue exatamente como eu escrevi.

#### Critérios de Aceitação

1. WHEN o capítulo 6 é exibido, THE Apresentação SHALL compor a carta a partir da configuração de conteúdo sem reescrita, correção, tradução ou normalização de qualquer palavra, pontuação, acento ou emoji.
2. THE Apresentação SHALL exibir o texto integral da carta com todas as palavras, pontuações, acentos e emojis idênticos à constante canônica definida em `src/config/content.ts`.
3. WHEN o capítulo 6 é renderizado em dispositivos com Reduced_Motion ativo, THE Apresentação SHALL exibir a carta de forma completa e legível sem depender de animação temporizada.

### Requisito 5: Sistema de fotografias com slots e placeholders

**User Story:** Como o autor do presente, quero que o site funcione com ou sem as fotografias e que adicioná-las seja trivial, para que eu possa completar o presente no meu tempo.

#### Critérios de Aceitação

1. THE Apresentação SHALL resolver cada Slot de foto marcando-o como disponível se e somente se o nome canônico do arquivo do slot consta em `AVAILABLE_IMAGE_FILES`.
2. WHEN um Slot de foto está disponível, THE Apresentação SHALL gerar um caminho terminado no nome canônico do arquivo sob o prefixo relativo `images/`.
3. WHEN um Slot de foto está indisponível, THE Apresentação SHALL exibir um Placeholder de foto elegante que identifica o arquivo esperado (por exemplo, `colar.jpg`) e não gera caminho de imagem.
4. THE Apresentação SHALL manter o funcionamento integral dos 6 capítulos quando nenhum arquivo de foto é declarado.
5. WHEN o nome canônico de um Slot de foto é adicionado a `AVAILABLE_IMAGE_FILES`, THE Apresentação SHALL exibir a fotografia correspondente nesse slot sem alterar componentes.
6. THE Apresentação SHALL usar como fotografias reais as imagens `.jpg` da pasta `fotos/` do workspace, ignorando qualquer arquivo contendo `Zone.Identifier` no nome.
7. THE Apresentação SHALL distribuir as fotos copiadas em 6 slots `steicy-01`…`steicy-06` e 2 slots `casal-01`…`casal-02`, com nomes canônicos renomeados em `public/images/`, e SHALL manter o slot `colar` como Placeholder de foto até que o arquivo real exista.
8. THE Apresentação SHALL carregar fotografias com lazy loading, proporção controlada por `aspect-ratio`, `object-fit: cover` e transições suaves de revelação.
9. WHEN uma fotografia declarada falha ao carregar em tempo de execução, THE Apresentação SHALL substituir a área por Placeholder de foto mantendo o layout estável.
10. THE Apresentação SHALL apresentar no capítulo 2 uma fotografia em destaque de Steicy com moldura dourada elegante, iluminação suave e pequenas estrelas animadas.
11. THE Apresentação SHALL apresentar no capítulo 3 um álbum de memórias com cartões de fotos em tamanhos variados e entrada progressiva.
12. THE Apresentação SHALL apresentar no capítulo 4 uma fotografia de Steicy integrada ao cenário do amanhecer.
13. THE Apresentação SHALL apresentar no capítulo 5 uma representação simbólica e elegante dos pingentes Sol e Lua em SVG, com espaço reservado opcional para a foto real do colar, e SHALL evitar qualquer simulação de foto do colar real.

### Requisito 6: Cenografia Sol, Lua e céu estrelado

**User Story:** Como o autor do presente, quero cenografia cinematográfica com Sol, Lua e céu estrelado sustentando a metáfora, para que a experiência pareça delicada e não infantil.

#### Critérios de Aceitação

1. THE Apresentação SHALL renderizar o céu estrelado, o Sol dourado e a Lua prateada como SVG/CSS decorativos reutilizáveis com animações suaves de brilho e respiração.
2. WHEN o capítulo 4 é exibido, THE Apresentação SHALL transitar o fundo gradualmente de noite para amanhecer de forma suave.
3. WHEN o capítulo 5 é exibido, THE Apresentação SHALL animar Sol e Lua em movimento orbital lento culminando em aproximação com brilho delicado no encontro, sem sobrepor os textos legíveis.
4. WHEN o capítulo 1 é exibido, THE Apresentação SHALL animar partículas douradas na transição cinematográfica seguinte ao CTA "Abrir meu presente ✨".
5. THE Apresentação SHALL limitar partículas românticas (corações) a momentos específicos com quantidade fixa pequena.

### Requisito 7: Animações e acessibilidade

**User Story:** Como desenvolvedor, quero animações leves e acessíveis, para que a experiência seja fluida em celulares e respeite sensibilidades.

#### Critérios de Aceitação

1. WHEN o usuário tem Reduced_Motion ativo, THE Apresentação SHALL desativar animações e temporizações, exibir sequências de texto integralmente e manter transições como cortes simples de opacidade.
2. THE Apresentação SHALL implementar animações com keyframes CSS restritos a `transform` e `opacity` com durações de entrada iguais ou inferiores a 900 ms.
3. THE Apresentação SHALL renderizar textos principais com cores `#F8F5F0` ou `#FFE3A3` sobre fundos `#080F25` ou `#14213D` para contraste legível.
4. THE Apresentação SHALL fornecer alvos de toque com área mínima de 44 px, foco visível em botões e atributo `lang="pt-BR"` no documento.
5. THE Apresentação SHALL suportar telas a partir de 320 px de largura sem scroll horizontal, respeitando `env(safe-area-inset-*)` no rodapé de navegação.

### Requisito 8: Música opcional robusta

**User Story:** Como o autor do presente, quero música de fundo opcional ativada por toque, para que eu escolha a trilha sem comprometer o site.

#### Critérios de Aceitação

1. THE Controle de música SHALL iniciar reprodução somente após interação direta do usuário.
2. WHEN o arquivo `public/audio/musica.mp3` não existe, THE Apresentação SHALL omitir o Controle de música e funcionar integralmente sem áudio.
3. WHEN a reprodução do áudio falha, THE Controle de música SHALL manter o estado pausado sem interromper a Apresentação.
4. WHEN o arquivo de áudio existe, THE Controle de música SHALL oferecer botão discreto com os estados ativar, pausar e retomar.

### Requisito 9: Qualidade técnica e build de produção

**User Story:** Como desenvolvedor, quero verificação automatizada de tipos, build e testes, para que a versão final não contenha erros.

#### Critérios de Aceitação

1. THE Build de produção SHALL concluir sem erros de TypeScript e do `vite build`.
2. WHEN a suíte de testes é executada, THE Apresentação SHALL passar nos testes unitários, de propriedade e de renderização definidos na estratégia de testes do design.
3. THE Apresentação SHALL manter todos os botões funcionais, todas as seções completas e nenhum texto genérico de demonstração na versão final.

### Requisito 10: Implantação no GitHub Pages

**User Story:** Como autor iniciante, quero instruções e automação exatas de publicação, para que eu coloque o site no ar sem conhecimentos avançados.

#### Critérios de Aceitação

1. THE Build de produção SHALL usar base `/steicy-aniversario/` no Vite e caminhos de mídia relativos a essa base.
2. THE Apresentação SHALL ser implantável por workflow GitHub Actions usando apenas ações oficiais (`actions/checkout`, `actions/setup-node`, `actions/configure-pages`, `actions/upload-pages-artifact`, `actions/deploy-pages`) com permissões mínimas e sem tokens ou credenciais.
3. THE Apresentação SHALL incluir um README em português do Brasil com passos de instalação, execução local, adição de fotografias, adição de música, personalização de textos, geração de build e publicação no GitHub Pages, incluindo como atualizar o site posteriormente.
4. WHEN o usuário publica o site, THE Apresentação SHALL ficar disponível em `https://USUARIO.github.io/steicy-aniversario/` após o usuário habilitar Pages com fonte "GitHub Actions".
