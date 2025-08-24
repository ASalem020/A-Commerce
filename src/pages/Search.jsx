import React, { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useStore } from '@/store/store'
import ProductCard from '@/components/ProductCard'
import Pagination from '@/components/ui/Pagination'
import SearchBox from '@/components/catalog/SearchBox'
import SortBar from '@/components/catalog/SortBar'

function useQuery() {
  const { search } = useLocation()
  return React.useMemo(() => new URLSearchParams(search), [search])
}

export default function Search() {
  const { searchQuery, setSearchQuery, filterSortProducts } = useStore()
  const [page, setPage] = useState(1)
  const pageSize = 12
  const qs = useQuery()

  // Initialize from URL ?q=
  useEffect(() => {
    const q = qs.get('q') || ''
    if (q && q !== searchQuery) setSearchQuery(q)
  }, [qs, searchQuery, setSearchQuery])

  const products = useMemo(() => filterSortProducts(), [filterSortProducts, searchQuery])
  const pageCount = Math.max(1, Math.ceil(products.length / pageSize))
  const items = useMemo(() => products.slice((page - 1) * pageSize, page * pageSize), [products, page])

  useEffect(() => { setPage(1) }, [products.length])

  return (
    <main className="container mx-auto px-4 py-10">
      <div className="mb-6 rounded-xl border bg-card p-3 md:p-4 flex flex-wrap items-center gap-3 justify-between shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Search</h1>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <SearchBox />
          <SortBar />
        </div>
      </div>
      {searchQuery ? (
        <p className="text-sm text-muted-foreground mb-3">Results for "{searchQuery}" — {products.length} item{products.length===1?'':'s'}</p>
      ) : (
        <p className="text-sm text-muted-foreground mb-3">Type in the search box to find products.</p>
      )}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      <Pagination className="mt-6" page={page} pageCount={pageCount} onChange={setPage} />
    </main>
  )
}
