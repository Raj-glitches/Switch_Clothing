export default function OrderTimeline({ timeline }) {
  if (!timeline?.length) return <div className="text-sm text-slate-500">No timeline yet.</div>
  return (
    <div className="space-y-3">
      {timeline.map((e, idx) => (
        <div key={e.status + idx} className="rounded-2xl border border-black/5 bg-white/60 p-3 dark:border-white/10 dark:bg-black/30">
          <div className="text-xs font-semibold">{e.status}</div>
          <div className="text-sm text-slate-600 dark:text-slate-300">{e.title}</div>
        </div>
      ))}
    </div>
  )
}

