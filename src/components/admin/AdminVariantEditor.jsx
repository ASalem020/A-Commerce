import React from 'react'

// Simple variants editor for admin forms
// variants: [ { name: 'Size', values: [ { label: 'S', priceDelta: 0 }, ... ] } ]
export default function AdminVariantEditor({ variants = [], onChange }) {
  const [local, setLocal] = React.useState(Array.isArray(variants) ? variants : [])
  React.useEffect(() => { setLocal(Array.isArray(variants) ? variants : []) }, [variants])

  const addGroup = () => {
    setLocal((prev) => {
      const next = [...prev, { name: `Option ${prev.length + 1}`, values: [] }]
      onChange?.(next)
      return next
    })
  }
  const removeGroup = (idx) => {
    setLocal((prev) => {
      const next = prev.filter((_, i) => i !== idx)
      onChange?.(next)
      return next
    })
  }
  const setGroupName = (idx, name) => {
    setLocal((prev) => {
      const next = prev.map((g, i) => i === idx ? { ...g, name } : g)
      onChange?.(next)
      return next
    })
  }
  const addValue = (gidx) => {
    setLocal((prev) => {
      const next = prev.map((g, i) => i === gidx ? { ...g, values: [...(g.values||[]), { label: `Value ${g.values?.length + 1 || 1}`, priceDelta: 0 }] } : g)
      onChange?.(next)
      return next
    })
  }
  const removeValue = (gidx, vidx) => {
    setLocal((prev) => {
      const next = prev.map((g, i) => i === gidx ? { ...g, values: (g.values||[]).filter((_, j) => j !== vidx) } : g)
      onChange?.(next)
      return next
    })
  }
  const setValue = (gidx, vidx, key, value) => {
    setLocal((prev) => {
      const next = prev.map((g, i) => {
        if (i !== gidx) return g
        const vals = (g.values||[]).map((v, j) => j === vidx ? { ...v, [key]: key === 'priceDelta' ? Number(value)||0 : value } : v)
        return { ...g, values: vals }
      })
      onChange?.(next)
      return next
    })
  }

  return (
    <div className="rounded-lg border p-3 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium">Variants</h4>
        <button type="button" onClick={addGroup} className="text-xs rounded-md border px-2 py-1">Add option</button>
      </div>
      {local.length === 0 ? (
        <p className="text-xs text-muted-foreground">No variant options added.</p>
      ) : (
        <div className="space-y-4">
          {local.map((g, gi) => (
            <div key={gi} className="rounded-md border p-3">
              <div className="flex items-center gap-2 mb-2">
                <input value={g.name} onChange={(e)=>setGroupName(gi, e.target.value)} placeholder="Option name (e.g., Size, Color)" className="flex-1 rounded-md border px-2 py-1 text-sm bg-background" />
                <button type="button" onClick={()=>removeGroup(gi)} className="text-xs rounded-md border px-2 py-1">Remove</button>
              </div>
              <div className="space-y-2">
                {(g.values||[]).map((v, vi) => (
                  <div key={vi} className="flex items-center gap-2">
                    <input value={v.label} onChange={(e)=>setValue(gi, vi, 'label', e.target.value)} placeholder="Label (e.g., S, M, Red)" className="flex-1 rounded-md border px-2 py-1 text-sm bg-background" />
                    <input type="number" value={v.priceDelta||0} onChange={(e)=>setValue(gi, vi, 'priceDelta', e.target.value)} placeholder="Price Δ" className="w-28 rounded-md border px-2 py-1 text-sm bg-background" />
                    <button type="button" onClick={()=>removeValue(gi, vi)} className="text-xs rounded-md border px-2 py-1">Remove</button>
                  </div>
                ))}
                <button type="button" onClick={()=>addValue(gi)} className="text-xs rounded-md border px-2 py-1">Add value</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
