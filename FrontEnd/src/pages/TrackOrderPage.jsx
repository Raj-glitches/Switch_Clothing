import { useParams } from 'react-router-dom'

export default function TrackOrderPage() {
  const { orderId } = useParams()
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Track Order</h1>
      <div className="rounded-3xl border border-black/5 bg-white/60 p-6 shadow-glass dark:border-white/10 dark:bg-black/30">
        Order timeline placeholder for orderId: {orderId}
      </div>
    </div>
  )
}

