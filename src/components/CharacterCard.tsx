import type { Character } from '../schemas'

const statusStyles: Record<Character['status'], string> = {
  Alive: 'bg-green-500/20 text-green-300',
  Dead: 'bg-red-500/20 text-red-300',
  unknown: 'bg-slate-500/30 text-slate-300',
}

export default function CharacterCard({ character }: { character: Character }) {
  return (
    <article className="overflow-hidden rounded-xl bg-slate-800 shadow-lg">
      <img src={character.image} alt={character.name} loading="lazy" className="aspect-square w-full object-cover" />
      <div className="space-y-1 p-4">
        <h2 className="truncate text-lg font-semibold text-slate-100">{character.name}</h2>
        <p>
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${(statusStyles[character.status] ?? statusStyles.unknown)}`}>
            {character.status}
          </span>
        </p>
        <p className="text-sm text-slate-400">{character.type || '—'}</p>
      </div>
    </article>
  )
}
