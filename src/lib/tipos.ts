export const CATEGORIAS = ['pessoa', 'coisa', 'lugar', 'ano', 'digital'] as const
export type Categoria = (typeof CATEGORIAS)[number]

export interface Carta {
  id: string
  categoria: Categoria
  resposta: string
  dicas: string[]
  etiquetas?: string[]
}

export interface ArquivoTema {
  tema: string
  nome: string
  cartas: Carta[]
}

export interface TemaIndice {
  id: string
  nome: string
  arquivo: string
  total: number
  porCategoria: Record<Categoria, number>
}

export interface Indice {
  versao: number
  total: number
  temas: TemaIndice[]
}

/** Uma carta sorteada, com as ações já espalhadas nas casas. */
export interface Rodada {
  cartaId: string
  temaId: string
  /** posição (0 a 19) → índice em ACOES */
  acoes: Record<number, number>
  lidas: number[]
  respostaVisivel: boolean
}
