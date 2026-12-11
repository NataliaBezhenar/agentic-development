import { CharactersPageSchema, type CharactersPage } from './schemas'

const API_URL = 'https://rickandmortyapi.com/api/character'
const TIMEOUT_MS = 10_000

export async function fetchCharactersPage(page: number, signal?: AbortSignal, name?: string): Promise<CharactersPage> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS)
  const params = new URLSearchParams({ page: String(page) })
  if (name) params.set('name', name)
  let response: Response
  try {
    response = await fetch(`${API_URL}?${params}`, {
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
  } catch (e) {
    if (timeout.aborted && !signal?.aborted) throw new Error('Request timed out')
    throw e
  }
  // The API answers 404 when a name filter matches nothing.
  if (name && response.status === 404) {
    return { results: [], hasNext: false, count: 0 }
  }
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  let body: unknown
  try {
    body = await response.json()
  } catch {
    throw new Error('Unexpected response from the server')
  }
  const parsed = CharactersPageSchema.safeParse(body)
  if (!parsed.success) {
    throw new Error('Unexpected response from the server')
  }
  return parsed.data
}
