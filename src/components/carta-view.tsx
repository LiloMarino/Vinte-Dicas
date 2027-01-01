import { Eye, EyeOff } from 'lucide-react'
import { ACOES } from '@/lib/acoes'
import { INFO_CATEGORIA } from '@/lib/categorias'
import type { Carta, Rodada } from '@/lib/tipos'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface Props {
  carta: Carta
  rodada: Rodada
  nomeTema: string
  onAlternarLida: (posicao: number) => void
  onAlternarResposta: () => void
}

export function CartaView({ carta, rodada, nomeTema, onAlternarLida, onAlternarResposta }: Props) {
  const info = INFO_CATEGORIA[carta.categoria]
  const Icone = info.icone

  return (
    <article className="overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-[0_1px_0_0_var(--border),0_18px_40px_-24px_rgb(0_0_0/0.45)]">
      <header className={cn('flex items-center justify-between gap-3 px-5 py-3 text-white', info.fundo)}>
        <div className="flex items-center gap-2">
          <Icone className="size-5" aria-hidden />
          <span className="font-display text-lg font-semibold tracking-wide uppercase">{info.frase}</span>
        </div>
        <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-medium">{nomeTema}</span>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed px-5 py-4">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">Resposta</p>
          {rodada.respostaVisivel ? (
            <p className="font-display text-2xl leading-tight font-semibold text-balance sm:text-3xl">
              {carta.resposta}
            </p>
          ) : (
            <p className="font-display text-2xl tracking-[0.3em] text-muted-foreground select-none sm:text-3xl">
              ••••••
            </p>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={onAlternarResposta}>
          {rodada.respostaVisivel ? <EyeOff /> : <Eye />}
          {rodada.respostaVisivel ? 'Esconder' : 'Ver resposta'}
        </Button>
      </div>

      <ol className="grid gap-x-6 gap-y-1 p-3 sm:grid-cols-2 sm:p-4">
        {carta.dicas.map((dica, posicao) => {
          const indiceAcao = rodada.acoes[posicao]
          const acao = indiceAcao === undefined ? undefined : ACOES[indiceAcao]
          const lida = rodada.lidas.includes(posicao)
          const IconeAcao = acao?.icone
          return (
            <li key={posicao}>
              <button
                type="button"
                onClick={() => onAlternarLida(posicao)}
                aria-pressed={lida}
                className={cn(
                  'group flex w-full cursor-pointer items-start gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-muted/70 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                  acao && 'bg-acao/25 hover:bg-acao/40',
                  lida && 'opacity-45',
                )}
              >
                <span
                  className={cn(
                    'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold tabular-nums transition-colors',
                    acao ? 'border-acao bg-acao text-acao-foreground' : 'border-current',
                    !acao && (lida ? cn(info.fundo, 'border-transparent text-white') : info.cor),
                  )}
                >
                  {posicao + 1}
                </span>
                <span className={cn('pt-0.5 text-[0.95rem] leading-snug', lida && 'line-through decoration-1')}>
                  {acao && IconeAcao ? (
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <IconeAcao className="size-4" aria-hidden />
                      {acao.texto}
                    </span>
                  ) : (
                    dica
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </article>
  )
}
