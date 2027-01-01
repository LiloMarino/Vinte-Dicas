import { useEffect, useState } from 'react'

/** useState que sobrevive a recarregar a página (localStorage). */
export function useGuardado<T>(chave: string, inicial: T) {
  const [valor, setValor] = useState<T>(() => {
    try {
      const salvo = localStorage.getItem(chave)
      return salvo === null ? inicial : (JSON.parse(salvo) as T)
    } catch {
      return inicial
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(chave, JSON.stringify(valor))
    } catch {
      // armazenamento cheio ou bloqueado: segue só na memória
    }
  }, [chave, valor])

  return [valor, setValor] as const
}
