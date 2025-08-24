import React from 'react'

/*
Expected product.assets: [{ type: 'image'|'video', url: string, thumb?: string, alt?: string }]
Falls back to product.image if assets missing.
*/
export default function MediaGallery({ product }) {
  const fallback = product?.image ? [{ type: 'image', url: product.image, alt: product?.title }] : []
  const raw = Array.isArray(product?.assets) && product.assets.length > 0 ? product.assets : fallback
  const assets = raw.filter(a => a && typeof a.url === 'string' && a.url.trim().length > 0)
  const [index, setIndex] = React.useState(0)
  const hasMedia = assets.length > 0
  const current = hasMedia ? assets[Math.max(0, Math.min(index, assets.length - 1))] : null

  return (
    <div className="space-y-3">
      <div className="relative rounded-2xl overflow-hidden border ring-1 ring-border/60 bg-card shadow-sm min-h-[200px] grid place-items-center">
        {!hasMedia ? (
          <div className="text-sm text-muted-foreground py-10">No media available</div>
        ) : current.type === 'video' ? (
          <video controls className="w-full h-full">
            <source src={current.url} />
          </video>
        ) : (
          <img src={current.url} alt={current.alt || product?.title} className="w-full h-full object-cover" />
        )}
      </div>
      {hasMedia && assets.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {assets.map((a, i) => (
            <button key={i} type="button" onClick={() => setIndex(i)}
              className={`h-16 w-16 shrink-0 rounded-md overflow-hidden border ${i===index ? 'ring-2 ring-primary' : ''}`}>
              {a.type === 'video' ? (
                <div className="w-full h-full grid place-items-center bg-muted text-xs">Video</div>
              ) : (
                <img src={a.thumb || a.url} alt={a.alt || ''} className="w-full h-full object-cover" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
