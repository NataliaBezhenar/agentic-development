export default function SkeletonCard() {
  return (
    <div aria-hidden="true" className="animate-pulse overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-transparent dark:bg-slate-800">
      <div className="aspect-square w-full bg-slate-200 dark:bg-slate-700" />
      <div className="space-y-2 p-4">
        <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-4 w-1/4 rounded-full bg-slate-200 dark:bg-slate-700" />
        <div className="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-700" />
      </div>
    </div>
  )
}
