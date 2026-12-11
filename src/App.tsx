import { useState } from 'react'
import CharacterCard from './components/CharacterCard'
import CharacterModal from './components/CharacterModal'
import ErrorMessage from './components/ErrorMessage'
import Header from './components/Header'
import SearchBar from './components/SearchBar'
import SkeletonCard from './components/SkeletonCard'
import ThemeToggle from './components/ThemeToggle'
import type { Character } from './schemas'
import { useCharacters } from './useCharacters'
import { useDebouncedValue } from './useDebouncedValue'
import { useTheme } from './useTheme'

const SKELETON_COUNT = 12
const SEARCH_DEBOUNCE_MS = 400

export default function App() {
  const [input, setInput] = useState('')
  const [selected, setSelected] = useState<Character | null>(null)
  const { theme, toggleTheme } = useTheme()
  const query = useDebouncedValue(input.trim(), SEARCH_DEBOUNCE_MS)
  const { characters, loading, error, count, total, canShowMore, showMore, retry } = useCharacters(query)
  // Counter only while a search is active and has results. It stays visible while more
  // results load, and is hidden while the first page of a new query loads or the query is stale.
  const showCounter =
    query !== '' &&
    input.trim() === query &&
    !error &&
    count !== null &&
    count > 0 &&
    (!loading || characters.length > 0)
  const counter = showCounter
    ? `Found ${count} ${count === 1 ? 'result' : 'results'}${total !== null ? ` of ${total}` : ''}`
    : undefined
  const isEmpty = !loading && !error && characters.length === 0

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header />
      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-6">
          <SearchBar
            value={input}
            onChange={setInput}
            counter={counter}
            trailing={<ThemeToggle theme={theme} onToggle={toggleTheme} />}
          />
        </div>
        <div
          role={loading ? 'status' : undefined}
          aria-busy={loading}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {characters.map((c) => (
            <CharacterCard key={c.id} character={c} onOpen={() => setSelected(c)} />
          ))}
          {loading && (
            <>
              <span className="sr-only">Loading…</span>
              {Array.from({ length: SKELETON_COUNT }, (_, i) => (
                <SkeletonCard key={`skeleton-${i}`} />
              ))}
            </>
          )}
        </div>
        {isEmpty && <p className="py-12 text-center text-slate-500 dark:text-slate-400">No characters found</p>}
        {error && <ErrorMessage message={error} onRetry={retry} />}
        {canShowMore && !error && !loading && characters.length > 0 && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={showMore}
              className="rounded-lg bg-lime-700 px-6 py-2 font-semibold text-white hover:bg-lime-800 dark:bg-lime-500 dark:text-slate-900 dark:hover:bg-lime-400"
            >
              Show more
            </button>
          </div>
        )}
      </main>
      {selected && <CharacterModal character={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
