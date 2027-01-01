# Como escrever cartas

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
      "etiquetas": ["ásia", "natureza"]
    }
  ]
}
```

- `categoria`: `pessoa`, `coisa`, `lugar` ou `ano`.
- `id`: `<tema>-<resposta-sem-acento>`, só letras minúsculas, números e hífen. Não pode repetir entre temas.
- `etiquetas`: opcional, para filtros futuros.
- Se a resposta precisar de explicação, use parênteses: `"Titanic (o filme)"`. O texto entre parênteses não é conferido nas dicas.
- Para um tema novo, basta criar o arquivo e rodar `pnpm dados`. O site carrega cada tema só quando ele está ligado nos filtros.

## Regras das dicas

1. Exatamente 20 dicas, todas diferentes.
2. Nenhuma dica escreve a resposta nem parte dela (o `pnpm dados` barra isso). Também evite sinônimo óbvio, tradução ou apelido famoso que entregue na hora.
3. Os jogadores pedem números em qualquer ordem, então a dificuldade fica misturada: umas 6 difíceis, 8 médias e 6 fáceis, espalhadas. Nenhuma sozinha deve entregar de cara.
4. Escreva em primeira pessoa, como se a resposta falasse: "Nasci em…", "Fico na…", "Sou feito de…". Para ano: "Neste ano…".
5. Só fatos que você tem certeza. Na dúvida sobre uma data, número ou recorde, troque a dica por outra. Prefira fatos estáveis a números que mudam (população, recordes vigentes).
6. Uma ideia por dica, no máximo 140 caracteres.
7. Escolha respostas que um grupo brasileiro comum tenha chance de conhecer.
8. Cartas inéditas: nada copiado de cartas de jogos publicados.
