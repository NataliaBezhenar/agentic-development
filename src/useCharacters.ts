import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchCharactersPage } from './api'
import type { Character } from './schemas'

const PAGE_SIZE = 12

export function useCharacters(query: string) {
  const [buffer, setBuffer] = useState<Character[]>([])
  const [visible, setVisible] = useState(0)
  const [hasNextApi, setHasNextApi] = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // Matches for the current query, and all characters on the server (no filter).
  const [count, setCount] = useState<number | null>(null)
  const [total, setTotal] = useState<number | null>(null)

  const nextApiPage = useRef(1)
  const inFlight = useRef(false)
  const controller = useRef<AbortController | null>(null)
  // Number of cards that should be visible once the pending fetch succeeds.
  const pendingVisible = useRef(PAGE_SIZE)

  const loadApiPage = useCallback(
    async (target: number) => {
      if (inFlight.current) return
      inFlight.current = true
      pendingVisible.current = target
      const ctrl = new AbortController()
      controller.current = ctrl
      setLoading(true)
      setError(null)
      try {
        const page = await fetchCharactersPage(nextApiPage.current, ctrl.signal, query || undefined)
        if (ctrl.signal.aborted) return
        nextApiPage.current += 1
        setBuffer((prev) => [...prev, ...page.results])
        setHasNextApi(page.hasNext)
        setCount(page.count)
        if (!query) setTotal(page.count)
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
    },
    [query],
  )

  // (Re)start from page 1 whenever the query changes.
  useEffect(() => {
    nextApiPage.current = 1
    setBuffer([])
    setVisible(0)
    setHasNextApi(true)
    setCount(null)
    void loadApiPage(PAGE_SIZE)
    return () => {
      controller.current?.abort()
      inFlight.current = false
    }
  }, [loadApiPage])

  // While searching, fetch the unfiltered total in the background until we have it.
  // Re-runs on every new query and whenever results arrive (`count`), so a failed attempt is retried.
  useEffect(() => {
    if (!query || total !== null) return
    const ctrl = new AbortController()
    fetchCharactersPage(1, ctrl.signal)
      .then((page) => setTotal(page.count))
      .catch((e) => {
        // Only the "of Y" part of the counter depends on it, so don't surface an error.
        if (!ctrl.signal.aborted) console.warn('Could not load total character count', e)
      })
    return () => ctrl.abort()
  }, [query, total, count])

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
    count,
    total,
    canShowMore: visible < buffer.length || hasNextApi,
    showMore,
    retry,
  }
}
