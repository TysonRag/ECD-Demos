import { useCallback, useEffect, useState } from 'react'
import { buildSeed } from '../data/seed'

const KEY = 'bdigital-ecd-demo'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && parsed.version === buildSeed().version) return parsed
    }
  } catch {
    /* storage unavailable: fall back to seed */
  }
  return buildSeed()
}

export function useDemoStore() {
  const [state, setState] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* ignore */
    }
  }, [state])

  const reset = useCallback(() => setState(buildSeed()), [])
  return [state, setState, reset]
}

export const rand = (n) => `R ${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}`
export const rand2 = (n) => {
  const [whole, cents] = Math.abs(Number(n)).toFixed(2).split('.')
  return `${n < 0 ? '-' : ''}R ${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}.${cents}`
}
