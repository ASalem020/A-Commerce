import React from 'react'
import { useStore } from '@/store/store'

const options = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating-desc', label: 'Top Rated' },
  { value: 'newest', label: 'Newest' },
]

export default function SortBar() {
  const { sort, setSort } = useStore()
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">Sort</span>
      <select value={sort} onChange={(e)=>{ setSort(e.target.value); window.scrollTo({ top: 0, left: 0, behavior: 'smooth' }) }} className="rounded-md border bg-background px-3 py-2 text-sm">
        {options.map(o => (<option key={o.value} value={o.value}>{o.label}</option>))}
      </select>
    </div>
  )
}
