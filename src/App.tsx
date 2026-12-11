import CharacterCard from './components/CharacterCard'
import ErrorMessage from './components/ErrorMessage'
import Header from './components/Header'
import SkeletonCard from './components/SkeletonCard'
import { useCharacters } from './useCharacters'

const SKELETON_COUNT = 12

export default function App() {
  const { characters, loading, error, canShowMore, showMore, retry } = useCharacters()
  const isEmpty = !loading && !error && characters.length === 0

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Header />
      <main className="mx-auto max-w-6xl px-6 py-8">
        <div
          role={loading ? 'status' : undefined}
          aria-busy={loading}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {characters.map((c) => (
            <CharacterCard key={c.id} character={c} />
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
        {isEmpty && <p className="py-12 text-center text-slate-400">No characters found</p>}
        {error && <ErrorMessage message={error} onRetry={retry} />}
        {canShowMore && !error && !loading && characters.length > 0 && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={showMore}
              className="rounded-lg bg-lime-500 px-6 py-2 font-semibold text-slate-900 hover:bg-lime-400"
            >
              Show more
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
