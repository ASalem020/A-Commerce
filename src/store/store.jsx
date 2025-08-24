import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { expandQuery, normalize } from '@/utils/searchConfig'
import { toast } from '@/utils/toast'
import api from '@/api/client'
import { products as sampleProducts } from '@/assets/data/products'

const THEME_KEY = 'ecom_theme'
const CART_KEY = 'ecom_cart'
const ORDERS_KEY = 'ecom_orders'
const REVIEWS_KEY = 'ecom_reviews'
const WISHLIST_KEY = 'ecom_wishlist'
const USER_KEY = 'ecom_user'
const INVENTORY_KEY = 'ecom_inventory'
const INVENTORY_VARIANTS_KEY = 'ecom_inventory_variants'
const SKUS_KEY = 'ecom_skus'
const PRODUCTS_KEY = 'ecom_products'
const CATEGORIES_KEY = 'ecom_categories'
const HOMEPAGE_KEY = 'ecom_homepage'
const QNA_KEY = 'ecom_qna'
const CACHE_KEY = 'ecom_cache'
const AUDIT_LOG_KEY = 'ecom_audit_log'

const StoreContext = createContext(null)

// Enhanced error handling
class StoreError extends Error {
  constructor(message, code, details = {}) {
    super(message)
    this.name = 'StoreError'
    this.code = code
    this.details = details
    this.timestamp = new Date()
  }
}

// Cache management
class CacheManager {
  constructor() {
    this.cache = new Map()
    this.maxSize = 100
    this.ttl = 5 * 60 * 1000 // 5 minutes
  }

  set(key, value, ttl = this.ttl) {
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value
      this.cache.delete(firstKey)
    }
    
    this.cache.set(key, {
      value,
      timestamp: Date.now(),
      ttl
    })
  }

  get(key) {
    const item = this.cache.get(key)
    if (!item) return null
    
    if (Date.now() - item.timestamp > item.ttl) {
      this.cache.delete(key)
      return null
    }
    
    return item.value
  }

  clear() {
    this.cache.clear()
  }

  getStats() {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      keys: Array.from(this.cache.keys())
    }
  }
}

// WebSocket manager
class WebSocketManager {
  constructor(store) {
    this.store = store
    this.ws = null
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
    this.reconnectDelay = 1000
    this.isConnecting = false
  }

  connect() {
    if (this.isConnecting || this.ws?.readyState === WebSocket.OPEN) return

    // Feature flag and URL from Vite env
    const enabled = (import.meta.env.VITE_WS_ENABLED === 'true') || import.meta.env.PROD
    const WS_URL = import.meta.env.VITE_WS_URL
    if (!enabled) {
      // Disabled in dev unless explicitly enabled
      return
    }
    if (!WS_URL) {
      console.warn('WebSocket disabled: VITE_WS_URL not set')
      return
    }

    this.isConnecting = true
    
    try {
      this.ws = new WebSocket(WS_URL)
      
      this.ws.onopen = () => {
        console.log('WebSocket connected')
        this.isConnecting = false
        this.reconnectAttempts = 0
        this.authenticate()
      }
      
      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          this.handleMessage(data)
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error)
        }
      }
      
      this.ws.onclose = () => {
        console.log('WebSocket disconnected')
        this.isConnecting = false
        this.attemptReconnect()
      }
      
      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        this.isConnecting = false
      }
    } catch (error) {
      console.error('Failed to create WebSocket:', error)
      this.isConnecting = false
    }
  }

  authenticate() {
    if (this.ws?.readyState === WebSocket.OPEN) {
      const user = this.store.getUser()
      if (user?.id) {
        this.ws.send(JSON.stringify({
          type: 'auth',
          userId: user.id,
          role: user.role
        }))
      }
    }
  }

  handleMessage(data) {
    switch (data.type) {
      case 'order_update':
        this.store.handleOrderUpdate(data.order)
        break
      case 'inventory_update':
        this.store.handleInventoryUpdate(data.inventory)
        break
      case 'stock_alert':
        this.store.handleStockAlert(data.alert)
        break
      case 'user_activity':
        this.store.handleUserActivity(data.activity)
        break
      default:
        console.log('Unknown WebSocket message type:', data.type)
    }
  }

  attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('Max reconnection attempts reached')
      return
    }
    
    this.reconnectAttempts++
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1)
    
    setTimeout(() => {
      console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)
      this.connect()
    }, delay)
  }

  disconnect() {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
  }

  send(message) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message))
    }
  }
}

// Audit logging
class AuditLogger {
  constructor() {
    this.logs = this.loadLogs()
    this.maxLogs = 1000
  }

  log(action, details, userId, userRole) {
    const logEntry = {
      id: Date.now() + Math.random(),
      timestamp: new Date().toISOString(),
      action,
      details,
      userId,
      userRole,
      ip: this.getClientIP(),
      userAgent: navigator.userAgent
    }
    
    this.logs.unshift(logEntry)
    
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(0, this.maxLogs)
    }
    
    this.saveLogs()
    
    // In production, send to backend
    this.sendToBackend(logEntry)
  }

  getLogs(filters = {}) {
    let filtered = this.logs
    
    if (filters.action) {
      filtered = filtered.filter(log => log.action === filters.action)
    }
    
    if (filters.userId) {
      filtered = filtered.filter(log => log.userId === filters.userId)
    }
    
    if (filters.startDate) {
      filtered = filtered.filter(log => new Date(log.timestamp) >= new Date(filters.startDate))
    }
    
    if (filters.endDate) {
      filtered = filtered.filter(log => new Date(log.timestamp) <= new Date(filters.endDate))
    }
    
    return filtered
  }

  loadLogs() {
    try {
      const stored = localStorage.getItem(AUDIT_LOG_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  }

  saveLogs() {
    try {
      localStorage.setItem(AUDIT_LOG_KEY, JSON.stringify(this.logs))
    } catch (error) {
      console.error('Failed to save audit logs:', error)
    }
  }

  getClientIP() {
    // In production, this would come from your backend
    return '127.0.0.1'
  }

  async sendToBackend(logEntry) {
    try {
      await api.auditLog(logEntry)
    } catch (error) {
      console.error('Failed to send audit log to backend:', error)
    }
  }
}

// Enhanced localStorage with error handling
function readLS(key, fallback) {
  try {
    const v = localStorage.getItem(key)
    return v ? JSON.parse(v) : fallback
  } catch (error) {
    console.error(`Failed to read localStorage key ${key}:`, error)
    return fallback
  }
}

function writeLS(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.error(`Failed to write localStorage key ${key}:`, error)
    return false
  }
}

