import type { ReactNode } from 'react'

type Props = {
  value: string
  onChange: (value: string) => void
  /** Text under the field; omit to hide it. */
  counter?: string
  /** Rendered to the right of the field, stretched to the field's height. */
  trailing?: ReactNode
}

export default function SearchBar({ value, onChange, counter, trailing }: Props) {
  return (
    <div>
      <div className="flex items-center gap-3">
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search by name"
          aria-label="Search by name"
          className="h-(--control-size) min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 placeholder:text-slate-500 focus:border-lime-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-lime-400"
        />
        {trailing}
      </div>
      {counter && (
        <p aria-live="polite" className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {counter}
        </p>
      )}
    </div>
  )
}
