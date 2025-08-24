import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '@/store/store'

export default function ThankYou() {
  const { id } = useParams()
  const { orders } = useStore()

  const order = React.useMemo(() => {
    const oid = String(id)
    return (orders || []).find(o => String(o.id) === oid)
  }, [orders, id])

  if (!order) {
    return (
      <main className="container mx-auto px-4 py-10 text-center">
        <h1 className="text-2xl font-semibold">Thank you!</h1>
        <p className="text-sm text-muted-foreground mt-2">We couldn't find that order. It may have expired or been removed.</p>
        <Link to="/" className="inline-block mt-6 rounded-md bg-primary text-primary-foreground px-4 py-2">Go to Home</Link>
      </main>
    )
  }

  return (
    <main className="container mx-auto px-4 py-10">
      <div className="max-w-3xl mx-auto border ring-1 ring-border/60 rounded-xl p-6 bg-card shadow-sm">
        <h1 className="text-2xl font-semibold">Thank you for your order! 🎉</h1>
        <p className="text-sm text-muted-foreground mt-2">Your order has been placed successfully.</p>

        <div className="mt-6 grid gap-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-lg border p-4 bg-background">
              <h2 className="font-medium">Order Info</h2>
              <div className="mt-2 text-sm text-muted-foreground space-y-1">
                <div><span className="font-medium text-foreground">Order ID:</span> {order.id}</div>
                <div><span className="font-medium text-foreground">Placed:</span> {new Date(order.createdAt).toLocaleString()}</div>
                <div><span className="font-medium text-foreground">Payment:</span> {order.paymentMethod}</div>
                <div><span className="font-medium text-foreground">Total:</span> ${Number(order.total).toFixed(2)}</div>
                {order.promoCode ? (
                  <div><span className="font-medium text-foreground">Promo:</span> {order.promoCode}</div>
                ) : null}
              </div>
            </div>
            <div className="rounded-lg border p-4 bg-background">
              <h2 className="font-medium">Shipping</h2>
              <div className="mt-2 text-sm text-muted-foreground space-y-1">
                <div className="text-foreground font-medium">{order.shipping?.name}</div>
                <div>{order.shipping?.email}</div>
                <div>{order.shipping?.address}</div>
                <div>{order.shipping?.city}, {order.shipping?.country} {order.shipping?.zip}</div>
              </div>
            </div>
          </div>

          <div className="rounded-lg border p-4 bg-background">
            <h2 className="font-medium mb-2">Items</h2>
            <div className="divide-y">
              {(order.items || []).map((it) => (
                <div key={it.id} className="py-2 flex items-center justify-between text-sm">
                  <div className="min-w-0 pr-2">
                    <div className="text-foreground truncate">{it.title}</div>
                    {it.variantKey ? (
                      <div className="text-xs text-muted-foreground">{it.variantKey}</div>
                    ) : null}
                  </div>
                  <div className="shrink-0 text-muted-foreground">x{Number(it.quantity ?? it.qty ?? 1)}</div>
                  <div className="shrink-0 font-medium">${Number(Number(it.price || 0) * Number(it.quantity ?? it.qty ?? 1)).toFixed(2)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <Link to="/" className="rounded-md bg-primary text-primary-foreground px-5 py-2 font-medium">Go to Home</Link>
        </div>
      </div>
    </main>
  )
}
