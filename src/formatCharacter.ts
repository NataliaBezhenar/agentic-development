import type { Character } from './schemas'

export const EMPTY_VALUE = '—'

/** Turns null, undefined and blank strings into a dash so the UI never shows them. */
export function display(value: string | null | undefined): string {
  const text = value?.trim()
  return text ? text : EMPTY_VALUE
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return EMPTY_VALUE
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return EMPTY_VALUE
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export interface DetailRow {
  label: string
  value: string
}

export function getDetailRows(character: Character): DetailRow[] {
  return [
    { label: 'Name', value: display(character.name) },
    { label: 'Status', value: display(character.status) },
    { label: 'Species', value: display(character.species) },
    { label: 'Type', value: display(character.type) },
    { label: 'Gender', value: display(character.gender) },
    { label: 'Origin', value: display(character.origin?.name) },
    { label: 'Location', value: display(character.location?.name) },
    { label: 'Episodes', value: character.episode ? String(character.episode.length) : EMPTY_VALUE },
    { label: 'Created', value: formatDate(character.created) },
  ]
}