export function StoreProvider({ children }) {
  const [theme, setTheme] = useState(() => readLS(THEME_KEY, 'light'))
  const [cart, setCart] = useState(() => readLS(CART_KEY, []))
  const [orders, setOrders] = useState(() => readLS(ORDERS_KEY, []))
  const [reviews, setReviews] = useState(() => {
    const stored = readLS(REVIEWS_KEY, null)
    if (stored !== null) return stored
    
    // Initialize with sample review data
    const sampleReviews = {}
    sampleProducts.forEach(product => {
      const reviewCount = Math.floor(Math.random() * 50) + 10 // Random review count between 10-60
      const reviews = []
      for (let i = 0; i < reviewCount; i++) {
        reviews.push({
          id: `r-${product.id}-${i}`,
          stars: Math.floor(Math.random() * 2) + 4, // Random rating between 4-5 stars
          comment: `Great product! Highly recommend.`,
          author: `User${i + 1}`,
          date: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString()
        })
      }
      sampleReviews[product.id] = reviews
    })
    return sampleReviews
  })
  const [wishlist, setWishlist] = useState(() => readLS(WISHLIST_KEY, []))
  const [user, setUser] = useState(() => readLS(USER_KEY, { id: null, name: null, role: 'user' }))
  const [inventory, setInventory] = useState(() => {
    const stored = readLS(INVENTORY_KEY, null)
    if (stored !== null) return stored
    
    // Initialize with sample inventory data
    const sampleInventory = {}
    sampleProducts.forEach(product => {
      sampleInventory[product.id] = Math.floor(Math.random() * 50) + 10 // Random stock between 10-60
    })
    return sampleInventory
  })
  const [inventoryV, setInventoryV] = useState(() => readLS(INVENTORY_VARIANTS_KEY, {}))
  const [skus, setSkus] = useState(() => readLS(SKUS_KEY, {}))
  const [products, setProducts] = useState(() => {
    const stored = readLS(PRODUCTS_KEY, null)
    if (stored !== null) return stored
    
    // Add missing fields to sample products
    const enhancedSampleProducts = sampleProducts.map(product => ({
      ...product,
      createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      description: product.description || `High-quality ${product.category.toLowerCase()} for everyday use.`,
      brand: product.brand || 'TechShop',
      sku: product.sku || `TS-${product.id.replace('p-', '')}`,
      tags: product.tags || [product.category.toLowerCase(), 'tech', 'electronics'],
      images: product.images || [product.image],
      isActive: true,
      isFeatured: product.id === 'p-001' || product.id === 'p-003' || product.id === 'p-010',
      isTrending: product.id === 'p-004' || product.id === 'p-007' || product.id === 'p-012'
    }))
    
    return enhancedSampleProducts
  })
  const [categories, setCategories] = useState(() => readLS(CATEGORIES_KEY, ['Audio', 'Wearables', 'Monitors', 'Accessories', 'Chargers', 'Storage', 'Cameras', 'Smart Home', 'Drones', 'Gaming', 'Lighting', 'Printers', 'Tablets', 'Laptops']))
  const [homepage, setHomepage] = useState(() => readLS(HOMEPAGE_KEY, {
    featuredIds: ['p-001', 'p-003', 'p-010', 'p-020', 'p-022', 'p-030'],
    trendingIds: ['p-001', 'p-003', 'p-004', 'p-007', 'p-010', 'p-012', 'p-015', 'p-019', 'p-020', 'p-022', 'p-027', 'p-030'],
    categorySections: {
      'Audio': {
        enabled: true,
        title: 'Audio Collection',
        description: 'Premium audio equipment for music lovers',
        productIds: ['p-001', 'p-002', 'p-003', 'p-004', 'p-005', 'p-006']
      },
      'Wearables': {
        enabled: true,
        title: 'Smart Wearables',
        description: 'Stay connected with our latest wearables',
        productIds: ['p-007', 'p-008', 'p-009', 'p-010', 'p-011', 'p-012']
      },
      'Monitors': {
        enabled: true,
        title: 'Professional Monitors',
        description: 'Crystal clear displays for work and entertainment',
        productIds: ['p-013', 'p-014', 'p-015', 'p-016', 'p-017', 'p-018']
      },
      'Accessories': {
        enabled: true,
        title: 'Essential Accessories',
        description: 'Complete your setup with quality accessories',
        productIds: ['p-019', 'p-020', 'p-021', 'p-022', 'p-023', 'p-024']
      }
    }
  }))
  const [qna, setQna] = useState(() => readLS(QNA_KEY, {}))
  
  // Enhanced state
  const [loading, setLoading] = useState({ products: false, categories: false })
  const [errors, setErrors] = useState({ products: null, categories: null })
  const [cache] = useState(() => new CacheManager())
  const [auditLogger] = useState(() => new AuditLogger())

  // Enhanced error boundary (moved up so it can be safely referenced by later hooks)
  const handleError = useCallback((error, context) => {
    console.error(`Store error in ${context}:`, error)
    const storeError = new StoreError(
      error.message || 'An unexpected error occurred',
      error.code || 'UNKNOWN_ERROR',
      { context, originalError: error }
    )
    setErrors(prev => ({ ...prev, [context]: storeError }))
    // Log to audit system
    auditLogger.log('error', {
      message: storeError.message,
      code: storeError.code,
      context,
      stack: error.stack
    }, user?.id, user?.role)
    // Show user-friendly error message
    toast.error(`Error: ${storeError.message}`)
    return storeError
  }, [auditLogger, user])

  // Catalog filters/search/sort
  const [searchQuery, setSearchQuery] = useState('')
  const [sort, setSort] = useState('relevance')
  const [filters, setFilters] = useState({
    categories: [],
    price: [0, 999999],
    rating: 0,
    inStock: false,
  })

  // WebSocket message handlers
  const handleOrderUpdate = useCallback((orderUpdate) => {
    setOrders(prev => {
      const index = prev.findIndex(o => o.id === orderUpdate.id)
      if (index >= 0) {
        const updated = [...prev]
        updated[index] = { ...updated[index], ...orderUpdate }
        return updated
      }
      return prev
    })
    
    toast.success(`Order #${orderUpdate.id} updated: ${orderUpdate.status}`)
  }, [])

  // Backend mapping helpers
  const ensureCategoryId = useCallback(async (categoryName) => {
    if (!categoryName) return null
    try {
      const cats = await api.listCategories().catch(() => [])
      const found = Array.isArray(cats) ? cats.find(c => c.name === categoryName) : null
      if (found) return found.id
      const created = await api.createCategory({ name: categoryName })
      return created?.id ?? null
    } catch (e) {
      console.warn('ensureCategoryId failed:', e)
      return null
    }
  }, [])

  const mapProductFromResponse = useCallback((p) => ({
    id: p.id,
    title: p.title,
    description: p.description || '',
    price: Number(p.price ?? 0),
    category: p.category?.name || 'Uncategorized',
    // Derive media arrays
    assets: (Array.isArray(p.assets) && p.assets.length
      ? p.assets
      : (Array.isArray(p.media) ? p.media : [])
    )
      .filter(a => a && a.url)
      .map(a => ({ type: a.type || 'image', url: a.url, thumb: a.thumb || a.thumbnail || undefined, alt: a.alt || p.title })),
    images: (Array.isArray(p.assets) && p.assets.length ? p.assets : (Array.isArray(p.media) ? p.media : []))
      .filter(a => a && a.url)
      .map(a => a.url),
    image: ((Array.isArray(p.assets) && p.assets[0]?.url) || p.media?.[0]?.url || null),
    sku: p.variants?.[0]?.sku || '',
    isActive: p.active !== false,
    isFeatured: false,
    isTrending: false,
    createdAt: p.created_at || p.createdAt,
    updatedAt: p.updated_at || p.updatedAt,
    // Add variant-related fields
    variants: p.option_groups?.map(og => ({
      name: og.name,
      values: og.values?.map(v => ({ label: v.label })) || []
    })) || [],
    variantInventory: p.variant_inventory || {},
  }), [])

  const mapProductToPayload = useCallback(async (productData = {}) => {
    const payload = {}
    
    // Validate required fields
    if (!productData.title?.trim()) {
      throw new StoreError('Product title is required', 'VALIDATION_ERROR')
    }
    if (!productData.description?.trim()) {
      throw new StoreError('Product description is required', 'VALIDATION_ERROR')
    }
    if (typeof productData.price !== 'number' || productData.price <= 0) {
      throw new StoreError('Product price must be a positive number', 'VALIDATION_ERROR')
    }
    if (!productData.category?.trim()) {
      throw new StoreError('Product category is required', 'VALIDATION_ERROR')
    }
    if (!Array.isArray(productData.images) || productData.images.length === 0) {
      throw new StoreError('At least one product image is required', 'VALIDATION_ERROR')
    }
    
    // Only include fields that are explicitly provided
    if (Object.prototype.hasOwnProperty.call(productData, 'title')) payload.title = productData.title.trim()
    if (Object.prototype.hasOwnProperty.call(productData, 'description')) payload.description = productData.description.trim()
    if (Object.prototype.hasOwnProperty.call(productData, 'price')) payload.price = productData.price
    if (Object.prototype.hasOwnProperty.call(productData, 'comparePrice')) payload.compare_at_price = productData.comparePrice
    if (Object.prototype.hasOwnProperty.call(productData, 'isActive')) payload.active = productData.isActive

    if (Object.prototype.hasOwnProperty.call(productData, 'category')) {
      const category_id = await ensureCategoryId(productData.category)
      if (category_id) payload.category_id = category_id
    }

    if (Array.isArray(productData.images)) {
      payload.assets_update = productData.images.map((url, idx) => ({ url, sort: idx }))
    }

    // Handle variants properly
    if (Array.isArray(productData.variants) && productData.variants.length > 0) {
      // Convert frontend variant format to backend format
      const variantCombinations = []
      const variantInventory = {}
      
      // Generate combinations from variant groups
      const cleanVariants = productData.variants
        .filter(v => (v.name || '').trim())
        .map(v => ({
          name: v.name.trim(),
          values: (v.values || []).map(x => (x.label || '').trim()).filter(Boolean)
        }))
        .filter(v => v.values.length > 0)
      
      if (cleanVariants.length > 0) {
        // Cartesian product of values
        const cartesian = (arrs) => arrs.reduce((acc, curr) => acc.flatMap(a => curr.map(b => [...a, b])), [[]])
        const valueSets = cleanVariants.map(v => v.values)
        const combos = cartesian(valueSets)
        
        combos.forEach(values => {
          const parts = values.map((val, i) => `${cleanVariants[i].name}: ${val}`)
          const key = parts.join(' | ')
          
          variantCombinations.push({
            key,
            sku: productData.sku || '',
            stock: productData.variantInventory?.[key] || 0,
            price_delta: 0
          })
          
          // Also populate variant inventory
          variantInventory[key] = productData.variantInventory?.[key] || 0
        })
        
        payload.variants_update = variantCombinations
        payload.variant_inventory_update = variantInventory
        payload.option_groups_update = productData.variants
      }
    }

    if (Object.prototype.hasOwnProperty.call(productData, 'stock')) {
      payload.stock = Math.max(0, parseInt(productData.stock, 10) || 0)
    }

    return payload
  }, [ensureCategoryId])

  // Inventory-only updater to avoid wiping other product fields
  const updateInventory = useCallback(async (productId, { variantInventory, stock } = {}) => {
    try {
      const invPayload = {}
      if (variantInventory && typeof variantInventory === 'object') {
        invPayload.variant_inventory_update = variantInventory
      }
      if (typeof stock !== 'undefined') {
        invPayload.stock = Math.max(0, parseInt(stock, 10) || 0)
      }
      if (!Object.keys(invPayload).length) return true

      await api.updateProduct(productId, invPayload)
      // Local sync (do not touch products array)
      const entries = Object.entries(variantInventory || {})
      if (entries.length) {
        let total = 0
        for (const [key, qtyVal] of entries) {
          const qty = Math.max(0, parseInt(qtyVal, 10) || 0)
          setInventoryV(prev => ({ ...prev, [`${productId}::${key}`]: qty }))
          total += qty
        }
        setInventory(prev => ({ ...prev, [productId]: total }))
      } else if (typeof stock !== 'undefined') {
        const qty = Math.max(0, parseInt(stock, 10) || 0)
        setInventory(prev => ({ ...prev, [productId]: qty }))
      }

      auditLogger.log('inventory_updated', { productId }, user?.id, user?.role)
      return true
    } catch (error) {
      handleError(error, 'update_inventory')
      throw error
    }
  }, [auditLogger, handleError])

  const handleInventoryUpdate = useCallback((inventoryUpdate) => {
    setInventory(prev => ({ ...prev, ...inventoryUpdate }))
    
    if (inventoryUpdate.lowStock) {
      toast.warning(`Low stock alert: ${inventoryUpdate.productName}`)
    }
  }, [])

  const handleStockAlert = useCallback((alert) => {
    toast.error(`Stock alert: ${alert.message}`, {
      duration: 10000,
      action: {
        label: 'View',
        onClick: () => {
          // Navigate to inventory page
          window.location.href = '/admin/inventory'
        }
      }
    })
  }, [])

  const handleUserActivity = useCallback((activity) => {
    auditLogger.log('user_activity', activity, activity.userId, activity.userRole)
  }, [auditLogger])

  // Initialize WebSocket manager after handlers are defined
  const wsManager = useMemo(() => new WebSocketManager({ 
    getUser: () => user,
    handleOrderUpdate: handleOrderUpdate,
    handleInventoryUpdate: handleInventoryUpdate,
    handleStockAlert: handleStockAlert,
    handleUserActivity: handleUserActivity
  }), [user, handleOrderUpdate, handleInventoryUpdate, handleStockAlert, handleUserActivity])

  // Enhanced data persistence with error handling
  const persistData = useCallback((key, data) => {
    const success = writeLS(key, data)
    if (!success) {
      setErrors(prev => ({ ...prev, [key]: 'Failed to save data locally' }))
      toast.error('Failed to save data locally')
    }
    return success
  }, [])

  // Persist to localStorage with error handling
  useEffect(() => {
    persistData(THEME_KEY, theme)
    const root = document.documentElement
    if (theme === 'dark') root.classList.add('dark')
    else root.classList.remove('dark')
  }, [theme, persistData])

  useEffect(() => {
    persistData(CART_KEY, cart)
  }, [cart, persistData])

  useEffect(() => {
    persistData(ORDERS_KEY, orders)
  }, [orders, persistData])

  useEffect(() => {
    persistData(REVIEWS_KEY, reviews)
  }, [reviews, persistData])

  useEffect(() => {
    persistData(WISHLIST_KEY, wishlist)
  }, [wishlist, persistData])

  useEffect(() => {
    persistData(USER_KEY, user)
  }, [user, persistData])

  useEffect(() => {
    persistData(INVENTORY_KEY, inventory)
  }, [inventory, persistData])

  useEffect(() => {
    persistData(INVENTORY_VARIANTS_KEY, inventoryV)
  }, [inventoryV, persistData])

  useEffect(() => {
    persistData(SKUS_KEY, skus)
  }, [skus, persistData])

  useEffect(() => {
    persistData(PRODUCTS_KEY, products)
  }, [products, persistData])

  useEffect(() => {
    persistData(CATEGORIES_KEY, categories)
  }, [categories, persistData])

  useEffect(() => {
    persistData(HOMEPAGE_KEY, homepage)
  }, [homepage, persistData])

  useEffect(() => {
    persistData(QNA_KEY, qna)
  }, [qna, persistData])

  // Initial data load from backend (soft-fail to local data)
  useEffect(() => {
    let cancelled = false
    const loadAll = async () => {
      try {
        const [cats, prods, ords, revs] = await Promise.all([
          api.listCategories().catch(() => []),
          api.listProducts().catch(() => []),
          api.listOrders?.().catch(() => []),
          api.listReviews?.().catch(() => [])
        ])

        if (cancelled) return

        if (Array.isArray(cats) && cats.length) {
          const names = cats.map(c => c.name).filter(Boolean)
          if (names.length) setCategories(names)
        }

        if (Array.isArray(prods) && prods.length) {
          const mapped = prods.map(p => ({
            id: p.id,
            title: p.title,
            price: Number(p.price ?? 0),
            category: p.category?.name || 'Uncategorized',
            assets: Array.isArray(p.assets) && p.assets.length
              ? p.assets.map(a => ({ type: a.type || 'image', url: a.url, thumb: a.thumb || a.thumbnail || undefined, alt: a.alt || p.title }))
              : (Array.isArray(p.media) ? p.media.map(a => ({ type: a.type || 'image', url: a.url, thumb: a.thumb || a.thumbnail || undefined, alt: a.alt || p.title })) : []),
            images: (Array.isArray(p.assets) && p.assets.length ? p.assets : (Array.isArray(p.media) ? p.media : []))
              .filter(a => a && a.url)
              .map(a => a.url),
            image: ((Array.isArray(p.assets) && p.assets[0]?.url) || p.media?.[0]?.url || ''),
            sku: p.variants?.[0]?.sku || '',
            isActive: p.active !== false,
            isFeatured: false,
            isTrending: false,
            createdAt: p.created_at || p.createdAt,
            updatedAt: p.updated_at || p.updatedAt,
          }))
          setProducts(mapped)

          // Build inventory maps from backend variant inventory
          const inv = {}
          const invV = {}
          for (const p of prods) {
            // variant_inventory: { key: stock }
            const vmap = p.variant_inventory || {}
            let total = 0
            for (const [key, stock] of Object.entries(vmap)) {
              const qty = Math.max(0, parseInt(stock || 0, 10))
              invV[`${p.id}::${key}`] = qty
              total += qty
            }
            // Fallback: if no variant inventory, try p.variants list
            if (!Object.keys(vmap).length && Array.isArray(p.variants)) {
              for (const v of p.variants) {
                const qty = Math.max(0, parseInt(v.stock || 0, 10))
                invV[`${p.id}::${v.key}`] = qty
                total += qty
              }
            }
            inv[p.id] = total
          }
          if (Object.keys(inv).length) setInventory(prev => ({ ...prev, ...inv }))
          if (Object.keys(invV).length) setInventoryV(prev => ({ ...prev, ...invV }))
        }

        if (Array.isArray(ords) && ords.length) {
          // Keep as-is; store uses id, status, total, createdAt
          const mappedOrders = ords.map(o => ({
            ...o,
            id: o.id,
            status: o.status || 'pending',
            total: Number(o.total ?? o.amount ?? 0),
            createdAt: o.created_at || o.createdAt || new Date().toISOString(),
          }))
          setOrders(mappedOrders)
        }

        if (Array.isArray(revs) && revs.length) {
          // Transform to reviews dictionary keyed by product id
          const byProduct = {}
          for (const r of revs) {
            const pid = r.product || r.product_id || r.productId
            if (!pid) continue
            const entry = {
              id: r.id,
              stars: r.rating || r.stars || 0,
              comment: r.comment || r.text || '',
              author: r.user_name || r.user?.name || 'Anonymous',
              date: r.created_at || r.createdAt || new Date().toISOString()
            }
            byProduct[pid] = byProduct[pid] || []
            byProduct[pid].push(entry)
          }
          setReviews(prev => ({ ...prev, ...byProduct }))
        }
      } catch (error) {
        console.warn('Initial data load failed, using local data:', error)
      }
    }
    loadAll()
    return () => { cancelled = true }
  }, [setCategories, setProducts, setOrders, setReviews])

  // WebSocket connection management
  useEffect(() => {
    if (user?.role === 'admin') {
      wsManager.connect()
    }
    
    return () => {
      wsManager.disconnect()
    }
  }, [user?.role, wsManager])

  // Enhanced error boundary (moved earlier in file)

  // Enhanced data fetching with caching
  const fetchWithCache = useCallback(async (key, fetcher, ttl = 5 * 60 * 1000) => {
    // Check cache first
    const cached = cache.get(key)
    if (cached) {
      return cached
    }
    
    try {
      const data = await fetcher()
      cache.set(key, data, ttl)
      return data
    } catch (error) {
      handleError(error, `fetch_${key}`)
      throw error
    }
  }, [cache, handleError])

  // Enhanced product management
  const addProduct = useCallback(async (productData) => {
    try {
      setLoading(prev => ({ ...prev, products: true }))
      
      // Validate product data
      if (!productData.title || !productData.price || !productData.category) {
        throw new StoreError('Missing required product information', 'VALIDATION_ERROR')
      }
      
      // Create product via API
      const payload = await mapProductToPayload(productData)
      const created = await api.createProduct(payload)
      const newProduct = mapProductFromResponse(created)
      
      setProducts(prev => [...prev, newProduct])
      
      // Log the action
      auditLogger.log('product_added', {
        productId: newProduct.id,
        productName: newProduct.title,
        category: newProduct.category,
        price: newProduct.price
      }, user?.id, user?.role)
      
      // Notify other admins via WebSocket
      wsManager.send({
        type: 'product_added',
        product: newProduct,
        adminId: user?.id
      })
      
      return newProduct
    } catch (error) {
      handleError(error, 'add_product')
      throw error
    } finally {
      setLoading(prev => ({ ...prev, products: false }))
    }
  }, [user, auditLogger, wsManager, handleError, mapProductToPayload, mapProductFromResponse])

  // Enhanced order management with workflow validation
  const updateOrderStatus = useCallback((orderId, newStatus, adminId = user?.id) => {
    try {
      const validTransitions = {
        'pending': ['shipping', 'cancelled'],
        'shipping': ['delivering', 'cancelled'],
        'delivering': ['delivered', 'cancelled'],
        'delivered': [],
        'cancelled': []
      }
      
      const order = orders.find(o => o.id === orderId)
      if (!order) {
        throw new StoreError(`Order ${orderId} not found`, 'ORDER_NOT_FOUND')
      }
      
      const currentStatus = order.status
      const allowedTransitions = validTransitions[currentStatus] || []
      
      if (!allowedTransitions.includes(newStatus)) {
        throw new StoreError(
          `Invalid status transition from ${currentStatus} to ${newStatus}`,
          'INVALID_STATUS_TRANSITION'
        )
      }
      
      setOrders(prev => prev.map(o => 
        o.id === orderId 
          ? { ...o, status: newStatus, updatedAt: new Date().toISOString() }
          : o
      ))
      
      // Log the action
      auditLogger.log('order_status_updated', {
        orderId,
        oldStatus: currentStatus,
        newStatus,
        adminId
      }, adminId, user?.role)
      
      // Notify via WebSocket
      wsManager.send({
        type: 'order_status_updated',
        orderId,
        newStatus,
        adminId
      })
      
      return true
    } catch (error) {
      handleError(error, 'update_order_status')
      throw error
    }
  }, [orders, user, auditLogger, wsManager, handleError])

  // Enhanced inventory management with alerts
  const setStock = useCallback((productId, quantity, variantKey = null) => {
    try {
      const key = variantKey ? `${productId}::${variantKey}` : productId
      const oldQuantity = variantKey ? (inventoryV[key] || 0) : (inventory[productId] || 0)
      
      if (variantKey) {
        setInventoryV(prev => ({ ...prev, [key]: quantity }))
      } else {
        setInventory(prev => ({ ...prev, [productId]: quantity }))
      }
      
      // Check for low stock alerts
      if (quantity <= 10 && quantity > 0) {
        const product = products.find(p => p.id === productId)
        if (product) {
          toast.warning(`Low stock alert: ${product.title} (${quantity} remaining)`)
          
          // Log low stock alert
          auditLogger.log('low_stock_alert', {
            productId,
            productName: product.title,
            quantity,
            variantKey
          }, user?.id, user?.role)
        }
      }
      
      // Check for out of stock
      if (quantity <= 0 && oldQuantity > 0) {
        const product = products.find(p => p.id === productId)
        if (product) {
          toast.error(`Out of stock: ${product.title}`)
          
          // Log out of stock
          auditLogger.log('out_of_stock', {
            productId,
            productName: product.title,
            variantKey
          }, user?.id, user?.role)
        }
      }
      
      // Log the action
      auditLogger.log('stock_updated', {
        productId,
        variantKey,
        oldQuantity,
        newQuantity: quantity,
        change: quantity - oldQuantity
      }, user?.id, user?.role)
      
      return true
    } catch (error) {
      handleError(error, 'set_stock')
      throw error
    }
  }, [inventory, inventoryV, products, user, auditLogger, handleError])

  // Enhanced user management with role-based access
  const updateUserRole = useCallback((userId, newRole, adminId = user?.id) => {
    try {
      if (user?.role !== 'admin') {
        throw new StoreError('Insufficient permissions', 'INSUFFICIENT_PERMISSIONS')
      }
      
      const validRoles = ['user', 'moderator', 'admin']
      if (!validRoles.includes(newRole)) {
        throw new StoreError(`Invalid role: ${newRole}`, 'INVALID_ROLE')
      }
      
      // In production, this would update the user in the database
      // For now, we'll just log the action
      auditLogger.log('user_role_updated', {
        targetUserId: userId,
        oldRole: 'unknown', // Would come from database
        newRole,
        adminId
      }, adminId, user?.role)
      
      return true
    } catch (error) {
      handleError(error, 'update_user_role')
      throw error
    }
  }, [user, auditLogger, handleError])

  // Enhanced data export
  const exportData = useCallback(async (dataType, format = 'csv') => {
    try {
      let data
      let filename
      
      switch (dataType) {
        case 'products':
          data = products
          filename = 'products'
          break
        case 'orders':
          data = orders
          filename = 'orders'
          break
        case 'inventory':
          data = products.map(p => ({
            id: p.id,
            title: p.title,
            category: p.category,
            price: p.price,
            stock: inventory[p.id] || 0
          }))
          filename = 'inventory'
          break
        default:
          throw new StoreError(`Unknown data type: ${dataType}`, 'INVALID_DATA_TYPE')
      }
      
      if (format === 'csv') {
        const csv = this.convertToCSV(data)
        this.downloadFile(csv, `${filename}_${new Date().toISOString().split('T')[0]}.csv`, 'text/csv')
      } else if (format === 'json') {
        const json = JSON.stringify(data, null, 2)
        this.downloadFile(json, `${filename}_${new Date().toISOString().split('T')[0]}.json`, 'application/json')
      }
      
      // Log export action
      auditLogger.log('data_exported', {
        dataType,
        format,
        recordCount: data.length
      }, user?.id, user?.role)
      
      return true
    } catch (error) {
      handleError(error, 'export_data')
      throw error
    }
  }, [products, orders, inventory, user, auditLogger, handleError])

  // Utility functions
  const convertToCSV = useCallback((data) => {
    if (!data.length) return ''
    
    const headers = Object.keys(data[0])
    const csvRows = [headers.join(',')]
    
    for (const row of data) {
      const values = headers.map(header => {
        const value = row[header]
        return typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value
      })
      csvRows.push(values.join(','))
    }
    
    return csvRows.join('\n')
  }, [])

  const downloadFile = useCallback((content, filename, mimeType) => {
    const blob = new Blob([content], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }, [])

  // Product search helper available to context
  const searchProducts = useCallback((query, filters = {}) => {
    return products.filter(product => {
      const matchesQuery = !query || 
        product.title.toLowerCase().includes(query.toLowerCase()) ||
        product.description?.toLowerCase().includes(query.toLowerCase()) ||
        product.category.toLowerCase().includes(query.toLowerCase())
      
      const matchesCategory = !filters.categories?.length || 
        filters.categories.includes(product.category)
      
      const matchesPrice = !filters.price || 
        (product.price >= filters.price[0] && product.price <= filters.price[1])
      
      const matchesRating = !filters.rating || 
        (reviews[product.id]?.reduce((sum, r) => sum + r.stars, 0) / (reviews[product.id]?.length || 1)) >= filters.rating
      
      const matchesStock = !filters.inStock || 
        (inventory[product.id] || 0) > 0
      
      return matchesQuery && matchesCategory && matchesPrice && matchesRating && matchesStock
    })
  }, [products, reviews, inventory])

  // Homepage content management
  const setFeatured = useCallback((ids) => {
    try {
      const next = Array.isArray(ids) ? ids : []
      setHomepage(prev => ({ ...(prev || {}), featuredIds: next }))
      auditLogger.log('homepage_featured_updated', { count: next.length, ids: next }, user?.id, user?.role)
      toast.success('Featured carousel updated')
      return true
    } catch (error) {
      handleError(error, 'set_featured')
      throw error
    }
  }, [auditLogger, user, handleError])

  const setTrending = useCallback((ids) => {
    try {
      const next = Array.isArray(ids) ? ids : []
      setHomepage(prev => ({ ...(prev || {}), trendingIds: next }))
      auditLogger.log('homepage_trending_updated', { count: next.length, ids: next }, user?.id, user?.role)
      toast.success('Trending section updated')
      return true
    } catch (error) {
      handleError(error, 'set_trending')
      throw error
    }
  }, [auditLogger, user, handleError])

  const setCategorySection = useCallback((category, sectionData) => {
    try {
      setHomepage(prev => ({
        ...(prev || {}),
        categorySections: {
          ...(prev?.categorySections || {}),
          [category]: sectionData
        }
      }))
      auditLogger.log('homepage_category_section_updated', { category, sectionData }, user?.id, user?.role)
      toast.success(`${category} section updated`)
      return true
    } catch (error) {
      handleError(error, 'set_category_section')
      throw error
    }
  }, [auditLogger, user, handleError])

  const toggleCategorySection = useCallback((category, enabled) => {
    try {
      setHomepage(prev => ({
        ...(prev || {}),
        categorySections: {
          ...(prev?.categorySections || {}),
          [category]: {
            ...(prev?.categorySections?.[category] || {}),
            enabled
          }
        }
      }))
      auditLogger.log('homepage_category_section_toggled', { category, enabled }, user?.id, user?.role)
      toast.success(`${category} section ${enabled ? 'enabled' : 'disabled'}`)
      return true
    } catch (error) {
      handleError(error, 'toggle_category_section')
      throw error
    }
  }, [auditLogger, user, handleError])

  // Enhanced context value
  const contextValue = useMemo(() => ({
    // State
    theme,
    setTheme,
    cart,
    setCart,
    orders,
    setOrders,
    reviews,
    setReviews,
    wishlist,
    setWishlist,
    user,
    setUser,
    inventory,
    setInventory,
    inventoryV,
    setInventoryV,
    skus,
    setSkus,
    products,
    setProducts,
    categories,
    setCategories,
    homepage,
    setHomepage,
    setFeatured,
    setTrending,
    setCategorySection,
    toggleCategorySection,
    qna,
    setQna,
    loading,
    setLoading,
    errors,
    setErrors,
    
    // Enhanced functions (wired to backend)
    addProduct: async (productData) => {
      try {
        const payload = await mapProductToPayload(productData)
        const created = await api.createProduct(payload)
        const mapped = mapProductFromResponse(created)
        setProducts(prev => [...prev, mapped])
        // Initialize inventory from variant inventory if available
        const total = Object.values(created?.variant_inventory || {}).reduce((s, v) => s + (parseInt(v, 10) || 0), 0)
        if (total > 0) {
          setInventory(prev => ({ ...prev, [mapped.id]: total }))
        } else if (typeof productData.stock === 'number') {
          setInventory(prev => ({ ...prev, [mapped.id]: Math.max(0, parseInt(productData.stock, 10) || 0) }))
        }
        auditLogger.log('product_created', { productId: mapped.id, title: mapped.title }, user?.id, user?.role)
        return mapped
      } catch (error) {
        // If backend is not available, create a local product as fallback
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          console.warn('Backend not available, creating local product as fallback')
          const fallbackProduct = {
            id: Date.now(),
            title: productData.title,
            description: productData.description,
            price: productData.price,
            category: productData.category,
            image: productData.images?.[0] || '',
            images: productData.images || [],
            sku: productData.sku || '',
            isActive: productData.isActive !== false,
            isFeatured: false,
            isTrending: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            variants: productData.variants || [],
            variantInventory: productData.variantInventory || {},
          }
          setProducts(prev => [...prev, fallbackProduct])
          if (productData.stock) {
            setInventory(prev => ({ ...prev, [fallbackProduct.id]: productData.stock }))
          }
          auditLogger.log('product_created_fallback', { productId: fallbackProduct.id, title: fallbackProduct.title }, user?.id, user?.role)
          return fallbackProduct
        }
        handleError(error, 'add_product_ctx')
        throw error
      }
    },
    updateOrderStatus: async (orderId, newStatus) => {
      try {
        await api.updateOrder(orderId, { status: newStatus })
        setOrders(prev => prev.map(order => 
          order.id === orderId 
            ? { ...order, status: newStatus, updatedAt: new Date().toISOString() }
            : order
        ))
        auditLogger.log('order_status_updated', { orderId, newStatus }, user?.id, user?.role)
      } catch (error) {
        handleError(error, 'update_order_status_ctx')
        throw error
      }
    },
    setStock: (productId, quantity, variantKey = null) => {
      if (variantKey) {
        setInventoryV(prev => ({ ...prev, [`${productId}::${variantKey}`]: quantity }))
      } else {
        setInventory(prev => ({ ...prev, [productId]: quantity }))
      }
      
      // Log stock update
      auditLogger.log('stock_updated', {
        productId,
        quantity,
        variantKey
      }, user?.id, user?.role)
    },
    updateUserRole: (userId, newRole, adminId) => {
      try {
        const validRoles = ['user', 'moderator', 'admin']
        if (!validRoles.includes(newRole)) {
          throw new StoreError(`Invalid role: ${newRole}`, 'INVALID_ROLE')
        }
        
        // In production, this would update the user in the database
        // For now, we'll just log the action
        auditLogger.log('user_role_updated', {
          targetUserId: userId,
          oldRole: 'unknown', // Would come from database
          newRole,
          adminId
        }, adminId, user?.role)
        
        return true
      } catch (error) {
        handleError(error, 'update_user_role')
        throw error
      }
    },
    exportData: async (dataType, format = 'csv') => {
      try {
        let data
        let filename
        
        switch (dataType) {
          case 'products':
            data = products
            filename = 'products'
            break
          case 'orders':
            data = orders
            filename = 'orders'
            break
          case 'inventory':
            data = products.map(p => ({
              id: p.id,
              title: p.title,
              category: p.category,
              price: p.price,
              stock: inventory[p.id] || 0
            }))
            filename = 'inventory'
            break
          default:
            throw new StoreError(`Unknown data type: ${dataType}`, 'INVALID_DATA_TYPE')
        }
        
        if (format === 'csv') {
          const csv = convertToCSV(data)
          downloadFile(csv, `${filename}_${new Date().toISOString().split('T')[0]}.csv`, 'text/csv')
        } else if (format === 'json') {
          const json = JSON.stringify(data, null, 2)
          downloadFile(json, `${filename}_${new Date().toISOString().split('T')[0]}.json`, 'application/json')
        }
        
        // Log export action
        auditLogger.log('data_exported', {
          dataType,
          format,
          recordCount: data.length
        }, user?.id, user?.role)
        
        return true
      } catch (error) {
        handleError(error, 'export_data')
        throw error
      }
    },
    
    addToCart: (product, quantity = 1) => {
      const qty = Math.max(1, Number(quantity) || 1)
      const variantKey = product?.selectedVariants
        ? Object.entries(product.selectedVariants)
            .filter(([n, v]) => !!n && !!v)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([k, v]) => `${k}:${v}`)
            .join('|')
        : null
      const available = (variantKey ? inventoryV[`${product.id}::${variantKey}`] : inventory[product.id]) || 0

      setCart(prev => {
        const existing = prev.find(i => i.id === product.id)
        const currentQty = existing?.quantity || 0
        
        if (available <= 0) {
          toast.error('Out of stock')
          return prev
        }
        
        if (currentQty + qty > available) {
          const addable = Math.max(0, available - currentQty)
          if (addable <= 0) {
            toast.error(`Only ${available} in stock`)
            return prev
          }
          toast.error(`Only ${available} in stock, added ${addable}`)
          if (existing) {
            return prev.map(item => item.id === product.id ? { ...item, quantity: currentQty + addable } : item)
          }
          return [...prev, { ...product, quantity: addable }]
        }
        
        if (existing) {
          return prev.map(item => item.id === product.id ? { ...item, quantity: currentQty + qty } : item)
        }
        return [...prev, { ...product, quantity: qty }]
      })

      // If product exists in wishlist, remove it when added to cart
      if (wishlist.some(w => w.id === product.id)) {
        setWishlist(prev => prev.filter(w => w.id !== product.id))
        auditLogger.log('wishlist_toggled', {
          productId: product.id,
          action: 'removed'
        }, user?.id, user?.role)
      }

      // Log cart action
      auditLogger.log('product_added_to_cart', {
        productId: product.id,
        quantity: qty
      }, user?.id, user?.role)
    },
    
    updateCartQuantity: (productId, quantity) => {
      const desired = Number(quantity) || 0
      if (desired <= 0) {
        setCart(prev => prev.filter(item => item.id !== productId))
        return
      }
      setCart(prev => {
        const item = prev.find(i => i.id === productId)
        if (!item) return prev
        const variantKey = item?.selectedVariants
          ? Object.entries(item.selectedVariants)
              .filter(([n, v]) => !!n && !!v)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([k, v]) => `${k}:${v}`)
              .join('|')
          : null
        const available = (variantKey ? inventoryV[`${productId}::${variantKey}`] : inventory[productId]) || 0
        if (available <= 0) {
          toast.error('Out of stock')
          return prev.filter(i => i.id !== productId)
        }
        if (desired > available) {
          toast.error(`Only ${available} in stock`)
          return prev.map(i => i.id === productId ? { ...i, quantity: available } : i)
        }
        return prev.map(i => i.id === productId ? { ...i, quantity: desired } : i)
      })

      // If the product exists in wishlist and we have a positive quantity in cart, remove from wishlist
      if (desired > 0 && wishlist.some(w => w.id === productId)) {
        setWishlist(prev => prev.filter(w => w.id !== productId))
        auditLogger.log('wishlist_toggled', {
          productId,
          action: 'removed'
        }, user?.id, user?.role)
      }
    },
    
    clearCart: () => {
      setCart([])
      
      // Log cart action
      auditLogger.log('cart_cleared', {}, user?.id, user?.role)
    },
    
    // Wishlist functions
    toggleWishlist: (productOrId) => {
      const product = typeof productOrId === 'string' ? products.find(p => String(p.id) === String(productOrId)) : productOrId
      if (!product) return
      
      setWishlist(prev => {
        const existing = prev.find(item => String(item.id) === String(product.id))
        if (existing) {
          return prev.filter(item => String(item.id) !== String(product.id))
        }
        return [...prev, product]
      })
      
      // Log wishlist action
      const existsNow = wishlist.some(item => String(item.id) === String(product.id))
      auditLogger.log('wishlist_toggled', {
        productId: product.id,
        action: existsNow ? 'removed' : 'added'
      }, user?.id, user?.role)
    },
    
    isWishlisted: (productId) => {
      return wishlist.some(item => String(item.id) === String(productId))
    },
    
    getProductRating: (productId) => {
      const productReviews = reviews[productId] || []
      if (productReviews.length === 0) return { average: 0, count: 0 }
      
      const totalStars = productReviews.reduce((sum, review) => sum + review.stars, 0)
      const average = totalStars / productReviews.length
      return { average, count: productReviews.length }
    },
    
    // Cart and wishlist counts
    cartCount: cart.reduce((total, item) => total + (item.quantity || 1), 0),
    wishlistCount: wishlist.length,
    
    // Theme toggle
    toggleTheme: () => setTheme(prev => prev === 'light' ? 'dark' : 'light'),
    
    // Utility functions
    getStock: (productId, variantKey = null) => {
      if (variantKey) {
        return inventoryV[`${productId}::${variantKey}`] || 0
      }
      return inventory[productId] || 0
    },
    getSku: (productId, variantKey = null) => {
      if (variantKey) {
        return skus[`${productId}::${variantKey}`] || ''
      }
      return ''
    },
    setSku: (productId, variantKey, sku) => {
      const key = `${productId}::${variantKey}`
      setSkus(prev => ({ ...prev, [key]: sku }))
    },
    adjustStock: (productId, adjustment, variantKey = null) => {
      const currentStock = getStock(productId, variantKey)
      const newStock = Math.max(0, currentStock + adjustment)
      setStock(productId, newStock, variantKey)
    },
    
    // Enhanced functions
    deleteProduct: async (productId) => {
      try {
        await api.deleteProduct(productId)
        setProducts(prev => prev.filter(p => p.id !== productId))
        auditLogger.log('product_deleted', { productId }, user?.id, user?.role)
        return true
      } catch (error) {
        // If backend is not available, delete local product as fallback
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          console.warn('Backend not available, deleting local product as fallback')
          setProducts(prev => prev.filter(p => p.id !== productId))
          // Also remove from inventory
          setInventory(prev => {
            const newInventory = { ...prev }
            delete newInventory[productId]
            return newInventory
          })
          setInventoryV(prev => {
            const newInventoryV = { ...prev }
            Object.keys(newInventoryV).forEach(key => {
              if (key.startsWith(`${productId}::`)) {
                delete newInventoryV[key]
              }
            })
            return newInventoryV
          })
          auditLogger.log('product_deleted_fallback', { productId }, user?.id, user?.role)
          return true
        }
        handleError(error, 'delete_product')
        throw error
      }
    },
    
    updateProduct: async (productId, updates) => {
      try {
        const payload = await mapProductToPayload(updates)
        const updated = await api.updateProduct(productId, payload)
        const mapped = mapProductFromResponse(updated)
        
        // Update products array
        setProducts(prev => prev.map(p => p.id === productId ? { ...p, ...mapped } : p))
        
        // Update local inventory state to match backend
        if (updates.stock !== undefined) {
          setInventory(prev => ({ ...prev, [productId]: updates.stock }))
        }
        
        // Update variant inventory if provided
        if (updates.variantInventory && typeof updates.variantInventory === 'object') {
          Object.entries(updates.variantInventory).forEach(([key, stock]) => {
            if (typeof stock === 'number' && stock >= 0) {
              setInventoryV(prev => ({ ...prev, [`${productId}::${key}`]: stock }))
            }
          })
        }
        
        // Also sync inventory from the backend response if available
        if (updated.variant_inventory && typeof updated.variant_inventory === 'object') {
          Object.entries(updated.variant_inventory).forEach(([key, stock]) => {
            if (typeof stock === 'number' && stock >= 0) {
              setInventoryV(prev => ({ ...prev, [`${productId}::${key}`]: stock }))
            }
          })
        }
        
        // Update base stock from backend response
        if (updated.stock !== undefined && typeof updated.stock === 'number') {
          setInventory(prev => ({ ...prev, [productId]: updated.stock }))
        }
        
        // Debug: Log inventory update
        console.log('Product updated, inventory synced:', {
          productId,
          stock: updated.stock,
          variant_inventory: updated.variant_inventory
        })
        
        auditLogger.log('product_updated', { productId, fields: Object.keys(updates || {}) }, user?.id, user?.role)
        return true
      } catch (error) {
        // If backend is not available, update local product as fallback
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          console.warn('Backend not available, updating local product as fallback')
          setProducts(prev => prev.map(p => {
            if (p.id === productId) {
              const updatedProduct = { ...p, ...updates, updatedAt: new Date().toISOString() }
              // Update inventory if stock is provided
              if (updates.stock !== undefined) {
                setInventory(prev => ({ ...prev, [productId]: updates.stock }))
              }
              // Update variant inventory if provided
              if (updates.variantInventory) {
                Object.entries(updates.variantInventory).forEach(([key, stock]) => {
                  setInventoryV(prev => ({ ...prev, [`${productId}::${key}`]: stock }))
                })
              }
              return updatedProduct
            }
            return p
          }))
          auditLogger.log('product_updated_fallback', { productId, fields: Object.keys(updates || {}) }, user?.id, user?.role)
          return true
        }
        handleError(error, 'update_product')
        throw error
      }
    },
    
    addCategory: async (categoryName) => {
      try {
        if (!categoryName || categories.includes(categoryName)) return
        await api.createCategory({ name: categoryName })
        const latest = await api.listCategories().catch(() => [])
        const names = Array.isArray(latest) ? latest.map(c => c.name).filter(Boolean) : []
        if (names.length) setCategories(names)
        auditLogger.log('category_added', { categoryName }, user?.id, user?.role)
      } catch (error) {
        handleError(error, 'add_category')
        throw error
      }
    },

    updateCategory: async (categoryId, updates) => {
      try {
        if (!categoryId || !updates) return false
        await api.updateCategory(categoryId, updates)
        const latest = await api.listCategories().catch(() => [])
        const names = Array.isArray(latest) ? latest.map(c => c.name).filter(Boolean) : []
        if (names.length) setCategories(names)
        auditLogger.log('category_updated', { categoryId, fields: Object.keys(updates || {}) }, user?.id, user?.role)
        return true
      } catch (error) {
        handleError(error, 'update_category')
        throw error
      }
    },

    deleteCategory: async (categoryId) => {
      try {
        if (!categoryId) return false
        await api.deleteCategory(categoryId)
        const latest = await api.listCategories().catch(() => [])
        const names = Array.isArray(latest) ? latest.map(c => c.name).filter(Boolean) : []
        if (names.length) setCategories(names)
        auditLogger.log('category_deleted', { categoryId }, user?.id, user?.role)
        return true
      } catch (error) {
        handleError(error, 'delete_category')
        throw error
      }
    },
    
    // Cache management
    cache,
    clearCache: () => cache.clear(),
    getCacheStats: () => cache.getStats(),
    
    // Audit logging
    auditLogger,
    getAuditLogs: (filters) => auditLogger.getLogs(filters),
    
    // WebSocket management
    wsManager,
    
    // Error handling
    handleError,
    clearError: (context) => setErrors(prev => ({ ...prev, [context]: null })),
    
    // Data fetching
    fetchWithCache,
    
    // Search and filters
    searchQuery,
    setSearchQuery,
    sort,
    setSort,
    filters,
    setFilters,
    
    // Enhanced search
    searchProducts,
    
    // Filter and sort products for catalog
    filterSortProducts: () => {
      let filtered = searchProducts(searchQuery, filters)
      
      // Apply sorting
      switch (sort) {
        case 'price-asc':
          filtered.sort((a, b) => a.price - b.price)
          break
        case 'price-desc':
          filtered.sort((a, b) => b.price - a.price)
          break
        case 'rating-desc':
          filtered.sort((a, b) => {
            const ratingA = reviews[a.id]?.reduce((sum, r) => sum + r.stars, 0) / (reviews[a.id]?.length || 1) || 0
            const ratingB = reviews[b.id]?.reduce((sum, r) => sum + r.stars, 0) / (reviews[b.id]?.length || 1) || 0
            return ratingB - ratingA
          })
          break
        case 'newest':
          filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
          break
        default: // relevance
          // Keep original order for relevance
          break
      }
      
      return filtered
    }
  }), [
    theme, cart, orders, reviews, wishlist, user, inventory, inventoryV, skus, products, categories, homepage, qna, loading, errors,
    addProduct, updateOrderStatus, setStock, updateUserRole, exportData, cache, auditLogger, wsManager, handleError,
    searchQuery, sort, filters, fetchWithCache, convertToCSV, downloadFile, searchProducts, setFeatured, setTrending, setCategorySection, toggleCategorySection
  ])

  return (
    <StoreContext.Provider value={contextValue}>
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider')
  }
  return context
}

