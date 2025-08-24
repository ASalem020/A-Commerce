import React from 'react'

/*
Expected product.variants shape (flexible, non-breaking):
[
  { name: 'Color', values: [ { label: 'Black', priceDelta: 0 }, { label: 'Silver', priceDelta: 10 } ] },
  { name: 'Size', values: [ { label: 'S' }, { label: 'M', priceDelta: 5 }, { label: 'L', priceDelta: 10 } ] }
]
If absent or empty, component renders null. Parent owns selected state.
*/

export default function VariantSelector({ product, selected = {}, onChange }) {
  const variants = Array.isArray(product?.variants) ? product.variants : []
  if (!variants.length) return null

  const update = (name, value) => {
    const next = { ...selected, [name]: value }
    onChange?.(next)
  }

  return (
    <div className="space-y-3">
      {variants.map((v) => (
        <div key={v.name} className="space-y-1">
          <div className="text-sm font-medium">{v.name}</div>
          <div className="flex flex-wrap gap-2">
            {(v.values || []).map((val) => {
              const isActive = selected[v.name] === val.label
              const delta = val.priceDelta ? ` (+$${Number(val.priceDelta).toFixed(2)})` : ''
              return (
                <button
                  key={val.label}
                  type="button"
                  onClick={() => update(v.name, val.label)}
                  className={`px-3 py-1.5 rounded-md border text-sm ${isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'}`}
                >
                  {val.label}{delta}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
