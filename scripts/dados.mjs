// Confere as cartas de public/data/temas e gera public/data/indice.json.
// Uso: node scripts/dados.mjs            (confere e gera o índice)
//      node scripts/dados.mjs --conferir (só confere; falha se o índice estiver velho)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const PASTA = 'public/data'
const CATEGORIAS = ['pessoa', 'coisa', 'lugar', 'ano', 'digital']
const SO_CONFERIR = process.argv.includes('--conferir')

const normalizar = (texto) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const PALAVRAS_COMUNS = new Set([
  'de', 'da', 'do', 'das', 'dos', 'e', 'a', 'o', 'as', 'os', 'em', 'no', 'na', 'the', 'of', 'um', 'uma',
  'sao', 'santo', 'santa', 'rio', 'monte', 'grande', 'rei', 'dom',
])

// "O Rei Leão" e "Rei Leão (o filme)" são a mesma resposta.
const chaveResposta = (texto) =>
  normalizar(texto.replace(/\(.*?\)/g, ''))
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/^(o|a|os|as|the) /, '')

// Carta de ano é um retrato do ano: áreas diversas, Brasil e mundo.
const AREAS = ['politica', 'guerra', 'ciencia', 'musica', 'telas', 'letras', 'esporte', 'sociedade', 'natureza']

function conferirAno(carta, onde) {
  const ano = Number(carta.resposta)
  const moderno = ano >= 1900
  const areas = Object.entries(carta.areas ?? {})
  const numeros = areas.flatMap(([, n]) => n).sort((a, b) => a - b)
  if (numeros.length !== 20 || numeros.some((n, i) => n !== i + 1)) {
    erros.push(`${onde}: "areas" deve trazer cada dica, de 1 a 20, uma única vez`)
    return
  }
  for (const [area, dicas] of areas) {
    const limite = !moderno ? 6 : area === 'politica' ? 5 : 4
    if (!AREAS.includes(area)) erros.push(`${onde}: área desconhecida "${area}"`)
    if (dicas.length > limite) erros.push(`${onde}: ${dicas.length} dicas de ${area} (máximo ${limite})`)
  }
  const minimo = moderno ? 6 : 4
  if (areas.length < minimo) erros.push(`${onde}: só ${areas.length} áreas (mínimo ${minimo})`)
  const brasil = new Set(carta.brasil ?? [])
  if ([...brasil].some((n) => !Number.isInteger(n) || n < 1 || n > 20)) erros.push(`${onde}: "brasil" aponta para dica que não existe`)
  if (moderno && (brasil.size < 7 || brasil.size > 12)) erros.push(`${onde}: ${brasil.size} dicas do Brasil (de 7 a 12)`)
  if (!moderno && ano >= 1500 && !brasil.size) erros.push(`${onde}: nenhuma dica do Brasil`)
}

const erros = []
const avisos = []
const ids = new Map()
const respostas = new Map()
const temas = []

