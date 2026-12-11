import { CharactersPageSchema, type CharactersPage } from './schemas'

const API_URL = 'https://rickandmortyapi.com/api/character'
const TIMEOUT_MS = 10_000

export async function fetchCharactersPage(page: number, signal?: AbortSignal): Promise<CharactersPage> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS)
  let response: Response
  try {
    response = await fetch(`${API_URL}?page=${page}`, {
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
  } catch (e) {
    if (timeout.aborted && !signal?.aborted) throw new Error('Request timed out')
    throw e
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
