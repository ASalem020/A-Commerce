import React, { useEffect, useMemo, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import PageFade from '@/components/PageFade'
import { useStore } from '@/store/store'
import ProductCard from '@/components/ProductCard'
import Pagination from '@/components/ui/Pagination'
import VariantSelector from '@/components/product/VariantSelector'
import MediaGallery from '@/components/product/MediaGallery'
import QnA from '@/components/product/QnA'
import { toast } from '@/utils/toast'

function AddReviewForm({ productId, onAdd }) {
  const [name, setName] = useState('')
  const [stars, setStars] = useState(5)
  const [text, setText] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!name.trim() || !text.trim()) return
    setSubmitting(true)
    // simulate async
    await new Promise((r) => setTimeout(r, 300))
    onAdd({ id: Date.now(), name: name.trim(), stars: Math.max(1, Math.min(5, Number(stars) || 5)), text: text.trim(), createdAt: new Date().toISOString() })
    setName('')
    setStars(5)
    setText('')
    setSubmitting(false)
  }

  return (
    <form onSubmit={submit} className="rounded-lg border p-4 grid gap-3">
      <h3 className="font-medium">Add a review</h3>
      <div className="grid sm:grid-cols-2 gap-3">
        <input
          type="text"
          className="w-full rounded-md border px-3 py-2 text-sm bg-background"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <select
          className="w-full rounded-md border px-3 py-2 text-sm bg-background"
          value={stars}
          onChange={(e) => setStars(e.target.value)}
        >
          {[5,4,3,2,1].map((s) => (
            <option key={s} value={s}>{s} star{s>1?'s':''}</option>
          ))}
        </select>
      </div>
      <textarea
        className="w-full rounded-md border px-3 py-2 text-sm bg-background min-h-[90px]"
        placeholder="Share your experience"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="flex justify-end">
        <button disabled={submitting || !name.trim() || !text.trim()} className="rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm disabled:opacity-50">
          {submitting ? 'Submitting...' : 'Submit review'}
        </button>
      </div>
    </form>
  )
}