const arquivos = readdirSync(join(PASTA, 'temas')).filter((a) => a.endsWith('.json')).sort()
for (const arquivo of arquivos) {
  const caminho = `temas/${arquivo}`
  let dados
  try {
    dados = JSON.parse(readFileSync(join(PASTA, caminho), 'utf8'))
  } catch (e) {
    erros.push(`${caminho}: JSON inválido (${e.message})`)
    continue
  }
  const esperado = arquivo.replace(/\.json$/, '')
  if (dados.tema !== esperado) erros.push(`${caminho}: "tema" deve ser "${esperado}"`)
  if (!dados.nome) erros.push(`${caminho}: falta "nome"`)
  const porCategoria = Object.fromEntries(CATEGORIAS.map((c) => [c, 0]))

  for (const [i, carta] of (dados.cartas ?? []).entries()) {
    const onde = `${caminho} carta ${i + 1} (${carta.resposta ?? carta.id ?? '?'})`
    if (!carta.id || !/^[a-z0-9-]+$/.test(carta.id)) erros.push(`${onde}: id ausente ou fora do padrão a-z0-9-`)
    else if (ids.has(carta.id)) erros.push(`${onde}: id repetido (já em ${ids.get(carta.id)})`)
    else ids.set(carta.id, caminho)
    if (!CATEGORIAS.includes(carta.categoria)) erros.push(`${onde}: categoria inválida "${carta.categoria}"`)
    else porCategoria[carta.categoria]++
    if (!carta.resposta?.trim()) erros.push(`${onde}: resposta vazia`)
    else {
      const chave = chaveResposta(carta.resposta)
      if (respostas.has(chave)) erros.push(`${onde}: resposta repetida (já em ${respostas.get(chave)})`)
      else respostas.set(chave, `${caminho} carta ${i + 1}`)
    }
    if (!Array.isArray(carta.dicas) || carta.dicas.length !== 20) {
      erros.push(`${onde}: precisa de exatamente 20 dicas (tem ${carta.dicas?.length ?? 0})`)
      continue
    }
    const vistas = new Set()
    carta.dicas.forEach((dica, n) => {
      if (typeof dica !== 'string' || !dica.trim()) erros.push(`${onde}: dica ${n + 1} vazia`)
      const chave = normalizar(dica ?? '')
      if (vistas.has(chave)) erros.push(`${onde}: dica ${n + 1} repetida`)
      vistas.add(chave)
      if (dica.length > 140) avisos.push(`${onde}: dica ${n + 1} longa (${dica.length} caracteres)`)
    })
    if (carta.categoria === 'ano') conferirAno(carta, onde)
    // Toda dica precisa de fonte.
    if (!Array.isArray(carta.fontes) || !carta.fontes.length) erros.push(`${onde}: falta "fontes"`)
    else {
      const cobertas = new Set()
      for (const fonte of carta.fontes) {
        if (!/^https?:\/\/\S+$/.test(fonte?.url ?? '')) erros.push(`${onde}: fonte com endereço inválido "${fonte?.url}"`)
        if (!Array.isArray(fonte?.dicas) || !fonte.dicas.length) erros.push(`${onde}: fonte sem números de dicas (${fonte?.url})`)
        for (const n of fonte?.dicas ?? []) {
          if (!Number.isInteger(n) || n < 1 || n > 20) erros.push(`${onde}: fonte aponta para a dica ${n}, que não existe`)
          cobertas.add(n)
        }
      }
      const semFonte = carta.dicas.map((_, n) => n + 1).filter((n) => !cobertas.has(n))
      if (semFonte.length) erros.push(`${onde}: dicas sem fonte: ${semFonte.join(', ')}`)
    }
    // A dica não pode entregar a resposta escrita.
    // O que vem entre parênteses só explica a resposta (ex.: "Titanic (o filme)").
    const palavras = normalizar((carta.resposta ?? '').replace(/\(.*?\)/g, ''))
      .split(/[^a-z0-9]+/)
      .filter((p) => p.length >= 4 && !PALAVRAS_COMUNS.has(p) && !/^\d+$/.test(p))
    carta.dicas.forEach((dica, n) => {
      const texto = normalizar(dica)
      for (const p of palavras) {
        if (new RegExp(`\\b${p}`).test(texto)) erros.push(`${onde}: dica ${n + 1} contém "${p}" da resposta`)
      }
      if (carta.categoria === 'ano' && texto.includes(normalizar(carta.resposta))) {
        erros.push(`${onde}: dica ${n + 1} contém o próprio ano`)
      }
    })
  }

  temas.push({
    id: dados.tema,
    nome: dados.nome,
    arquivo: caminho,
    total: dados.cartas?.length ?? 0,
    porCategoria,
  })
}

const indice = { versao: 1, total: temas.reduce((s, t) => s + t.total, 0), temas }
const novo = JSON.stringify(indice, null, 2) + '\n'
const caminhoIndice = join(PASTA, 'indice.json')

for (const a of avisos) console.warn(`aviso: ${a}`)
if (erros.length) {
  for (const e of erros) console.error(`erro: ${e}`)
  console.error(`\n${erros.length} erro(s).`)
  process.exit(1)
}

if (SO_CONFERIR) {
  let atual = ''
  try {
    atual = readFileSync(caminhoIndice, 'utf8')
  } catch {}
  if (atual !== novo) {
    console.error('indice.json está desatualizado: rode "pnpm dados".')
    process.exit(1)
  }
} else {
  writeFileSync(caminhoIndice, novo)
}
console.log(`${indice.total} cartas em ${temas.length} tema(s). Tudo certo.`)
