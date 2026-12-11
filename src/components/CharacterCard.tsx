import type { Character } from '../schemas'

const statusStyles: Record<Character['status'], string> = {
  Alive: 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300',
  Dead: 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300',
  unknown: 'bg-slate-200 text-slate-700 dark:bg-slate-500/30 dark:text-slate-300',
}

export default function CharacterCard({ character }: { character: Character }) {
  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-transparent dark:bg-slate-800">
      <img src={character.image} alt={character.name} loading="lazy" className="aspect-square w-full object-cover" />
      <div className="space-y-1 p-4">
        <h2 className="truncate text-lg font-semibold text-slate-900 dark:text-slate-100">{character.name}</h2>
        <p>
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${(statusStyles[character.status] ?? statusStyles.unknown)}`}>
            {character.status}
          </span>
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-400">{character.type || '—'}</p>
      </div>
    </article>
  )
}