export default function ProductDetails() {
  const { id } = useParams()
  const { products, cart, addToCart, reviews, addReview, getStock, getSku } = useStore()
  const product = useMemo(() => products.find((p) => String(p.id) === String(id)), [id, products])
  const navigate = useNavigate()

  // Compute variants; if none but category is clothing-like, provide sensible defaults
  const variants = useMemo(() => {
    const raw = Array.isArray(product?.variants) ? product.variants : []
    if (raw.length) return raw
    const cat = (product?.category || '').toLowerCase()
    const isClothes = ['clothes', 'apparel', 't-shirts', 'shirts', 'pants', 'fashion', 'hoodies', 'jackets'].includes(cat)
    const isShoes = ['shoes', 'footwear', 'sneakers', 'boots'].includes(cat)
    if (isClothes) {
      return [
        { name: 'Size', values: [ { label: 'S' }, { label: 'M' }, { label: 'L' }, { label: 'XL' } ] },
        { name: 'Color', values: [ { label: 'Black' }, { label: 'White' }, { label: 'Blue' } ] },
      ]
    }
    if (isShoes) {
      return [
        { name: 'Size', values: [ { label: '40' }, { label: '41' }, { label: '42' }, { label: '43' } ] },
        { name: 'Color', values: [ { label: 'Black' }, { label: 'White' } ] },
      ]
    }
    return []
  }, [product])

  const [selected, setSelected] = useState({})
  // Do not auto-select; require explicit user choice

  const computedPrice = useMemo(() => {
    if (!product) return 0
    let price = Number(product.price) || 0
    for (const v of variants) {
      const choice = (v.values || []).find(x => x.label === selected[v.name])
      if (choice && choice.priceDelta) price += Number(choice.priceDelta) || 0
    }
    return price
  }, [product, variants, selected])

  // Variant key, stock and SKU for the current selection
  const allSelected = useMemo(() => {
    if (!variants.length) return true
    return variants.every(v => v?.name && selected?.[v.name])
  }, [variants, selected])
  const variantKey = useMemo(() => {
    if (!product || !variants.length || !allSelected) return null
    const entries = Object.entries(selected || {})
      .filter(([name, val]) => !!name && !!val)
      .sort(([a],[b]) => a.localeCompare(b))
    if (!entries.length) return null
    return entries.map(([k,v])=>`${k}:${v}`).join('|')
  }, [product, variants, selected, allSelected])

  const currentStock = useMemo(() => {
    if (!product) return 0
    if (variants.length && !variantKey) return 0
    return getStock(product.id, variantKey)
  }, [product, variants.length, variantKey, getStock])

  const currentSku = useMemo(() => {
    if (!product) return ''
    return getSku(product.id, variantKey)
  }, [product, variantKey, getSku])

  const avgRating = useMemo(() => {
    const list = reviews?.[product?.id] || []
    if (!list.length) return null
    const sum = list.reduce((a, c) => a + (Number(c.stars) || 0), 0)
    return sum / list.length
  }, [reviews, product?.id])

  // Recommended: only items from the same category, excluding current
  const recs = useMemo(() => {
    if (!product) return []
    return products.filter((p) => p.category === product.category && p.id !== product.id)
  }, [product, products])

  const pageSize = 4
  const [page, setPage] = useState(1)
  const pageCount = Math.max(1, Math.ceil(recs.length / pageSize))
  const pageItems = useMemo(() => recs.slice((page - 1) * pageSize, page * pageSize), [recs, page])
  
  React.useEffect(() => { setPage(1) }, [recs.length])

  if (!product) {
    return (
      <main className="container mx-auto px-4 py-16">
        <p className="text-muted-foreground">Product not found.</p>
        <Link to="/" className="text-primary hover:underline">Go home</Link>
      </main>
    )
  }

  return (
    <main className="container mx-auto px-4 py-10">
      <div className="grid lg:grid-cols-2 gap-8">
        <MediaGallery product={product} />
        <div className="space-y-4">
          <div>
            <div className="text-sm text-muted-foreground mb-1">{product.category}</div>
            <h1 className="text-2xl font-semibold tracking-tight">{product.title}</h1>
            <div className="text-2xl font-bold mt-2">${computedPrice.toFixed(2)}</div>
            {(currentSku || variants.length) && (
              <div className="mt-1 text-xs text-muted-foreground">
                {currentSku ? `SKU: ${currentSku}` : null}
                {variants.length ? `${currentSku ? ' • ' : ''}Stock: ${currentStock}` : null}
              </div>
            )}
          </div>
          <p className="text-sm text-foreground/80">{product.description || 'High quality product with great features and modern design.'}</p>

          {/* Variant selector */}
          <VariantSelector product={{ ...product, variants }} selected={selected} onChange={setSelected} />

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => {
                if (currentStock <= 0) {
                  toast.error('Out of stock')
                  return
                }
                const existing = (cart || []).find((i) => i.id === product.id)
                const currentQty = existing?.quantity || 0
                if (currentQty + 1 > currentStock) {
                  toast.error(`Only ${currentStock} in stock`)
                  return
                }
                addToCart({ ...product, price: computedPrice, selectedVariants: selected }, 1)
                toast.success(`${product.title} added to cart`)
              }}
              disabled={(variants.length > 0 && (!allSelected || currentStock <= 0))}
              className="group inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-6 py-3 text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {variants.length > 0 && !allSelected ? 'Choose options' : (variants.length > 0 && currentStock <= 0 ? 'Out of stock' : 'Add to cart')}
            </button>
            <button
              onClick={() => {
                if (currentStock <= 0) {
                  toast.error('Out of stock')
                  return
                }
                const existing = (cart || []).find((i) => i.id === product.id)
                const currentQty = existing?.quantity || 0
                if (currentQty + 1 > currentStock) {
                  toast.error(`Only ${currentStock} in stock`)
                  return
                }
                addToCart({ ...product, price: computedPrice, selectedVariants: selected }, 1)
                toast.success(`${product.title} added to cart`)
                navigate('/checkout')
              }}
              disabled={(variants.length > 0 && (!allSelected || currentStock <= 0))}
              className="inline-flex items-center justify-center rounded-xl border-2 border-border px-6 py-3 text-base font-semibold hover:bg-muted/50 hover:border-primary/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {variants.length > 0 && !allSelected ? 'Choose options' : (variants.length > 0 && currentStock <= 0 ? 'Out of stock' : 'Buy now')}
            </button>
          </div>
        </div>
      </div>

      {/* Guide */}
      <section className="mt-12 grid gap-4">
        <div>
          <h2 className="text-xl font-semibold">Guide</h2>
          <p className="text-sm text-muted-foreground">How to get the most out of your {product.category?.toLowerCase() || 'product'}</p>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="rounded-lg border p-4">
            <h3 className="font-medium mb-2">1. Setup</h3>
            <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
              <li>Unbox and inspect contents.</li>
              <li>Charge or power the device.</li>
              <li>Follow quick start pairing/connection.</li>
            </ul>
          </div>
          <div className="rounded-lg border p-4">
            <h3 className="font-medium mb-2">2. Optimize</h3>
            <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
              <li>Tune settings for best performance.</li>
              <li>Update firmware/software if available.</li>
              <li>Use recommended accessories.</li>
            </ul>
          </div>
          <div className="rounded-lg border p-4">
            <h3 className="font-medium mb-2">3. Care</h3>
            <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
              <li>Clean with a soft dry cloth.</li>
              <li>Avoid extreme heat and moisture.</li>
              <li>Store in a protective case when not in use.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Q&A */}
      <section className="mt-12">
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Q&A</h2>
            <p className="text-sm text-muted-foreground">Questions about this product</p>
          </div>
        </div>
        <QnA productId={product.id} />
      </section>

      {/* Reviews */}
      <section className="mt-12">
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Reviews</h2>
            <p className="text-sm text-muted-foreground">What customers are saying</p>
          </div>
          <div className="text-sm flex items-center gap-3">
            {avgRating != null && (
              <span>Avg rating: <span className="font-medium">{avgRating.toFixed(1)}</span> / 5</span>
            )}
            <span className="text-muted-foreground">({(reviews?.[product.id]?.length || 0)} user review{(reviews?.[product.id]?.length || 0) === 1 ? '' : 's'})</span>
          </div>
        </div>
        {/* Add review form */}
        <AddReviewForm productId={product.id} onAdd={(r) => addReview(product.id, r)} />

        <div className="grid md:grid-cols-3 gap-4 mt-4">
          {/* User reviews first */}
          {(reviews?.[product.id] || []).map((r) => (
            <div key={r.id} className="rounded-lg border ring-1 ring-border/60 bg-card p-4 shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium">{r.name}</span>
                <span className="text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="text-amber-500 text-sm mb-2">
                {'★★★★★☆☆☆☆☆'.slice(5 - Math.max(0, Math.min(5, r.stars)), 10 - Math.max(0, Math.min(5, r.stars)))}
              </div>
              <p className="text-sm text-foreground/80">{r.text}</p>
            </div>
          ))}
          {/* Mock reviews as highlights */}
          {[{
            id: 1, name: 'Alex P.', stars: Math.max(1, Math.round((avgRating ?? 4.5))), text: 'Great build quality and excellent performance. Totally worth it!'
          }, {
            id: 2, name: 'Samira K.', stars: Math.max(1, Math.round((avgRating ?? 4.2) - 0.5)), text: 'Looks premium, works as expected. Battery could be better.'
          }, {
            id: 3, name: 'Diego R.', stars: Math.max(1, Math.round((avgRating ?? 4.0) - 1)), text: 'Solid value for money. Easy to set up and use.'
          }].map((r) => (
            <div key={r.id} className="rounded-lg border ring-1 ring-border/60 bg-card p-4 shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium">{r.name}</span>
                <span className="text-xs text-muted-foreground">Verified buyer</span>
              </div>
              <div className="text-amber-500 text-sm mb-2">
                {'★★★★★☆☆☆☆☆'.slice(5 - Math.max(0, Math.min(5, r.stars)), 10 - Math.max(0, Math.min(5, r.stars)))}
              </div>
              <p className="text-sm text-foreground/80">{r.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recommended with pagination */}
      <section className="mt-14">
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Recommended for you</h2>
            <p className="text-sm text-muted-foreground">Similar items you may like</p>
          </div>
          <Pagination page={page} pageCount={pageCount} onChange={setPage} scrollToTop={false} />
        </div>
        {recs.length === 0 ? (
          <p className="text-muted-foreground">No recommendations available.</p>
        ) : (
          <PageFade k={`recs-${page}`}>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {pageItems.map((rp) => (
                <ProductCard key={rp.id} product={rp} />
              ))}
            </div>
          </PageFade>
        )}
      </section>
    </main>
  )
}
