import type { LucideIcon } from 'lucide-react'
import { ArrowBigLeft, ArrowBigRight, Ban, Sparkles } from 'lucide-react'

export interface Acao {
  texto: string
  icone: LucideIcon
}

export const ACOES: Acao[] = [
  { texto: 'Perde a vez', icone: Ban },
  { texto: 'Avance 1 casa', icone: ArrowBigRight },
  { texto: 'Avance 2 casas', icone: ArrowBigRight },
  { texto: 'Volte 1 casa', icone: ArrowBigLeft },
  { texto: 'Volte 2 casas', icone: ArrowBigLeft },
  { texto: 'Palpite extra: pode chutar a resposta em qualquer momento', icone: Sparkles },
]

export function sortearAcoes(quantidade: number): Record<number, number> {
  const posicoes = Array.from({ length: 20 }, (_, i) => i)
  embaralhar(posicoes)
  const resultado: Record<number, number> = {}
  for (const posicao of posicoes.slice(0, quantidade)) {
    resultado[posicao] = Math.floor(Math.random() * ACOES.length)
  }
  return resultado
}

export function embaralhar<T>(lista: T[]): T[] {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[lista[i], lista[j]] = [lista[j], lista[i]]
  }
  return lista
}
