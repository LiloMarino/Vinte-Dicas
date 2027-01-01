import type { ArquivoTema, Carta, Indice } from './tipos'

const base = import.meta.env.BASE_URL

let indicePromise: Promise<Indice> | null = null
const temas = new Map<string, Promise<Carta[]>>()

async function buscarJson<T>(caminho: string): Promise<T> {
  const resposta = await fetch(`${base}data/${caminho}`)
  if (!resposta.ok) throw new Error(`Não consegui carregar ${caminho} (${resposta.status})`)
  return resposta.json() as Promise<T>
}

export function carregarIndice(): Promise<Indice> {
  indicePromise ??= buscarJson<Indice>('indice.json').catch((erro) => {
    indicePromise = null
    throw erro
  })
  return indicePromise
}

/** Cada tema é um arquivo próprio, baixado só quando alguém usa. */
export function carregarTema(arquivo: string): Promise<Carta[]> {
  let promessa = temas.get(arquivo)
  if (!promessa) {
    promessa = buscarJson<ArquivoTema>(arquivo)
      .then((dados) => dados.cartas)
      .catch((erro) => {
        temas.delete(arquivo)
        throw erro
      })
    temas.set(arquivo, promessa)
  }
  return promessa
}
