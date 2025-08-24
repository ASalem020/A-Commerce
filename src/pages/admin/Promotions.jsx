import React, { useEffect, useState } from 'react'
import api from '@/api/client'
import { toast } from '@/utils/toast'

export default function AdminPromotions() {
  const [promos, setPromos] = useState([])
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', code: '', percent: 10, max_uses: 1, active: true })

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        const list = await api.listPromotions()
        if (!cancelled && Array.isArray(list)) setPromos(list)
      } catch (err) {
        toast.error(String(err?.message || 'Failed to load promotions'))
      } finally { if (!cancelled) setLoading(false) }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const add = async (e) => {
    e.preventDefault()
    const payload = {
      name: String(form.name||'').trim(),
      code: String(form.code||'').trim().toUpperCase(),
      percent: Math.max(1, Math.min(100, Number(form.percent)||0)),
      max_uses: Math.max(1, Number(form.max_uses)||1),
      active: !!form.active,
    }
    if (!payload.name || !payload.code) {
      toast.error('Name and code are required')
      return
    }
    try {
      const created = await api.createPromotion(payload)
      setPromos(prev => [created, ...prev])
      setForm({ name: '', code: '', percent: 10, max_uses: 1, active: true })
      toast.success('Promotion created')
    } catch (err) {
      toast.error(String(err?.message || 'Failed to create promotion'))
    }
  }

  const remove = async (id) => {
    try {
      await api.deletePromotion(id)
      setPromos(prev => prev.filter(p => String(p.id) !== String(id)))
    } catch (err) {
      toast.error(String(err?.message || 'Failed to delete'))
    }
  }

  return (
    <div className="grid gap-6">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">Promotions</h1>
        <p className="text-sm text-muted-foreground">Create and manage promo codes (server-side)</p>
      </header>

      <form onSubmit={add} className="grid sm:grid-cols-6 gap-3 border ring-1 ring-border/60 rounded-xl p-4 bg-card shadow-sm">
        <input value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} placeholder="Name" className="rounded-md border px-3 py-2 text-sm bg-background col-span-2" />
        <input value={form.code} onChange={(e)=>setForm({...form,code:e.target.value})} placeholder="Code" className="rounded-md border px-3 py-2 text-sm bg-background" />
        <input value={form.percent} onChange={(e)=>setForm({...form,percent:e.target.value})} placeholder="Percent %" type="number" min={1} max={100} className="rounded-md border px-3 py-2 text-sm bg-background" />
        <input value={form.max_uses} onChange={(e)=>setForm({...form,max_uses:e.target.value})} placeholder="Max uses" type="number" min={1} className="rounded-md border px-3 py-2 text-sm bg-background" />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!form.active} onChange={(e)=>setForm({...form,active:e.target.checked})} /> Active
        </label>
        <button className="rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm">Add</button>
      </form>

      <div className="grid gap-2">
        {loading && <p className="text-sm text-muted-foreground">Loading...</p>}
        {promos.map((p)=> (
          <div key={p.id} className="flex items-center justify-between border ring-1 ring-border/60 rounded-lg p-3 bg-card shadow-sm">
            <div className="space-y-0.5">
              <p className="font-medium">{p.name} <span className="text-muted-foreground">({p.code})</span></p>
              <p className="text-sm text-muted-foreground">{p.percent}% off • {p.used_count ?? 0}/{p.max_uses} used • {p.active? 'Active':'Inactive'}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={()=>remove(p.id)} className="text-sm rounded-md border px-3 py-1.5 hover:bg-accent">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
