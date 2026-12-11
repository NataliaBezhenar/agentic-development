import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchCharactersPage } from './api'
import type { Character } from './schemas'

const PAGE_SIZE = 12

export function useCharacters() {
  const [buffer, setBuffer] = useState<Character[]>([])
  const [visible, setVisible] = useState(0)
  const [hasNextApi, setHasNextApi] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const nextApiPage = useRef(1)
  const inFlight = useRef(false)
  const controller = useRef<AbortController | null>(null)
  // Number of cards that should be visible once the pending fetch succeeds.
  const pendingVisible = useRef(PAGE_SIZE)

  const loadApiPage = useCallback(async (target: number) => {
    if (inFlight.current) return
    inFlight.current = true
    pendingVisible.current = target
    const ctrl = new AbortController()
    controller.current = ctrl
    setLoading(true)
    setError(null)
    try {
      const page = await fetchCharactersPage(nextApiPage.current, ctrl.signal)
      if (ctrl.signal.aborted) return
      nextApiPage.current += 1
      setBuffer((prev) => [...prev, ...page.results])
      setHasNextApi(page.hasNext)
      // Reveal cards only now that the data for them exists.
      setVisible(target)
    } catch (e) {
      if (ctrl.signal.aborted) return
      setError(e instanceof Error ? e.message : 'Something went wrong')
    } finally {
      if (!ctrl.signal.aborted) {
        inFlight.current = false
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    void loadApiPage(PAGE_SIZE)
    return () => {
      controller.current?.abort()
      inFlight.current = false
    }
  }, [loadApiPage])

  const showMore = useCallback(() => {
    if (inFlight.current) return
    const target = visible + PAGE_SIZE
    if (buffer.length >= target || !hasNextApi) {
      setVisible(Math.min(target, buffer.length))
    } else {
      void loadApiPage(target)
    }
  }, [visible, buffer.length, hasNextApi, loadApiPage])

  const retry = useCallback(() => {
    void loadApiPage(pendingVisible.current)
  }, [loadApiPage])

  return {
    characters: buffer.slice(0, visible),
    loading,
    error,
    canShowMore: visible < buffer.length || hasNextApi,
    showMore,
    retry,
  }
}
