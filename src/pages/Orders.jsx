import React from 'react'
import { useStore } from '@/store/store'

const steps = ['shipping', 'delivering', 'delivered']

export default function Orders() {
  const { orders } = useStore()

  if (!orders || orders.length === 0) {
    return (
      <main className="container mx-auto px-4 py-10 animate-in fade-in">
        <h1 className="text-2xl font-semibold mb-4">Your Orders</h1>
        <p className="text-muted-foreground">You have no orders yet.</p>
      </main>
    )
  }

  return (
    <main className="container mx-auto px-4 py-10 animate-in fade-in">
      <h1 className="text-2xl font-semibold mb-6">Your Orders</h1>
      <div className="space-y-6">
        {orders.map((o) => {
          return (
            <div key={o.id} className="border rounded-xl p-4 bg-card">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm text-muted-foreground">Order #{o.id}</div>
                  <div className="text-xs text-muted-foreground">{new Date(o.createdAt).toLocaleString()}</div>
                </div>
                <div className="text-sm">
                  <span className="mr-3">Payment: <span className="font-medium capitalize">{o.paymentMethod}</span></span>
                  <span>Total: <span className="font-semibold">${o.total.toFixed(2)}</span></span>
                </div>
                <div className="text-sm capitalize text-muted-foreground">Status: <span className="font-medium text-foreground">{o.status}</span></div>
              </div>

              {/* Steps */}
              <div className="mt-4">
                <div className="flex items-center gap-3">
                  {steps.map((s, idx) => {
                    const activeIdx = steps.indexOf(o.status)
                    const done = idx <= activeIdx
                    return (
                      <div key={s} className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${done ? 'bg-primary' : 'bg-muted'}`} />
                        <span className={`text-xs capitalize ${done ? 'text-foreground' : 'text-muted-foreground'}`}>{s}</span>
                        {idx < steps.length - 1 && <div className={`w-10 h-px ${idx < activeIdx ? 'bg-primary' : 'bg-muted'}`} />}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Items */}
              <div className="mt-4 divide-y">
                {o.items.map((it) => (
                  <div key={it.id} className="py-2 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={it.image} alt={it.title} className="w-10 h-10 rounded object-cover" />
                      <span className="line-clamp-1">{it.title} × {it.qty}</span>
                    </div>
                    <span className="font-medium">${(it.price * it.qty).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </main>
  )
}

