import React, { useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useStore } from '@/store/store'

const STATUSES = ['shipping', 'delivering', 'delivered']

export default function AdminOrderDetails() {
  const { id } = useParams()
  const { orders, updateOrderStatus, getSku } = useStore()
  const order = orders.find(o => String(o.id) === String(id))

  const variantKeyOf = (selected) => {
    if (!selected) return ''
    const entries = Object.entries(selected).filter(([k,v]) => !!k && !!v).sort(([a],[b]) => a.localeCompare(b))
    return entries.map(([k,v])=>`${k}:${v}`).join('|')
  }

  if (!order) {
    return (
      <main className="container mx-auto px-4 py-10">
        <div className="rounded-xl border ring-1 ring-border/60 bg-card p-6 text-center">
          <p className="text-sm text-muted-foreground">Order not found.</p>
          <Link to="/admin/orders" className="inline-block mt-3 text-primary hover:underline">Back to orders</Link>
        </div>
      </main>
    )
  }

  const itemsTotal = order.items.reduce((a, c) => a + (c.price||0) * c.qty, 0)

  return (
    <main className="container mx-auto px-4 py-10">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Order #{order.id}</h1>
          <p className="text-sm text-muted-foreground">{new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <Link to="/admin/orders" className="text-sm text-primary hover:underline">Back to orders</Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Items */}
        <section className="lg:col-span-2 rounded-xl border ring-1 ring-border/60 bg-card p-4 shadow-sm">
          <h2 className="font-medium mb-3">Items</h2>
          <div className="divide-y">
            {order.items.map((it) => {
              const vKey = variantKeyOf(it.selectedVariants)
              const sku = vKey ? getSku(it.id, vKey) : ''
              return (
                <div key={it.key || `${it.id}-${vKey || 'base'}`} className="py-3 flex items-start justify-between gap-3 text-sm">
                  <div className="flex items-start gap-3 min-w-0">
                    <img src={it.image} alt={it.title} className="w-14 h-14 rounded object-cover" />
                    <div className="min-w-0">
                      <p className="font-medium truncate">{it.title}</p>
                      {it.selectedVariants && (
                        <ul className="text-xs text-muted-foreground flex flex-wrap gap-2 mt-1">
                          {Object.entries(it.selectedVariants).map(([k,v]) => (
                            <li key={k} className="rounded bg-muted px-2 py-0.5">{k}: {v}</li>
                          ))}
                        </ul>
                      )}
                      {(sku || vKey) && (
                        <p className="text-[11px] text-muted-foreground mt-1">{sku ? `SKU: ${sku}` : ''} {vKey ? `(${vKey})` : ''}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div>${(it.price||0).toFixed(2)} × {it.qty}</div>
                    <div className="font-semibold">${(((it.price||0) * it.qty)).toFixed(2)}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Right: Meta */}
        <aside className="rounded-xl border ring-1 ring-border/60 bg-card p-4 h-max shadow-sm space-y-4">
          <div>
            <h3 className="font-medium mb-2">Status</h3>
            <select
              value={order.status}
              onChange={(e)=>updateOrderStatus(order.id, e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm bg-background capitalize"
            >
              {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
            </select>
          </div>

          <div>
            <h3 className="font-medium mb-2">Payment</h3>
            <div className="text-sm">
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Method</span><span className="capitalize">{order.paymentMethod}</span></div>
            </div>
          </div>

          <div>
            <h3 className="font-medium mb-2">Customer & Shipping</h3>
            <div className="text-sm space-y-1 text-muted-foreground">
              <div><span className="text-foreground font-medium">{order.shipping?.name}</span></div>
              <div>{order.shipping?.email}</div>
              <div>{order.shipping?.address}</div>
              <div>{order.shipping?.city}, {order.shipping?.country} {order.shipping?.zip}</div>
            </div>
          </div>

          <div>
            <h3 className="font-medium mb-2">Totals</h3>
            <div className="text-sm space-y-1">
              <div className="flex items-center justify-between text-muted-foreground"><span>Items</span><span>${itemsTotal.toFixed(2)}</span></div>
              <div className="flex items-center justify-between text-muted-foreground"><span>Shipping</span><span>$0.00</span></div>
              <div className="flex items-center justify-between font-semibold"><span>Total</span><span>${Number(order.total||itemsTotal).toFixed(2)}</span></div>
            </div>
          </div>

          <div className="text-xs text-muted-foreground">
            <div>Created: {new Date(order.createdAt).toLocaleString()}</div>
          </div>
        </aside>
      </div>
    </main>
  )
}
