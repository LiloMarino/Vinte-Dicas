# Prompt para criar cartas

Cole o prompt abaixo numa conversa com um agente que tenha acesso à web e a este repositório, trocando o que está entre `<…>`. Quando uma carta sair ruim, corrija a carta **e** acrescente aqui a regra que teria evitado o problema.

---

Escreva cartas de 20 dicas em português do Brasil para um jogo de adivinhação em grupo. Quem lê fala a categoria (pessoa, coisa, lugar, ano ou digital); cada jogador pede um número de 1 a 20, ouve aquela dica e tenta adivinhar. Quanto menos dicas abertas, mais pontos.

**Tema:** `<tema>` · **Respostas pedidas:** `<lista, ou "proponha N">`

Antes de escrever, leia o `CARTAS.md` (formato e regras) e liste as respostas que já existem em `public/data/temas/`. Nenhuma resposta pode se repetir, nem com outro nome, nem em outro tema.

## Como fazer cada carta

1. **Abra as fontes primeiro.** Leia a página da resposta (Wikipédia em português e em inglês, mais site oficial, imprensa ou enciclopédia quando faltar) e anote de 25 a 30 fatos que estão escritos lá. Nunca escreva de memória para procurar a fonte depois.
2. **Escolha 20 fatos diferentes**, de ângulos diferentes: origem, bastidores, números, nomes, objetos, lugares, influências, recordes, citações, o que outros fizeram com a resposta.
3. **Dê um nível a cada dica:**
   - **difícil (6):** curiosidade específica, que às vezes nem o fã sabe. Sozinha não resolve, mas quem ouve a resposta no fim pensa "ah, era isso!".
   - **média (8):** estreita bastante para quem conhece o assunto.
   - **fácil (6):** quase todo mundo liga ao assunto, mas ainda sobram outras respostas possíveis.
4. **Espalhe os níveis.** Nada de começar pelas difíceis e terminar pelas fáceis.
5. **Confira cada dica contra o trecho da fonte**, palavra por palavra: datas, números, "primeiro", "único", "maior".
6. **Passe o teste final** (abaixo) e reescreva o que não passar.

## O que faz uma dica boa

- **Concreta.** Um nome, uma cena, um objeto, um número. "Sou muito famoso", "sou um dos maiores símbolos do país" e "marquei gerações" não são dicas.
- **Verdadeira só para a resposta ou para poucas.** "Nasci na Inglaterra" desperdiça a vez de quem pediu. "Nasci no mesmo dia que Abraham Lincoln" já trabalha.
- **Não entrega sozinha.** Se quase todo mundo à mesa acertaria só com aquela dica, ela é óbvia demais: troque por um ângulo lateral. No lugar de "Criei a teoria da relatividade", use "Um eclipse visto em Sobral, no Ceará, ajudou a confirmar minha teoria".
- **Um fato por dica, um fato por carta.** Dizer a mesma coisa com outras palavras é repetir. "Fui o primeiro homem a pisar lá" e "Ninguém tinha pisado lá antes de mim" são a mesma dica. Também é repetição a dica que só detalha ou está contida em outra ("Ganhei 11 Oscars" e "Ganhei o Oscar de melhor filme").
- **Estável.** Vale daqui a dez anos. Nada de "atualmente", idade, número de seguidores ou recorde que pode cair; se precisar, ponha a data: "Em 2010, eu era…".
- **Enxuta.** Só o detalhe que ajuda a adivinhar ou diverte. "Em 2018, minha estação de trem era a mais movimentada do mundo" diz melhor que a versão com o nome da estação e 3,59 milhões de pessoas por dia. Número quebrado se arredonda, e nome que a mesa não conhece sai.
- **Brasil só quando é marcante.** Fora das cartas de ano, não há cota de dica brasileira. Fato do Brasil entra se a mesa reconhece ou se surpreende (Santos Dumont contornando a Torre Eiffel); fato de nicho posto só para ter Brasil sai, e no lugar vai um fato melhor de qualquer país.
- **Independente das outras.** Cada dica é ouvida sozinha e fora de ordem: nada de "além disso", "naquela final" ou "também".
- **Gostosa de ouvir.** Frase curta, falada em voz alta, sem parênteses nem jargão. Primeira pessoa; em ano, "Neste ano, …".

