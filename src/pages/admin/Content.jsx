import React, { useMemo, useState } from 'react'
import { useStore } from '@/store/store'

export default function AdminContent() {
  const { 
    products, 
    categories, 
    homepage, 
    setFeatured, 
    setTrending, 
    setCategorySection,
    toggleCategorySection
  } = useStore()
  
  const [featured, setFeaturedLocal] = useState(homepage?.featuredIds || [])
  const [trending, setTrendingLocal] = useState(homepage?.trendingIds || [])
  const [categorySections, setCategorySectionsLocal] = useState(homepage?.categorySections || {})
  const [editingSection, setEditingSection] = useState(null)
  
  const byId = useMemo(() => Object.fromEntries(products.map(p => [String(p.id), p])), [products])

  const toggle = (arr, id) => (arr.includes(id) ? arr.filter(x => x !== id) : [...arr, id])

  const save = () => {
    setFeatured(featured)
    setTrending(trending)
    
    // Save all category sections
    Object.entries(categorySections).forEach(([category, sectionData]) => {
      setCategorySection(category, sectionData)
    })
  }

  const reset = () => {
    setFeaturedLocal(homepage?.featuredIds || [])
    setTrendingLocal(homepage?.trendingIds || [])
    setCategorySectionsLocal(homepage?.categorySections || {})
    setEditingSection(null)
  }

  const updateCategorySection = (category, field, value) => {
    setCategorySectionsLocal(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: value
      }
    }))
  }

  const toggleCategorySectionEnabled = (category, enabled) => {
    updateCategorySection(category, 'enabled', enabled)
  }

  const addProductToCategory = (category, productId) => {
    const currentProducts = categorySections[category]?.productIds || []
    if (!currentProducts.includes(productId)) {
      updateCategorySection(category, 'productIds', [...currentProducts, productId])
    }
  }

  const removeProductFromCategory = (category, productId) => {
    const currentProducts = categorySections[category]?.productIds || []
    updateCategorySection(category, 'productIds', currentProducts.filter(id => id !== productId))
  }

  const getProductsByCategory = (category) => {
    return products.filter(p => p.category === category)
  }

  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Content Management</h1>

      {/* Featured Carousel Section */}
      <section className="rounded-lg border ring-1 ring-border/60 bg-card p-6 shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Featured Carousel</h2>
        <p className="text-sm text-muted-foreground mb-4">Pick products to show in the home hero carousel.</p>
        <div className="max-h-80 overflow-auto divide-y border rounded-lg">
          {products.map(p => (
            <label key={p.id} className="flex items-center gap-3 py-3 px-4 hover:bg-gray-50">
              <input 
                type="checkbox" 
                checked={featured.includes(p.id)} 
                onChange={() => setFeaturedLocal(prev => toggle(prev, p.id))} 
              />
              <img src={p.image} alt={p.title} className="w-12 h-12 object-cover rounded" />
              <div className="flex-1">
                <div className="font-medium">{p.title}</div>
                <div className="text-sm text-muted-foreground">{p.category} • ${p.price}</div>
              </div>
            </label>
          ))}
        </div>
      </section>

      {/* Trending Section */}
      <section className="rounded-lg border ring-1 ring-border/60 bg-card p-6 shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Trending Section</h2>
        <p className="text-sm text-muted-foreground mb-4">Select items to appear in the Trending now row.</p>
        <div className="max-h-80 overflow-auto divide-y border rounded-lg">
          {products.map(p => (
            <label key={p.id} className="flex items-center gap-3 py-3 px-4 hover:bg-gray-50">
              <input 
                type="checkbox" 
                checked={trending.includes(p.id)} 
                onChange={() => setTrendingLocal(prev => toggle(prev, p.id))} 
              />
              <img src={p.image} alt={p.title} className="w-12 h-12 object-cover rounded" />
              <div className="flex-1">
                <div className="font-medium">{p.title}</div>
                <div className="text-sm text-muted-foreground">{p.category} • ${p.price}</div>
              </div>
            </label>
          ))}
        </div>
      </section>

      {/* Category Sections */}
      <section className="rounded-lg border ring-1 ring-border/60 bg-card p-6 shadow-sm">
        <h2 className="text-xl font-semibold mb-4">Category Sections</h2>
        <p className="text-sm text-muted-foreground mb-6">Manage product sections for each category on the homepage.</p>
        
        <div className="space-y-6">
          {categories.map(category => {
            const section = categorySections[category] || {
              enabled: false,
              title: `${category} Collection`,
              description: `Discover our amazing ${category.toLowerCase()} collection`,
              productIds: []
            }
            
            return (
              <div key={category} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={section.enabled}
                      onChange={(e) => toggleCategorySectionEnabled(category, e.target.checked)}
                      className="w-5 h-5"
                    />
                    <h3 className="text-lg font-medium">{category}</h3>
                  </div>
                  <button
                    onClick={() => setEditingSection(editingSection === category ? null : category)}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    {editingSection === category ? 'Cancel' : 'Edit'}
                  </button>
                </div>

                {section.enabled && (
                  <div className="space-y-4">
                    {editingSection === category ? (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium mb-1">Section Title</label>
                          <input
                            type="text"
                            value={section.title}
                            onChange={(e) => updateCategorySection(category, 'title', e.target.value)}
                            className="w-full px-3 py-2 border rounded-md"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">Description</label>
                          <textarea
                            value={section.description}
                            onChange={(e) => updateCategorySection(category, 'description', e.target.value)}
                            className="w-full px-3 py-2 border rounded-md h-20"
                          />
                        </div>
                      </div>
                    ) : (
                      <div>
                        <h4 className="font-medium text-gray-900">{section.title}</h4>
                        <p className="text-sm text-gray-600">{section.description}</p>
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium mb-2">Products in this section:</label>
                      <div className="max-h-60 overflow-auto divide-y border rounded-lg">
                        {getProductsByCategory(category).map(p => (
                          <label key={p.id} className="flex items-center gap-3 py-2 px-3 hover:bg-gray-50">
                            <input
                              type="checkbox"
                              checked={section.productIds.includes(p.id)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  addProductToCategory(category, p.id)
                                } else {
                                  removeProductFromCategory(category, p.id)
                                }
                              }}
                            />
                            <img src={p.image} alt={p.title} className="w-10 h-10 object-cover rounded" />
                            <div className="flex-1">
                              <div className="text-sm font-medium">{p.title}</div>
                              <div className="text-xs text-muted-foreground">${p.price}</div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>

      <div className="flex justify-end gap-3">
        <button 
          onClick={reset} 
          className="border rounded-md px-4 py-2 text-sm hover:bg-gray-50"
        >
          Reset
        </button>
        <button 
          onClick={save} 
          className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm hover:bg-primary/90"
        >
          Save Changes
        </button>
      </div>
    </div>
  )
}
