# Vinte Dicas

Site que sorteia cartas de 20 dicas para jogar junto com um jogo de tabuleiro físico de adivinhação. Quem lê sorteia a carta no celular, fala a categoria (pessoa, coisa, lugar, ano ou digital), e cada jogador pede um número de 1 a 20 para ouvir a dica.

- Cartas inéditas, separadas por tema e carregadas só quando o tema está ligado.
- Filtros por categoria e tema.
- Casas de ação opcionais (perde a vez, avance, volte, palpite extra), sorteadas em cada carta.
- As cartas que já saíram não se repetem no mesmo aparelho até você zerar.
- Tudo roda no navegador, sem servidor.

## Rodar

```bash
pnpm install
pnpm dev
```

## Cartas

As cartas ficam em `public/data/temas/`, um arquivo por tema. Depois de mexer nelas, rode `pnpm dados` para conferir as regras e atualizar o índice. O formato e as regras de escrita estão em [CARTAS.md](CARTAS.md).

## Stack

Vite, React, TypeScript, Tailwind CSS e componentes no estilo shadcn/ui. Publicado no GitHub Pages pelo workflow em `.github/workflows/deploy.yml`.
