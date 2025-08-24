import React, { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useStore } from '@/store/store'
import ProductCard from '@/components/ProductCard'
import Pagination from '@/components/ui/Pagination'
import Breadcrumbs from '@/components/Breadcrumbs'
import { slugify } from '@/utils/seo'

export default function Category() {
  const { slug } = useParams()
  const { products, categories, filterSortProducts } = useStore()
  const [page, setPage] = useState(1)
  const pageSize = 12

  // Resolve slug -> category name
  const categoryName = useMemo(() => categories.find(c => slugify(c) === slug) || null, [slug, categories])

  const source = useMemo(() => (categoryName ? products.filter(p => p.category === categoryName) : []), [products, categoryName])
  const list = useMemo(() => filterSortProducts(source), [source, filterSortProducts])
  const pageCount = Math.max(1, Math.ceil(list.length / pageSize))
  const items = useMemo(() => list.slice((page - 1) * pageSize, page * pageSize), [list, page])

  useEffect(() => { setPage(1) }, [categoryName, list.length])

  if (!categoryName) {
    return (
      <main className="container mx-auto px-4 py-10">
        <Breadcrumbs items={[{ to: '/', label: 'Home' }, { label: 'Category' }]} />
        <p className="text-muted-foreground">Category not found.</p>
        <Link to="/product-list" className="text-primary hover:underline text-sm">Browse all products</Link>
      </main>
    )
  }

  return (
    <main className="container mx-auto px-4 py-10">
      <Breadcrumbs items={[{ to: '/', label: 'Home' }, { label: categoryName }]} />
      <div className="flex items-end justify-between mb-4">
        <h1 className="text-2xl font-semibold tracking-tight">{categoryName}</h1>
        <span className="text-sm text-muted-foreground">{list.length} items</span>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      <Pagination className="mt-6" page={page} pageCount={pageCount} onChange={setPage} />
    </main>
  )
}
