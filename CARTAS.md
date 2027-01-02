# Como escrever cartas

Este arquivo tem o formato e as regras. O passo a passo para criar cartas boas está no [PROMPT-CARTAS.md](PROMPT-CARTAS.md).

Cada tema é um arquivo em `public/data/temas/<tema>.json`. O índice (`public/data/indice.json`) é gerado por `pnpm dados`, que também confere as regras abaixo. O build falha se alguma carta quebrar a regra ou se o índice estiver velho.

## Formato

```json
{
  "tema": "geografia",
  "nome": "Geografia",
  "cartas": [
    {
      "id": "geografia-monte-everest",
      "categoria": "lugar",
      "resposta": "Monte Everest",
      "dicas": ["…20 dicas…"],
      "etiquetas": ["ásia", "natureza"],
      "fontes": [
        { "url": "https://pt.wikipedia.org/wiki/Monte_Everest", "dicas": [1, 2, 5] }
      ]
    }
  ]
}
```

- `categoria`: `pessoa`, `coisa`, `lugar`, `ano` ou `digital`. Personagem de ficção é `pessoa`; filme, série, livro e jogo de mesa são `coisa`; rede social, site, aplicativo, empresa de tecnologia, aparelho, peça de computador e jogo eletrônico são `digital` (a pessoa da área continua `pessoa`, e o lugar, `lugar`); astro (Lua, Marte, Saturno) e lugar fictício são `lugar`.
- `id`: `<tema>-<resposta-sem-acento>`, só letras minúsculas, números e hífen. Não pode repetir entre temas.
- `etiquetas`: opcional, para filtros futuros.
- `fontes`: obrigatório. Cada item tem o endereço da página e os números (1 a 20) das dicas que ela confirma. As 20 dicas precisam estar cobertas. O site ignora este campo.
- `areas` e `brasil`: obrigatórios nas cartas de ano (veja a regra 10). `areas` diz de que assunto é cada dica (`{"politica": [1, 7], "musica": [2]}`) e `brasil` lista os números das dicas sobre o Brasil (`[1, 4, 9]`). O site ignora os dois.
- Se a resposta precisar de explicação, use parênteses: `"Titanic (o filme)"`. O texto entre parênteses não é conferido nas dicas.
- Para um tema novo, basta criar o arquivo e rodar `pnpm dados`. O site carrega cada tema só quando ele está ligado nos filtros.

## Regras das dicas

1. Exatamente 20 dicas, cada uma com um fato diferente. Repetir o fato com outras palavras não vale.
2. Nenhuma dica escreve a resposta nem parte dela (o `pnpm dados` barra isso). Também evite sinônimo óbvio, tradução ou apelido famoso que entregue na hora.
3. Os jogadores pedem números em qualquer ordem, então a dificuldade fica misturada: umas 6 difíceis, 8 médias e 6 fáceis, espalhadas. Nenhuma sozinha deve entregar de cara.
4. Escreva em primeira pessoa, como se a resposta falasse: "Nasci em…", "Fico na…", "Sou feito de…". Para ano: "Neste ano…".
5. Só fatos verificados na web, com a fonte em `fontes`. Fato sem fonte sai. Prefira fatos estáveis a números que mudam (população, recordes vigentes); o que pode mudar leva a data ou vai para o passado.
6. Uma ideia por dica, no máximo 140 caracteres.
7. Escolha respostas que um grupo brasileiro comum tenha chance de conhecer. Fora das cartas de ano, não há cota de dica sobre o Brasil: o fato brasileiro entra só quando é marcante.
8. Nenhuma resposta se repete, nem em temas diferentes (o `pnpm dados` barra isso).
9. Cartas inéditas: nada copiado de cartas de jogos publicados.
10. Carta de ano é um retrato do ano: acontecimentos relevantes e impactantes de áreas diversas, nunca de um assunto só. Áreas: `politica`, `guerra`, `ciencia` (e tecnologia), `musica`, `telas` (cinema, TV e games), `letras` (livros, teatro e arte), `esporte`, `sociedade` (costumes, empresas, produtos, religião e obras) e `natureza` (desastres, clima e exploração). O `pnpm dados` barra a carta que fugir disto:
    - **De 1900 em diante:** no mínimo 6 áreas, no máximo 4 dicas de cada (política, até 5) e de 7 a 12 dicas sobre o Brasil.
    - **Antes de 1900:** no mínimo 4 áreas e no máximo 6 dicas de cada. De 1500 em diante, pelo menos uma dica do Brasil.
