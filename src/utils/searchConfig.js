// Basic search config: synonyms and normalizers
export const SYNONYMS = [
  ['laptop', 'notebook', 'ultrabook'],
  ['cellphone', 'phone', 'mobile'],
  ['headphones', 'headset', 'earphones', 'earbuds'],
  ['tv', 'television', 'smart tv'],
  ['camera', 'dslr', 'mirrorless'],
]

export function normalize(str = '') {
  return String(str).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
}

export function expandQuery(query = '') {
  const q = normalize(query).trim()
  if (!q) return []
  const terms = q.split(/\s+/)
  const expanded = new Set(terms)
  for (const group of SYNONYMS) {
    if (group.some((g) => terms.includes(g))) {
      for (const g of group) expanded.add(g)
    }
  }
  return Array.from(expanded)
}
