export function ProductSkeleton() {
  return (
    <div className="rounded-3xl border border-black/5 bg-white/60 p-4 shadow-glass dark:border-white/10 dark:bg-black/30">
      <div className="h-36 w-full animate-pulse rounded-2xl bg-slate-200/60 dark:bg-white/10" />
      <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-slate-200/60 dark:bg-white/10" />
      <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-slate-200/60 dark:bg-white/10" />
    </div>
  )
}

