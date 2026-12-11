type Props = {
  value: string
  onChange: (value: string) => void
  /** Text under the field; omit to hide it. */
  counter?: string
}

export default function SearchBar({ value, onChange, counter }: Props) {
  return (
    <div className="mb-6">
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by name"
        aria-label="Search by name"
        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-slate-100 placeholder:text-slate-500 focus:border-lime-400 focus:outline-none"
      />
      {counter && (
        <p aria-live="polite" className="mt-2 text-sm text-slate-400">
          {counter}
        </p>
      )}
    </div>
  )
}
