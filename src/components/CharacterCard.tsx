import type { Character } from '../schemas'

const statusStyles: Record<Character['status'], string> = {
  Alive: 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300',
  Dead: 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300',
  unknown: 'bg-slate-200 text-slate-700 dark:bg-slate-500/30 dark:text-slate-300',
}

export default function CharacterCard({ character, onOpen }: { character: Character; onOpen: () => void }) {
  return (
    <article className="relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-transparent dark:bg-slate-800">
      <img src={character.image} alt="" loading="lazy" className="aspect-square w-full object-cover" />
      <div className="space-y-1 p-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {/* The ::after overlay stretches the button over the whole card, so the entire card is clickable. */}
          <button
            type="button"
            onClick={onOpen}
            title={character.name}
            className="block w-full cursor-pointer truncate text-left after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-lime-500 after:focus-visible:outline-2 after:focus-visible:outline-lime-500"
          >
            {character.name}
          </button>
        </h2>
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
