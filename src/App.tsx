import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { CircleHelp, Moon, RotateCcw, Shuffle, SlidersHorizontal, Sun } from 'lucide-react'
import { CartaView } from '@/components/carta-view'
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
}

const CONFIG_PADRAO: Config = { acoesAtivas: true, quantidadeAcoes: 3 }

export default function App() {
  const [indice, setIndice] = useState<Indice | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(false)
  const [acabou, setAcabou] = useState(false)

  const [categorias, setCategorias] = useGuardado<Categoria[]>('vd:categorias', [...CATEGORIAS])
  const [temasDesligados, setTemasDesligados] = useGuardado<string[]>('vd:temas-desligados', [])
  const [config, setConfig] = useGuardado<Config>('vd:config', CONFIG_PADRAO)
  const [sorteadas, setSorteadas] = useGuardado<string[]>('vd:sorteadas', [])
  const [rodada, setRodada] = useGuardado<Rodada | null>('vd:rodada', null)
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

  const totalNoFiltro = useMemo(
    () =>
      temasAtivos.reduce(
        (soma, tema) => soma + categorias.reduce((s, c) => s + (tema.porCategoria[c] ?? 0), 0),
        0,
      ),
    [temasAtivos, categorias],
  )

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
        .filter(({ carta }) => categorias.includes(carta.categoria) && !jaSaiu.has(carta.id))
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
        respostaVisivel: false,
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e) {
      setErro((e as Error).message)
    } finally {
      setCarregando(false)
    }
  }, [indice, temasAtivos, sorteadas, categorias, config, setSorteadas, setRodada])

  const zerar = () => {
    if (!window.confirm('Zerar as cartas já sorteadas? Todas voltam para o monte.')) return
    setSorteadas([])
    setAcabou(false)
  }

  const alternarCategoria = (categoria: Categoria, ligada: boolean) =>
    setCategorias((atual) =>
      ligada ? [...atual, categoria] : atual.length > 1 ? atual.filter((c) => c !== categoria) : atual,
    )

  const alternarTema = (id: string, ligado: boolean) =>
    setTemasDesligados((atual) => {
      if (ligado) return atual.filter((t) => t !== id)
      const restantes = indice ? indice.temas.filter((t) => !atual.includes(t.id) && t.id !== id) : []
      return restantes.length === 0 ? atual : [...atual, id]
    })

  const nomeTema = indice?.temas.find((t) => t.id === rodada?.temaId)?.nome ?? ''
  const lidas = rodada?.lidas.length ?? 0

  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col px-4 pb-28 sm:px-6">
      <header className="flex items-center justify-between gap-2 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary font-display text-lg font-bold text-primary-foreground shadow-sm">
            20
          </span>
          <div className="leading-tight">
            <h1 className="font-display text-xl font-semibold">Vinte Dicas</h1>
            {indice && (
              <p className="text-xs text-muted-foreground">
                {sorteadas.length} de {indice.total} cartas já saíram
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1">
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

      <main className="flex flex-1 flex-col gap-4">
        {erro && (
          <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm">{erro}</p>
        )}

        {acabou ? (
          <Aviso titulo="O monte acabou">
            Todas as cartas desses filtros já saíram. Zere as sorteadas ou ligue mais temas nos filtros.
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
            onAlternarResposta={() => setRodada({ ...rodada, respostaVisivel: !rodada.respostaVisivel })}
            onAlternarLida={(posicao) =>
              setRodada({
                ...rodada,
                lidas: rodada.lidas.includes(posicao)
                  ? rodada.lidas.filter((p) => p !== posicao)
                  : [...rodada.lidas, posicao],
              })
            }
          />
        ) : (
          <Aviso titulo="Pronto para a primeira carta?">
            Sorteie uma carta e leia a categoria para a mesa. Cada jogador pede um número de 1 a 20, e você lê
            a dica. Toque na dica para marcá-la como lida.
          </Aviso>
        )}
      </main>

      <footer className="fixed inset-x-0 bottom-0 border-t bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <p className="text-sm text-muted-foreground tabular-nums">
            {rodada && cartaAtual ? `${lidas} de 20 dicas lidas` : `${totalNoFiltro} cartas no monte`}
          </p>
          <Button size="lg" onClick={sortear} disabled={!indice || carregando}>
            <Shuffle className={cn(carregando && 'animate-spin')} />
            {rodada ? 'Nova carta' : 'Sortear carta'}
          </Button>
        </div>
      </footer>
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
          <li>Quem lê sorteia uma carta aqui e fala a categoria: pessoa, coisa, lugar ou ano.</li>
          <li>Na sua vez, cada jogador pede um número de 1 a 20. Leia a dica e toque nela para marcar.</li>
          <li>As casas amarelas são ações para o tabuleiro, como perder a vez ou andar casas.</li>
          <li>Quem acertar a resposta anda no tabuleiro pelas regras do seu jogo.</li>
          <li>Cartas que já saíram não se repetem neste aparelho até você zerar nos filtros.</li>
        </ol>
      </SheetContent>
    </Sheet>
  )
}
