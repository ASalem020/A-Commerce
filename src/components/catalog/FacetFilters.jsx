import React from 'react'
import { useStore } from '@/store/store'

export default function FacetFilters({ onApplied }) {
  const { categories, filters, setFilters } = useStore()
  const [local, setLocal] = React.useState(filters)

  React.useEffect(() => { setLocal(filters) }, [filters])

  const toggleCategory = (c) => {
    setLocal((prev) => {
      const set = new Set(prev.categories || [])
      if (set.has(c)) set.delete(c); else set.add(c)
      return { ...prev, categories: Array.from(set) }
    })
  }

  const apply = () => { setFilters(local); window.scrollTo({ top: 0, left: 0, behavior: 'smooth' }); onApplied?.() }
  const reset = () => { setFilters({ categories: [], price: [0, 999999], rating: 0, inStock: false }); window.scrollTo({ top: 0, left: 0, behavior: 'smooth' }); onApplied?.() }

  return (
    <aside className="rounded-xl border bg-card p-3 md:p-4 shadow-sm">
      <div className="space-y-4">
        <div>
          <h3 className="font-medium mb-2">Categories</h3>
          <div className="grid gap-1 text-sm">
            {categories.map((c) => (
              <label key={c} className="inline-flex items-center gap-2">
                <input type="checkbox" checked={local.categories?.includes(c) || false} onChange={() => toggleCategory(c)} />
                <span>{c}</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <h3 className="font-medium mb-2">Price</h3>
          <div className="flex items-center gap-2">
            <input type="number" min={0} value={local.price?.[0] ?? 0} onChange={(e)=>setLocal(v=>({ ...v, price: [Number(e.target.value)||0, v.price?.[1] ?? 999999] }))} className="w-24 rounded-md border bg-background px-2 py-1 text-sm" />
            <span className="text-muted-foreground">—</span>
            <input type="number" min={0} value={local.price?.[1] ?? 999999} onChange={(e)=>setLocal(v=>({ ...v, price: [v.price?.[0] ?? 0, Number(e.target.value)||0] }))} className="w-24 rounded-md border bg-background px-2 py-1 text-sm" />
          </div>
        </div>
        <div>
          <h3 className="font-medium mb-2">Minimum rating</h3>
          <select value={local.rating ?? 0} onChange={(e)=>setLocal(v=>({ ...v, rating: Number(e.target.value)||0 }))} className="rounded-md border bg-background px-3 py-2 text-sm">
            {[0,1,2,3,4,4.5].map(r => (<option key={r} value={r}>{r === 0 ? 'Any' : `${r}+`}</option>))}
          </select>
        </div>
        <div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!local.inStock} onChange={(e)=>setLocal(v=>({ ...v, inStock: e.target.checked }))} />
            <span>In stock only</span>
          </label>
        </div>
        <div className="flex gap-2 pt-1">
          <button onClick={apply} className="rounded-md bg-primary text-primary-foreground px-3 py-2 text-sm">Apply</button>
          <button onClick={reset} className="rounded-md border px-3 py-2 text-sm">Reset</button>
        </div>
      </div>
    </aside>
  )
}
