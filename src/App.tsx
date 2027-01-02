import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { CircleHelp, LayoutList, Moon, RotateCcw, Shuffle, SlidersHorizontal, Sun } from 'lucide-react'
import { CartaView } from '@/components/carta-view'
import { ListaCartas, type Desativadas } from '@/components/lista-cartas'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Toggle } from '@/components/ui/toggle'
import { sortearAcoes } from '@/lib/acoes'
import { INFO_CATEGORIA } from '@/lib/categorias'
import { carregarIndice, carregarTema } from '@/lib/dados'
import { CATEGORIAS, type Carta, type Categoria, type Indice, type Rodada } from '@/lib/tipos'
import { useGuardado } from '@/lib/usar-guardado'
import { cn } from '@/lib/utils'

interface Config {
  acoesAtivas: boolean
  quantidadeAcoes: number
  /** Quem lê costuma querer ver a resposta: a escolha vale para as próximas cartas. */
  mostrarResposta?: boolean
}

const CONFIG_PADRAO: Config = { acoesAtivas: true, quantidadeAcoes: 3, mostrarResposta: false }

type Modo = 'sortear' | 'cartas'

export default function App() {
  const [indice, setIndice] = useState<Indice | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(false)
  const [acabou, setAcabou] = useState(false)

  // Guarda as desligadas, não as ligadas: assim uma categoria nova já aparece para quem tem filtro salvo.
  const [categoriasDesligadas, setCategoriasDesligadas] = useGuardado<Categoria[]>('vd:categorias-desligadas', [])
  const categorias = useMemo(() => CATEGORIAS.filter((c) => !categoriasDesligadas.includes(c)), [categoriasDesligadas])
  const [temasDesligados, setTemasDesligados] = useGuardado<string[]>('vd:temas-desligados', [])
  const [config, setConfig] = useGuardado<Config>('vd:config', CONFIG_PADRAO)
  const [sorteadas, setSorteadas] = useGuardado<string[]>('vd:sorteadas', [])
  const [rodada, setRodada] = useGuardado<Rodada | null>('vd:rodada', null)
  const [desativadas, setDesativadas] = useGuardado<Desativadas>('vd:desativadas', {})
  const [modo, setModo] = useGuardado<Modo>('vd:modo', 'sortear')
  const [escuro, setEscuro] = useGuardado<boolean>(
    'vd:escuro',
    window.matchMedia('(prefers-color-scheme: dark)').matches,
  )
  const [cartaAtual, setCartaAtual] = useState<Carta | null>(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', escuro)
  }, [escuro])

  useEffect(() => {
    carregarIndice()
      .then(setIndice)
      .catch((e: Error) => setErro(e.message))
  }, [])

  // Volta a mostrar a carta da rodada salva depois de recarregar a página.
  useEffect(() => {
    if (!indice || !rodada || cartaAtual?.id === rodada.cartaId) return
    const tema = indice.temas.find((t) => t.id === rodada.temaId)
    if (!tema) return
    carregarTema(tema.arquivo)
      .then((cartas) => setCartaAtual(cartas.find((c) => c.id === rodada.cartaId) ?? null))
      .catch((e: Error) => setErro(e.message))
  }, [indice, rodada, cartaAtual])

  const temasAtivos = useMemo(
    () => indice?.temas.filter((t) => !temasDesligados.includes(t.id)) ?? [],
    [indice, temasDesligados],
  )

  const totalNoFiltro = useMemo(() => {
    const total = temasAtivos.reduce(
      (soma, tema) => soma + categorias.reduce((s, c) => s + (tema.porCategoria[c] ?? 0), 0),
      0,
    )
    const ids = new Set(temasAtivos.map((t) => t.id))
    const fora = Object.values(desativadas).filter((d) => ids.has(d.t) && categorias.includes(d.c)).length
    return total - fora
  }, [temasAtivos, categorias, desativadas])

  const sortear = useCallback(async () => {
    if (!indice) return
    setCarregando(true)
    setErro(null)
    try {
      const listas = await Promise.all(
        temasAtivos.map(async (tema) =>
          (await carregarTema(tema.arquivo)).map((carta) => ({ carta, temaId: tema.id })),
        ),
      )
      const jaSaiu = new Set(sorteadas)
      const monte = listas
        .flat()
        .filter(
          ({ carta }) =>
            categorias.includes(carta.categoria) && !jaSaiu.has(carta.id) && !(carta.id in desativadas),
        )
      if (monte.length === 0) {
        setAcabou(true)
        return
      }
      setAcabou(false)
      const { carta, temaId } = monte[Math.floor(Math.random() * monte.length)]
      setSorteadas((atual) => [...atual, carta.id])
      setCartaAtual(carta)
      setRodada({
        cartaId: carta.id,
        temaId,
        acoes: config.acoesAtivas ? sortearAcoes(config.quantidadeAcoes) : {},
        lidas: [],
        respostaVisivel: config.mostrarResposta ?? false,
      })
      const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.scrollTo({ top: 0, behavior: reduzir ? 'auto' : 'smooth' })
    } catch (e) {
      setErro((e as Error).message)
    } finally {
      setCarregando(false)
    }
  }, [indice, temasAtivos, sorteadas, categorias, desativadas, config, setSorteadas, setRodada])

  const zerar = () => {
    if (!window.confirm('Zerar as cartas já sorteadas? Todas voltam para o monte.')) return
    setSorteadas([])
    setAcabou(false)
  }

  const mudarDesativadas = (itens: { carta: Carta; temaId: string }[], ativa: boolean) =>
    setDesativadas((atual) => {
      const novo = { ...atual }
      for (const { carta, temaId } of itens) {
        if (ativa) delete novo[carta.id]
        else novo[carta.id] = { t: temaId, c: carta.categoria }
      }
      return novo
    })

  const alternarCategoria = (categoria: Categoria, ligada: boolean) =>
    setCategoriasDesligadas((atual) => {
      if (ligada) return atual.filter((c) => c !== categoria)
      return atual.length >= CATEGORIAS.length - 1 ? atual : [...atual, categoria]
    })

  const alternarTema = (id: string, ligado: boolean) =>
    setTemasDesligados((atual) => {
      if (ligado) return atual.filter((t) => t !== id)
      const restantes = indice ? indice.temas.filter((t) => !atual.includes(t.id) && t.id !== id) : []
      return restantes.length === 0 ? atual : [...atual, id]
    })

  const nomeTema = indice?.temas.find((t) => t.id === rodada?.temaId)?.nome ?? ''
  const lidas = rodada?.lidas.length ?? 0

  return (
    <div className={cn('mx-auto flex min-h-dvh max-w-3xl flex-col px-4 sm:px-6', modo === 'sortear' ? 'pb-28' : 'pb-10')}>
      <header className="flex items-center justify-between gap-2 py-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary font-display text-lg font-bold text-primary-foreground shadow-sm">
            20
          </span>
          <div className="min-w-0 leading-tight">
            <h1 className="font-display text-xl font-semibold">Vinte Dicas</h1>
            {indice && (
              <p className="truncate text-xs text-muted-foreground">
                {sorteadas.length} de {indice.total} cartas já saíram
              </p>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <ComoJogar />
          <Button
            variant="ghost"
            size="icon"
            aria-label={escuro ? 'Usar tema claro' : 'Usar tema escuro'}
            onClick={() => setEscuro(!escuro)}
          >
            {escuro ? <Sun /> : <Moon />}
          </Button>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm">
                <SlidersHorizontal />
                Filtros
              </Button>
            </SheetTrigger>
            <SheetContent className="overflow-y-auto">
              <SheetHeader>
                <SheetTitle>Filtros e ajustes</SheetTitle>
                <SheetDescription>
                  {totalNoFiltro} cartas com esses filtros. Vale a partir da próxima carta.
                </SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-7 px-4 pb-8">
                <section className="flex flex-col gap-3">
                  <h2 className="text-sm font-semibold">Categorias</h2>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIAS.map((categoria) => {
                      const info = INFO_CATEGORIA[categoria]
                      const Icone = info.icone
                      const total = temasAtivos.reduce((s, t) => s + (t.porCategoria[categoria] ?? 0), 0)
                      return (
                        <Toggle
                          key={categoria}
                          variant="outline"
                          pressed={categorias.includes(categoria)}
                          onPressedChange={(ligada) => alternarCategoria(categoria, ligada)}
                        >
                          <Icone />
                          {info.nome}
                          <span className="text-xs opacity-70">{total}</span>
                        </Toggle>
                      )
                    })}
                  </div>
                </section>

                <section className="flex flex-col gap-3">
                  <h2 className="text-sm font-semibold">Temas</h2>
                  <div className="flex flex-wrap gap-2">
                    {indice?.temas.map((tema) => (
                      <Toggle
                        key={tema.id}
                        variant="outline"
                        size="sm"
                        pressed={!temasDesligados.includes(tema.id)}
                        onPressedChange={(ligado) => alternarTema(tema.id, ligado)}
                      >
                        {tema.nome}
                        <span className="text-xs opacity-70">{tema.total}</span>
                      </Toggle>
                    ))}
                  </div>
                </section>

                <section className="flex flex-col gap-3">
                  <Label className="justify-between">
                    <span className="flex flex-col gap-1">
                      <span className="font-semibold">Casas de ação</span>
                      <span className="text-xs font-normal text-muted-foreground">
                        Algumas dicas viram “perde a vez”, “avance” ou “volte”.
                      </span>
                    </span>
                    <Switch
                      checked={config.acoesAtivas}
                      onCheckedChange={(acoesAtivas) => setConfig({ ...config, acoesAtivas })}
                    />
                  </Label>
                  {config.acoesAtivas && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">Quantas por carta</span>
                      {[1, 2, 3, 4].map((n) => (
                        <Toggle
                          key={n}
                          variant="outline"
                          size="sm"
                          className="w-9 px-0"
                          pressed={config.quantidadeAcoes === n}
                          onPressedChange={() => setConfig({ ...config, quantidadeAcoes: n })}
                        >
                          {n}
                        </Toggle>
                      ))}
                    </div>
                  )}
                </section>

                <section className="flex flex-col gap-2">
                  <h2 className="text-sm font-semibold">Cartas já sorteadas</h2>
                  <p className="text-xs text-muted-foreground">
                    Elas não voltam a sair neste aparelho até você zerar.
                  </p>
                  <Button variant="outline" className="self-start" onClick={zerar}>
                    <RotateCcw />
                    Zerar ({sorteadas.length})
                  </Button>
                </section>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <nav className="mb-4 grid grid-cols-2 rounded-xl border bg-card p-1" aria-label="Modo">
        {(
          [
            ['sortear', 'Sortear', Shuffle],
            ['cartas', 'Cartas', LayoutList],
          ] as const
        ).map(([valor, nome, Icone]) => (
          <button
            key={valor}
            type="button"
            aria-current={modo === valor ? 'page' : undefined}
            onClick={() => setModo(valor)}
            className={cn(
              'flex cursor-pointer items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
              modo === valor
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Icone className="size-4" aria-hidden />
            {nome}
          </button>
        ))}
      </nav>

      <main className="flex flex-1 flex-col gap-4">
        {erro && (
          <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm">{erro}</p>
        )}

        {modo === 'cartas' ? (
          indice && <ListaCartas indice={indice} desativadas={desativadas} onMudar={mudarDesativadas} />
        ) : acabou ? (
          <Aviso titulo="O monte acabou">
            Todas as cartas desses filtros já saíram ou estão desativadas. Zere as sorteadas, ligue mais temas nos filtros ou reative cartas no modo Cartas.
            <Button variant="outline" className="mt-4" onClick={zerar}>
              <RotateCcw />
              Zerar sorteadas
            </Button>
          </Aviso>
        ) : cartaAtual && rodada && cartaAtual.id === rodada.cartaId ? (
          <CartaView
            carta={cartaAtual}
            rodada={rodada}
            nomeTema={nomeTema}
            onAlternarResposta={() => {
              const respostaVisivel = !rodada.respostaVisivel
              setRodada({ ...rodada, respostaVisivel })
              setConfig({ ...config, mostrarResposta: respostaVisivel })
            }}
            onAlternarLida={(posicao) =>
              setRodada({
                ...rodada,
                lidas: rodada.lidas.includes(posicao)
                  ? rodada.lidas.filter((p) => p !== posicao)
                  : [...rodada.lidas, posicao],
              })
            }
          />
        ) : rodada && !erro ? (
          <p className="py-16 text-center text-sm text-muted-foreground">Carregando a carta…</p>
        ) : (
          <Aviso titulo="Pronto para a primeira carta?">
            Sorteie uma carta e leia a categoria para a mesa. Cada jogador pede um número de 1 a 20, e você lê
            a dica. Toque na dica para marcá-la como lida.
          </Aviso>
        )}
      </main>

      {modo === 'sortear' && (
      <footer className="fixed inset-x-0 bottom-0 border-t bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
          <p className="text-sm text-muted-foreground tabular-nums">
            {rodada && cartaAtual ? `${lidas} de 20 dicas lidas` : `${totalNoFiltro} cartas no monte`}
          </p>
          <Button size="lg" onClick={sortear} disabled={!indice || carregando}>
            <Shuffle className={cn(carregando && 'animate-spin')} />
            {rodada ? 'Nova carta' : 'Sortear carta'}
          </Button>
        </div>
      </footer>
      )}
    </div>
  )
}

function Aviso({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card/60 px-6 py-14 text-center">
      <h2 className="font-display text-2xl font-semibold">{titulo}</h2>
      <div className="mt-2 flex max-w-md flex-col items-center text-sm text-muted-foreground">{children}</div>
    </div>
  )
}

function ComoJogar() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Como jogar">
          <CircleHelp />
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom">
        <SheetHeader>
          <SheetTitle>Como jogar</SheetTitle>
          <SheetDescription>Feito para usar junto com um jogo de tabuleiro físico de adivinhar por dicas.</SheetDescription>
        </SheetHeader>
        <ol className="mx-auto flex max-w-xl list-decimal flex-col gap-2 px-8 pb-8 text-sm">
          <li>Quem lê sorteia uma carta aqui e fala a categoria: pessoa, coisa, lugar, ano ou digital.</li>
          <li>Na sua vez, cada jogador pede um número de 1 a 20. Leia a dica e toque nela para marcar.</li>
          <li>As casas amarelas são ações para o tabuleiro, como perder a vez ou andar casas.</li>
          <li>Quem acertar a resposta anda no tabuleiro pelas regras do seu jogo.</li>
          <li>Cartas que já saíram não se repetem neste aparelho até você zerar nos filtros.</li>
          <li>No modo Cartas você pesquisa todas as cartas e desativa as que não quer no sorteio.</li>
          <li>Se você deixar a resposta à mostra, as próximas cartas já vêm com ela aparecendo.</li>
        </ol>
      </SheetContent>
    </Sheet>
  )
}
