import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Toggle } from '@/components/ui/toggle'
import { INFO_CATEGORIA } from '@/lib/categorias'
import { carregarTema } from '@/lib/dados'
import { normalizar } from '@/lib/texto'
import { CATEGORIAS, type Carta, type Categoria, type Indice } from '@/lib/tipos'
import { cn } from '@/lib/utils'

export type Desativadas = Record<string, { t: string; c: Categoria }>

interface ItemLista {
  carta: Carta
  temaId: string
  temaNome: string
  busca: string
}

type Situacao = 'todas' | 'ativas' | 'desativadas'

interface Props {
  indice: Indice
  desativadas: Desativadas
  onMudar: (itens: { carta: Carta; temaId: string }[], ativa: boolean) => void
}

export function ListaCartas({ indice, desativadas, onMudar }: Props) {
  const [itens, setItens] = useState<ItemLista[] | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [busca, setBusca] = useState('')
  const [temas, setTemas] = useState<string[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [situacao, setSituacao] = useState<Situacao>('todas')
  const [aberta, setAberta] = useState<string | null>(null)

  useEffect(() => {
    Promise.all(
      indice.temas.map(async (tema) =>
        (await carregarTema(tema.arquivo)).map((carta) => ({
          carta,
          temaId: tema.id,
          temaNome: tema.nome,
          busca: normalizar([carta.resposta, tema.nome, ...(carta.etiquetas ?? [])].join(' ')),
        })),
      ),
    )
      .then((listas) =>
        setItens(listas.flat().sort((a, b) => a.carta.resposta.localeCompare(b.carta.resposta, 'pt-BR'))),
      )
      .catch((e: Error) => setErro(e.message))
  }, [indice])

  const filtradas = useMemo(() => {
    if (!itens) return []
    const termos = normalizar(busca).split(/\s+/).filter(Boolean)
    return itens.filter((item) => {
      if (temas.length && !temas.includes(item.temaId)) return false
      if (categorias.length && !categorias.includes(item.carta.categoria)) return false
      const desativada = item.carta.id in desativadas
      if (situacao === 'ativas' && desativada) return false
      if (situacao === 'desativadas' && !desativada) return false
      return termos.every((termo) => item.busca.includes(termo))
    })
  }, [itens, busca, temas, categorias, situacao, desativadas])

  const totalDesativadas = Object.keys(desativadas).length
  const temFiltro = busca !== '' || temas.length > 0 || categorias.length > 0 || situacao !== 'todas'
  const ativasNaLista = filtradas.filter((i) => !(i.carta.id in desativadas)).length

  const limpar = () => {
    setBusca('')
    setTemas([])
    setCategorias([])
    setSituacao('todas')
  }

  const alternar = <T,>(lista: T[], valor: T, ligado: boolean) =>
    ligado ? [...lista, valor] : lista.filter((v) => v !== valor)

  return (
    <section className="flex flex-col gap-3">
      <div className="sticky top-0 z-10 -mx-4 flex flex-col gap-3 bg-background/95 px-4 pt-1 pb-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por resposta, tema ou etiqueta"
            aria-label="Buscar cartas"
            className="h-12 rounded-xl bg-card pl-11 text-base shadow-sm [&::-webkit-search-cancel-button]:hidden"
          />
          {busca && (
            <button
              type="button"
              onClick={() => setBusca('')}
              aria-label="Limpar busca"
              className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          {CATEGORIAS.map((categoria) => {
            const info = INFO_CATEGORIA[categoria]
            const Icone = info.icone
            return (
              <Toggle
                key={categoria}
                variant="outline"
                size="sm"
                className="shrink-0"
                pressed={categorias.includes(categoria)}
                onPressedChange={(ligada) => setCategorias((atual) => alternar(atual, categoria, ligada))}
              >
                <Icone />
                {info.nome}
              </Toggle>
            )
          })}
          <span className="mx-1 w-px shrink-0 self-stretch bg-border" aria-hidden />
          {indice.temas.map((tema) => (
            <Toggle
              key={tema.id}
              variant="outline"
              size="sm"
              className="shrink-0"
              pressed={temas.includes(tema.id)}
              onPressedChange={(ligado) => setTemas((atual) => alternar(atual, tema.id, ligado))}
            >
              {tema.nome}
            </Toggle>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex rounded-lg border bg-card p-0.5 text-sm" role="radiogroup" aria-label="Mostrar">
            {(['todas', 'ativas', 'desativadas'] as const).map((opcao) => (
              <button
                key={opcao}
                type="button"
                role="radio"
                aria-checked={situacao === opcao}
                onClick={() => setSituacao(opcao)}
                className={cn(
                  'cursor-pointer rounded-md px-2.5 py-1 capitalize transition-colors',
                  situacao === opcao ? 'bg-secondary font-medium text-foreground' : 'text-muted-foreground',
                )}
              >
                {opcao}
                {opcao === 'desativadas' && totalDesativadas > 0 && ` (${totalDesativadas})`}
              </button>
            ))}
          </div>
          {temFiltro && (
            <Button variant="ghost" size="sm" onClick={limpar}>
              Limpar filtros
            </Button>
          )}
        </div>

        {itens && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <p className="text-muted-foreground tabular-nums">
              {filtradas.length} {filtradas.length === 1 ? 'carta' : 'cartas'}, {ativasNaLista} na rotação
            </p>
            {filtradas.length > 0 && (
              <div className="flex gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={ativasNaLista === filtradas.length}
                  onClick={() => onMudar(filtradas, true)}
                >
                  Ativar {temFiltro ? 'estas' : 'todas'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={ativasNaLista === 0}
                  onClick={() => {
                    if (
                      filtradas.length > 10 &&
                      !window.confirm(`Tirar ${ativasNaLista} cartas da rotação do sorteio?`)
                    )
                      return
                    onMudar(filtradas, false)
                  }}
                >
                  Desativar {temFiltro ? 'estas' : 'todas'}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {erro && (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm">{erro}</p>
      )}
      {!itens && !erro && <p className="py-10 text-center text-sm text-muted-foreground">Carregando cartas…</p>}
      {itens && filtradas.length === 0 && (
        <p className="py-10 text-center text-sm text-muted-foreground">Nenhuma carta com esses filtros.</p>
      )}

      <ul className="flex flex-col gap-2">
        {filtradas.map(({ carta, temaId, temaNome }) => {
          const info = INFO_CATEGORIA[carta.categoria]
          const Icone = info.icone
          const ativa = !(carta.id in desativadas)
          const expandida = aberta === carta.id
          return (
            <li
              key={carta.id}
              className={cn('rounded-xl border bg-card', !ativa && 'border-dashed')}
            >
              <div
                className={cn(
                  'flex items-center gap-3 py-2 pr-3 pl-2 transition-opacity',
                  !ativa && 'opacity-55',
                )}
              >
                <button
                  type="button"
                  onClick={() => setAberta(expandida ? null : carta.id)}
                  aria-expanded={expandida}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg p-1 text-left focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <span
                    className={cn(
                      'flex size-9 shrink-0 items-center justify-center rounded-lg text-white',
                      info.fundo,
                    )}
                  >
                    <Icone className="size-4.5" aria-hidden />
                    <span className="sr-only">{info.nome}</span>
                  </span>
                  <span className="min-w-0">
                    <span className={cn('block truncate font-medium', !ativa && 'line-through decoration-1')}>
                      {carta.resposta}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {info.nome} · {temaNome}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn(
                      'ml-auto size-4 shrink-0 text-muted-foreground transition-transform',
                      expandida && 'rotate-180',
                    )}
                    aria-hidden
                  />
                </button>
                <Switch
                  checked={ativa}
                  onCheckedChange={(ligada) => onMudar([{ carta, temaId }], ligada)}
                  aria-label={ativa ? `Tirar ${carta.resposta} da rotação` : `Voltar ${carta.resposta} para a rotação`}
                />
              </div>
              {expandida && (
                <ol className="grid gap-x-6 gap-y-1.5 border-t border-dashed px-4 py-3 text-sm sm:grid-cols-2">
                  {carta.dicas.map((dica, i) => (
                    <li key={i} className="flex gap-2">
                      <span className={cn('w-5 shrink-0 text-right font-semibold tabular-nums', info.cor)}>
                        {i + 1}
                      </span>
                      <span className="leading-snug">{dica}</span>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