## Cuidados por tipo de resposta

- **Pessoa real:** obra, carreira, origem e curiosidades públicas. Nada de boato, doença, crime, briga de família ou vida íntima. Se a pessoa está viva, evite fatos que mudam, como "estou casado com".
- **Personagem de ficção** é `pessoa`, mesmo que seja bicho, robô ou boneco. Misture a vida dentro da história com os bastidores (quem criou, quem interpretou, de onde veio a ideia). Não cite o nome da obra ou da franquia se ele entregar na hora.
- **Filme, série, livro e jogo de mesa** são `coisa`. No máximo duas dicas de elenco e uma de direção. Nunca o nome do protagonista se ele entregar. Prefira cena, objeto, bastidor e curiosidade de produção.
- **Digital:** rede social, site, aplicativo, empresa de tecnologia, aparelho, peça de computador e jogo eletrônico. A mesa não é da área: prefira origem do nome, erro famoso, mania e uso do dia a dia a sigla, versão, bolsa e compra de empresa. Recurso, regra e número de usuários mudam rápido: ponha a data.
- **Lugar:** inclui astros (Lua, Marte, Saturno) e lugares fictícios. Não diga o país e a cidade em dicas que juntas ou sozinhas apontem direto; no máximo uma dica de localização clara.
- **Ano:** um retrato do ano, com acontecimentos relevantes e impactantes de áreas diversas (política, guerra, ciência, música, cinema e TV, livros, esporte, costumes, natureza). Ninguém pode precisar entender de um assunto só para acertar.
  - Misture Brasil e mundo, mais ou menos metade cada, e respeite os limites por área da regra 10 do `CARTAS.md`.
  - Pergunte a cada dica: "alguém à mesa já ouviu falar disso?". Nada de fato miúdo para encher. No máximo três nascimentos ou mortes, só de gente muito conhecida.
  - Vale o que começou, terminou, estreou, foi inventado ou descoberto naquele ano, não o que durou vários anos. Cuidado com estreia lá fora e no Brasil, eleição e posse, gravação e lançamento.
  - Não escreva outro ano nem conta que entregue a resposta ("400 anos do descobrimento").
  - As listas de acontecimentos por ano da Wikipédia servem para escolher fatos, mas erram datas: use como fonte a página do próprio acontecimento.

## Fontes

- Toda dica precisa de uma página em que o fato está escrito. Ache o trecho exato. Sem trecho, a dica sai.
- Fato que surpreende, que envolve "primeiro", "único" ou "maior", ou que parece lenda pede atenção dobrada: se as fontes divergem, troque a dica ou escreva "Dizem que…" quando a própria fonte tratar como lenda.
- A Wikipédia erra, e a versão em português erra mais. Já pegamos lá data de batalha, idade de rocha, visita de papa e "primeiro a fazer" errados. Número, data histórica e recorde pedem a conferência numa segunda página.
- Não use como fonte redes sociais, fóruns, sites de citação nem texto gerado por IA.
- Grave em `fontes` o endereço e os números das dicas que ele sustenta.

## Teste final

Para cada carta, responda sim a tudo:

1. Lendo cada dica sozinha, a maioria da mesa ainda **não** acertaria?
2. Juntando quaisquer três dicas fáceis, um grupo brasileiro comum acertaria?
3. As 20 dicas falam de 20 fatos diferentes?
4. Pelo menos seis dicas ensinam algo que um fã talvez não saiba?
5. Cada dica tem trecho de fonte que diz exatamente aquilo?
6. Nenhuma dica traz a resposta, parte dela, tradução ou apelido que entrega?

Peça a outro agente, que não escreveu as cartas, para tentar derrubar cada dica: o trecho prova mesmo? O fato é verdade? Repete outra dica? Entrega sozinha? Na primeira revisão, esse passo achou dezenas de problemas que o autor não viu.

Depois rode `pnpm dados` e corrija o que ele apontar. Se uma resposta não render 20 fatos com fonte, não complete com enchimento: pare e diga qual foi, quantas dicas boas ela rendeu e sugira outra no lugar.
