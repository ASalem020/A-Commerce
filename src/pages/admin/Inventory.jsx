import React, { useState, useEffect } from 'react'
import { useStore } from '@/store/store'
import { 
  Search, 
  Filter, 
  MoreVertical, 
  Edit, 
  Plus, 
  Minus,
  Package,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  Download,
  Upload,
  RefreshCw,
  Eye,
  Settings,
  AlertCircle,
  ShoppingBag,
  DollarSign
} from 'lucide-react'

export default function Inventory() {
  const { products, inventory, inventoryV, setInventory, setInventoryV, loading } = useStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [stockFilter, setStockFilter] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [sortOrder, setSortOrder] = useState('asc')
  const [showLowStock, setShowLowStock] = useState(false)
  const [editingStock, setEditingStock] = useState(null)

  // Mock inventory data for demonstration
  const mockInventory = {
    'PROD-001': 45,
    'PROD-002': 12,
    'PROD-003': 0,
    'PROD-004': 78,
    'PROD-005': 5
  }

  const mockVariantInventory = {
    'PROD-001': {
      'S-Red': 15,
      'M-Red': 20,
      'L-Red': 10,
      'S-Blue': 0,
      'M-Blue': 0,
      'L-Blue': 0
    },
    'PROD-002': {
      'Small': 8,
      'Medium': 4,
      'Large': 0
    }
  }

  const inventoryData = Object.keys(inventory).length > 0 ? inventory : mockInventory
  const variantInventoryData = Object.keys(inventoryV).length > 0 ? inventoryV : mockVariantInventory

  const getStockStatus = (productId) => {
    if (variantInventoryData[productId]) {
      const totalStock = Object.values(variantInventoryData[productId]).reduce((sum, stock) => sum + (stock || 0), 0)
      if (totalStock === 0) return { status: 'out', color: 'text-red-600 bg-red-100 dark:bg-red-900/30', text: 'Out of Stock' }
      if (totalStock < 10) return { status: 'low', color: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30', text: 'Low Stock' }
      return { status: 'in', color: 'text-green-600 bg-green-100 dark:bg-green-900/30', text: 'In Stock' }
    } else {
      const stock = inventoryData[productId] || 0
      if (stock === 0) return { status: 'out', color: 'text-red-600 bg-red-100 dark:bg-red-900/30', text: 'Out of Stock' }
      if (stock < 10) return { status: 'low', color: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30', text: 'Low Stock' }
      return { status: 'in', color: 'text-green-600 bg-green-100 dark:bg-green-900/30', text: 'In Stock' }
    }
  }

  const getTotalStockValue = () => {
    return products.reduce((total, product) => {
      const stock = variantInventoryData[product.id] 
        ? Object.values(variantInventoryData[product.id]).reduce((sum, s) => sum + (s || 0), 0)
        : (inventoryData[product.id] || 0)
      return total + (stock * (product.price || 0))
    }, 0)
  }

  const getLowStockCount = () => {
    return products.filter(product => {
      const stock = variantInventoryData[product.id] 
        ? Object.values(variantInventoryData[product.id]).reduce((sum, s) => sum + (s || 0), 0)
        : (inventoryData[product.id] || 0)
      return stock > 0 && stock < 10
    }).length
  }

  const getOutOfStockCount = () => {
    return products.filter(product => {
      const stock = variantInventoryData[product.id] 
        ? Object.values(variantInventoryData[product.id]).reduce((sum, s) => sum + (s || 0), 0)
        : (inventoryData[product.id] || 0)
      return stock === 0
    }).length
  }

  const stats = [
    {
      name: 'Total Products',
      value: products.length,
      change: '+5%',
      changeType: 'positive',
      icon: Package
    },
    {
      name: 'Total Stock Value',
      value: `$${getTotalStockValue().toFixed(2)}`,
      change: '+12.3%',
      changeType: 'positive',
      icon: DollarSign
    },
    {
      name: 'Low Stock Items',
      value: getLowStockCount(),
      change: '-2%',
      changeType: 'negative',
      icon: AlertTriangle
    },
    {
      name: 'Out of Stock',
      value: getOutOfStockCount(),
      change: '+1%',
      changeType: 'negative',
      icon: ShoppingBag
    }
  ]

  const filteredProducts = products
    .filter(product => {
      const matchesSearch = product.title.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesCategory = !selectedCategory || product.category?.id === selectedCategory
      
      let matchesStock = true
      if (stockFilter === 'low') {
        const stock = variantInventoryData[product.id] 
          ? Object.values(variantInventoryData[product.id]).reduce((sum, s) => sum + (s || 0), 0)
          : (inventoryData[product.id] || 0)
        matchesStock = stock > 0 && stock < 10
      } else if (stockFilter === 'out') {
        const stock = variantInventoryData[product.id] 
          ? Object.values(variantInventoryData[product.id]).reduce((sum, s) => sum + (s || 0), 0)
          : (inventoryData[product.id] || 0)
        matchesStock = stock === 0
      }
      
      return matchesSearch && matchesCategory && matchesStock
    })
    .sort((a, b) => {
      let aValue, bValue
      
      switch (sortBy) {
        case 'name':
          aValue = a.title.toLowerCase()
          bValue = b.title.toLowerCase()
          break
        case 'stock':
          aValue = variantInventoryData[a.id] 
            ? Object.values(variantInventoryData[a.id]).reduce((sum, s) => sum + (s || 0), 0)
            : (inventoryData[a.id] || 0)
          bValue = variantInventoryData[b.id] 
            ? Object.values(variantInventoryData[b.id]).reduce((sum, s) => sum + (s || 0), 0)
            : (inventoryData[b.id] || 0)
          break
        case 'value':
          const aStock = variantInventoryData[a.id] 
            ? Object.values(variantInventoryData[a.id]).reduce((sum, s) => sum + (s || 0), 0)
            : (inventoryData[a.id] || 0)
          const bStock = variantInventoryData[b.id] 
            ? Object.values(variantInventoryData[b.id]).reduce((sum, s) => sum + (s || 0), 0)
            : (inventoryData[b.id] || 0)
          aValue = aStock * (a.price || 0)
          bValue = bStock * (b.price || 0)
          break
        default:
          aValue = a.title.toLowerCase()
          bValue = b.title.toLowerCase()
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

  const handleStockUpdate = (productId, newStock, variantKey = null) => {
    if (variantKey) {
      setInventoryV(prev => ({
        ...prev,
        [productId]: {
          ...prev[productId],
          [variantKey]: Math.max(0, newStock)
        }
      }))
    } else {
      setInventory(prev => ({
        ...prev,
        [productId]: Math.max(0, newStock)
      }))
    }
    setEditingStock(null)
  }

  const exportInventory = () => {
    const data = products.map(product => ({
      id: product.id,
      title: product.title,
      category: product.category?.name || 'Uncategorized',
      price: product.price,
      stock: variantInventoryData[product.id] 
        ? Object.values(variantInventoryData[product.id]).reduce((sum, s) => sum + (s || 0), 0)
        : (inventoryData[product.id] || 0),
      stockValue: (variantInventoryData[product.id] 
        ? Object.values(variantInventoryData[product.id]).reduce((sum, s) => sum + (s || 0), 0)
        : (inventoryData[product.id] || 0)) * (product.price || 0)
    }))

    const csv = [
      ['Product ID', 'Title', 'Category', 'Price', 'Stock', 'Stock Value'],
      ...data.map(item => [item.id, item.title, item.category, item.price, item.stock, item.stockValue])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'inventory-export.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Package className="w-6 h-6 text-white" />
            </div>
            Inventory Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Monitor stock levels and manage product inventory
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={exportInventory}
            className="flex items-center gap-2 px-4 py-2 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-200"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
          <button
            onClick={() => setShowLowStock(!showLowStock)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-200 ${
              showLowStock 
                ? 'bg-orange-600 text-white' 
                : 'border-2 border-orange-200 dark:border-orange-800 text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            Low Stock
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div
            key={stat.name}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-300 animate-in slide-in-from-bottom-4 duration-500"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {stat.name}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stat.value}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                <stat.icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <span className={`text-sm font-medium ${
                stat.changeType === 'positive' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
                {stat.change}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                from last month
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Filters and Search */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300 placeholder:text-gray-400 dark:placeholder:text-gray-500"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
          >
            <option value="">All Categories</option>
            {Array.from(new Set(products.map(p => p.category?.name).filter(Boolean))).map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          {/* Stock Filter */}
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
          >
            <option value="all">All Stock Levels</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
          >
            <option value="name">Product Name</option>
            <option value="stock">Stock Level</option>
            <option value="value">Stock Value</option>
          </select>

          {/* Sort Order */}
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </div>
      </div>

      {/* Inventory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product, index) => {
          const stockStatus = getStockStatus(product.id)
          const hasVariants = variantInventoryData[product.id] && Object.keys(variantInventoryData[product.id]).length > 0
          const totalStock = hasVariants 
            ? Object.values(variantInventoryData[product.id]).reduce((sum, stock) => sum + (stock || 0), 0)
            : (inventoryData[product.id] || 0)
          const stockValue = totalStock * (product.price || 0)
          
          return (
            <div
              key={product.id}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-xl transition-all duration-300 animate-in slide-in-from-bottom-4 duration-500"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Product Image */}
              <div className="relative h-48 bg-gray-100 dark:bg-gray-700">
                {product.images && product.images.length > 0 ? (
                  <img
                    src={product.images[0]}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="w-16 h-16 text-gray-400 dark:text-gray-500" />
                  </div>
                )}
                
                {/* Stock Status Badge */}
                <div className="absolute top-3 right-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${stockStatus.color}`}>
                    {stockStatus.text}
                  </span>
                </div>

                {/* Stock Value Badge */}
                <div className="absolute bottom-3 left-3">
                  <span className="px-3 py-1 bg-white/90 dark:bg-gray-800/90 rounded-full text-xs font-medium text-gray-900 dark:text-white">
                    ${stockValue.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Product Info */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-lg line-clamp-2">
                    {product.title}
                  </h3>
                  <div className="flex items-center gap-1">
                    <BarChart3 className="w-4 h-4 text-blue-500" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">{totalStock}</span>
                  </div>
                </div>

                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                  {product.description}
                </p>

                <div className="flex items-center justify-between mb-4">
                  <span className="text-lg font-semibold text-gray-900 dark:text-white">
                    ${product.price}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {hasVariants ? `${Object.keys(variantInventoryData[product.id]).length} variants` : 'Single variant'}
                  </span>
                </div>

                {/* Variant Stock Display */}
                {hasVariants && (
                  <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Variant Stock</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(variantInventoryData[product.id]).map(([variant, stock]) => (
                        <div key={variant} className="flex items-center justify-between text-xs">
                          <span className="text-gray-600 dark:text-gray-400">{variant}</span>
                          <span className={`font-medium ${
                            stock === 0 ? 'text-red-600' : stock < 5 ? 'text-orange-600' : 'text-green-600'
                          }`}>
                            {stock}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Stock Update Controls */}
                <div className="space-y-3">
                  {hasVariants ? (
                    <div className="space-y-2">
                      {Object.entries(variantInventoryData[product.id]).map(([variant, stock]) => (
                        <div key={variant} className="flex items-center gap-2">
                          <span className="text-xs text-gray-600 dark:text-gray-400 w-16 truncate">{variant}</span>
                          <div className="flex items-center gap-1 flex-1">
                            <button
                              onClick={() => handleStockUpdate(product.id, stock - 1, variant)}
                              className="w-6 h-6 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors duration-200"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <input
                              type="number"
                              value={stock}
                              onChange={(e) => handleStockUpdate(product.id, parseInt(e.target.value) || 0, variant)}
                              className="w-16 text-center border border-gray-200 dark:border-gray-700 rounded px-2 py-1 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                            />
                            <button
                              onClick={() => handleStockUpdate(product.id, stock + 1, variant)}
                              className="w-6 h-6 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors duration-200"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleStockUpdate(product.id, totalStock - 1)}
                        className="w-8 h-8 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors duration-200"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        value={totalStock}
                        onChange={(e) => handleStockUpdate(product.id, parseInt(e.target.value) || 0)}
                        className="flex-1 text-center border border-gray-200 dark:border-gray-700 rounded px-3 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      />
                      <button
                        onClick={() => handleStockUpdate(product.id, totalStock + 1)}
                        className="w-8 h-8 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors duration-200"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Empty State */}
      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <Package className="w-16 h-16 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No products found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {searchTerm || selectedCategory || stockFilter !== 'all'
              ? 'Try adjusting your search or filter criteria'
              : 'Products will appear here once they are added to your catalog'
            }
          </p>
        </div>
      )}
    </div>
  )
}
