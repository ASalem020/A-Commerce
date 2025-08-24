import React from 'react'
import { ShoppingCart, Heart, Star, Eye } from 'lucide-react'
import { useStore } from '@/store/store'
import { toast } from '@/utils/toast'
import { Link } from 'react-router-dom'

export default function ProductCard({ product }) {
  const { cart, addToCart, isWishlisted, toggleWishlist, getStock, getSku, getProductRating } = useStore()
  if (!product) return null
  const { image, title, price, category, description } = product
  const variants = Array.isArray(product?.variants) ? product.variants : []
  const [selected, setSelected] = React.useState({})
  const allSelected = React.useMemo(() => {
    if (!variants.length) return true
    return variants.every(v => v?.name && selected?.[v.name])
  }, [variants, selected])
  const variantKey = React.useMemo(() => {
    if (!variants.length || !allSelected) return null
    const entries = Object.entries(selected || {})
      .filter(([n, v]) => !!n && !!v)
      .sort(([a],[b]) => a.localeCompare(b))
    if (!entries.length) return null
    return entries.map(([k,v])=>`${k}:${v}`).join('|')
  }, [variants, selected, allSelected])
  const currentStock = React.useMemo(() => {
    if (!variants.length) return getStock(product.id)
    if (!variantKey) return 0
    return getStock(product.id, variantKey)
  }, [product.id, variants.length, variantKey, getStock])
  const currentSku = React.useMemo(() => {
    if (!variantKey) return ''
    return getSku(product.id, variantKey)
  }, [product.id, variantKey, getSku])
  const computedPrice = React.useMemo(() => {
    let p = Number(price) || 0
    for (const v of variants) {
      const val = (v.values||[]).find(x=>x.label === selected[v.name])
      if (val && val.priceDelta) p += Number(val.priceDelta) || 0
    }
    return p
  }, [price, variants, selected])
  const desc = description || `High‑quality ${category ? category.toLowerCase() : 'product'} for everyday use.`
  const isNew = Boolean(product?.isNew)
  const hasCompareAt = product?.compareAtPrice && Number(product.compareAtPrice) > Number(price || 0)
  const lowStock = currentStock > 0 && currentStock <= 5

  return (
    <div className="group h-full flex flex-col rounded-2xl border border-border/50 ring-1 ring-border/30 overflow-hidden bg-card shadow-sm hover:shadow-xl hover:shadow-primary/10 hover:ring-primary/40 transition-all duration-500 hover:-translate-y-1">
      <div className="relative aspect-[4/3] sm:aspect-[16/10] overflow-hidden shrink-0">
        <img
          src={image}
          alt={title}
          className="h-full w-full object-cover transition-all duration-700 group-hover:scale-110"
          loading="lazy"
        />
        
        {/* Enhanced overlay with shimmer effect */}
        <div className="absolute inset-0 bg-gradient-to-t from-background/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-2">
          {category && (
            <span className="rounded-full bg-background/90 backdrop-blur border border-border/50 px-3 py-1.5 text-xs font-medium shadow-lg animate-fade-in-up">
              {category}
            </span>
          )}
          {isNew && (
            <span className="rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-3 py-1.5 text-xs font-semibold shadow-lg animate-bounce-in">
              ✨ New
            </span>
          )}
          {hasCompareAt && (
            <span className="rounded-full bg-gradient-to-r from-rose-500 to-pink-600 text-white px-3 py-1.5 text-xs font-semibold shadow-lg animate-bounce-in">
              🔥 Sale
            </span>
          )}
          {lowStock && (
            <span className="rounded-full bg-gradient-to-r from-amber-500 to-orange-600 text-white px-3 py-1.5 text-xs font-semibold shadow-lg animate-bounce-in">
              ⚠️ Low stock
            </span>
          )}
        </div>
        
        {/* Action buttons */}
        <div className="absolute right-3 top-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
          {/* Quick view */}
          <Link
            to={`/product/${product.id}`}
            className="inline-flex items-center justify-center rounded-full bg-background/90 backdrop-blur border border-border/50 p-2.5 text-foreground shadow-lg hover:bg-background hover:scale-110 transition-all duration-200"
            aria-label="Quick view"
          >
            <Eye className="h-4 w-4" />
          </Link>
          
          {/* Wishlist toggle */}
          <button
            onClick={() => toggleWishlist(product)}
            aria-label={isWishlisted(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`inline-flex items-center justify-center rounded-full border backdrop-blur p-2.5 transition-all duration-200 shadow-lg hover:scale-110 ${
              isWishlisted(product.id)
                ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white border-pink-500'
                : 'bg-background/90 text-foreground border-border/50 hover:bg-background hover:border-pink-300'
            }`}
          >
            <Heart className={`h-4 w-4 ${isWishlisted(product.id) ? 'fill-current' : ''}`} />
          </button>
        </div>
        
        {/* Price comparison badge */}
        {hasCompareAt && (
          <div className="absolute bottom-3 left-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white px-3 py-1.5 rounded-full text-sm font-semibold shadow-lg animate-fade-in-up">
            Save ${(Number(product.compareAtPrice) - Number(price)).toFixed(2)}
          </div>
        )}
      </div>
      
      <div className="p-5 grid gap-3 flex-1">
        <div className="space-y-2 min-h-[80px]">
          <h3 className="line-clamp-2 font-semibold leading-tight tracking-tight text-lg group-hover:text-primary transition-colors duration-200">
            {title}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{desc}</p>
        </div>
        
        {/* Rating */}
        <div className="flex items-center gap-1">
          {(() => {
            const { average, count } = getProductRating(product.id)
            const roundedRating = Math.round(average)
            return (
              <>
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`h-4 w-4 ${i < roundedRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
                  />
                ))}
                <span className="text-sm text-muted-foreground ml-2">({count})</span>
              </>
            )
          })()}
        </div>
        
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mt-auto">
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2">
              <p className="text-xl font-bold text-primary">${computedPrice?.toFixed(2)}</p>
              {hasCompareAt && (
                <p className="text-sm text-muted-foreground line-through">
                  ${Number(product.compareAtPrice).toFixed(2)}
                </p>
              )}
            </div>
            
            {variants.length > 0 && (
              <span className="inline-flex items-center gap-1 mt-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs text-primary font-medium">
                Options available
              </span>
            )}
            
            {variants.length > 0 && false && (
              <div className="mt-2 space-y-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {variants.map((v) => (
                    <div key={v.name} className="flex items-center gap-2 min-w-0">
                      <label className="text-xs text-muted-foreground w-16 shrink-0 truncate">{v.name}</label>
                      <select
                        className="flex-1 rounded-lg border px-2 h-8 text-xs bg-background focus:outline-none focus:ring-2 focus:ring-primary/40 hover:bg-accent/40 transition-colors"
                        value={selected[v.name] || ''}
                        onChange={(e)=> setSelected((s)=>({ ...s, [v.name]: e.target.value || undefined }))}
                        aria-label={`Select ${v.name}`}
                      >
                        <option value="">Choose {v.name}</option>
                        {(v.values||[]).map(val => (
                          <option key={val.label} value={val.label}>
                            {val.label}{val.priceDelta ? ` (+$${Number(val.priceDelta).toFixed(2)})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
                {allSelected && (
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                    <span className="truncate pr-2">{currentSku ? `SKU: ${currentSku}` : ''}</span>
                    <span className="shrink-0">Stock: {currentStock}</span>
                  </div>
                )}
              </div>
            )}
          </div>
          
          <div className="flex items-stretch gap-2">
            <Link 
              to={`/product/${product.id}`} 
              className="inline-flex items-center justify-center rounded-lg border-2 border-border px-4 py-2 text-sm font-medium hover:bg-muted/50 hover:border-primary/50 transition-all duration-200 hover:scale-105"
            >
              Details
            </Link>
            {!variants.length && (
              <button
                onClick={() => {
                  const currentStock = getStock(product.id)
                  const existing = (cart || []).find((i) => i.id === product.id)
                  const currentQty = existing?.quantity || 0
                  if (currentStock <= 0) {
                    toast.error('Out of stock')
                    return
                  }
                  if (currentQty + 1 > currentStock) {
                    toast.error(`Only ${currentStock} in stock`)
                    return
                  }
                  addToCart({ ...product, price: computedPrice, selectedVariants: selected }, 1)
                  toast.success(`${product.title} added to cart`)
                }}
                className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-4 py-2 text-sm font-semibold shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
              >
                <ShoppingCart className="size-4 mr-2" />
                Add
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
