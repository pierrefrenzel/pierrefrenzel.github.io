import { useSyncExternalStore } from 'react'

const QUERY = '(max-width: 768px), (pointer: coarse) and (max-width: 1024px)'

const subscribe = (cb) => {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

export const useIsMobile = () =>
  useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false)
