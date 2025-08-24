import React from 'react'
import { useStore } from '@/store/store'

export default function SearchBox({ placeholder = 'Search products...', onSubmit }) {
  const { searchQuery, setSearchQuery } = useStore()
  const [value, setValue] = React.useState(searchQuery || '')

  // Keep local input in sync if external query changes
  React.useEffect(() => { setValue(searchQuery || '') }, [searchQuery])

  // Realtime: debounce pushing value to global searchQuery
  React.useEffect(() => {
    const id = setTimeout(() => setSearchQuery(value), 200)
    return () => clearTimeout(id)
  }, [value, setSearchQuery])

  const submit = (e) => {
    e?.preventDefault?.()
    onSubmit?.(value)
  }

  return (
    <form onSubmit={submit} className="flex items-center gap-2 w-full">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="flex-1 rounded-md border bg-background px-3 py-2 text-sm"
        aria-label="Search products"
      />
      <button type="submit" className="rounded-md border px-3 py-2 text-sm hover:bg-accent">Search</button>
    </form>
  )
}
