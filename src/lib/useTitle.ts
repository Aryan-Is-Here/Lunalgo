import { useEffect } from 'react'

const home = 'Lunalgo: see every algorithm, step by step'

export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | Lunalgo` : home
  }, [title])
}
