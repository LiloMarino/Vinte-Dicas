import type { LucideIcon } from 'lucide-react'
import { Box, CalendarDays, MapPin, UserRound } from 'lucide-react'
import type { Categoria } from './tipos'

export const INFO_CATEGORIA: Record<
  Categoria,
  { nome: string; frase: string; icone: LucideIcon; cor: string; fundo: string }
> = {
  pessoa: {
    nome: 'Pessoa',
    frase: 'Sou uma pessoa',
    icone: UserRound,
    cor: 'text-cat-pessoa',
    fundo: 'bg-cat-pessoa',
  },
  coisa: { nome: 'Coisa', frase: 'Sou uma coisa', icone: Box, cor: 'text-cat-coisa', fundo: 'bg-cat-coisa' },
  lugar: { nome: 'Lugar', frase: 'Sou um lugar', icone: MapPin, cor: 'text-cat-lugar', fundo: 'bg-cat-lugar' },
  ano: { nome: 'Ano', frase: 'Sou um ano', icone: CalendarDays, cor: 'text-cat-ano', fundo: 'bg-cat-ano' },
}
