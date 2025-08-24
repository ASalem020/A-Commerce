import React, { useState, useMemo } from 'react'
import { useStore } from '@/store/store'
import { 
  Upload, 
  Download, 
  Edit3, 
  Package, 
  Trash2, 
  Save, 
  X, 
  Check, 
  AlertTriangle,
  FileText,
  Database,
  RefreshCw,
  Search,
  Filter,
  Settings
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from '@/utils/toast'

export default function BulkOperations() {
  const { products, categories, inventory, updateProduct, setStock, exportData, auditLogger, user } = useStore()
  
  const [selectedProducts, setSelectedProducts] = useState(new Set())
  const [operationType, setOperationType] = useState('inventory')
  const [bulkValue, setBulkValue] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [stockFilter, setStockFilter] = useState('all')
  const [isProcessing, setIsProcessing] = useState(false)
  const [previewMode, setPreviewMode] = useState(false)
  const [bulkChanges, setBulkChanges] = useState([])

  // Filtered products based on search and filters
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = !searchQuery || 
        product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchQuery.toLowerCase())
      
      const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter
      
      const currentStock = inventory[product.id] || 0
      let matchesStock = true
      if (stockFilter === 'low') matchesStock = currentStock > 0 && currentStock <= 10
      else if (stockFilter === 'out') matchesStock = currentStock <= 0
      else if (stockFilter === 'healthy') matchesStock = currentStock > 10
      
      return matchesSearch && matchesCategory && matchesStock
    })
  }, [products, searchQuery, categoryFilter, stockFilter, inventory])

  // Select all filtered products
  const selectAll = () => {
    if (selectedProducts.size === filteredProducts.length) {
      setSelectedProducts(new Set())
    } else {
      setSelectedProducts(new Set(filteredProducts.map(p => p.id)))
    }
  }

  // Select individual product
  const toggleProduct = (productId) => {
    const newSelected = new Set(selectedProducts)
    if (newSelected.has(productId)) {
      newSelected.delete(productId)
    } else {
      newSelected.add(productId)
    }
    setSelectedProducts(newSelected)
  }

  // Preview bulk changes
  const previewChanges = () => {
    if (selectedProducts.size === 0) {
      toast.error('Please select products first')
      return
    }

    if (!bulkValue) {
      toast.error('Please enter a value for the bulk operation')
      return
    }

    const changes = Array.from(selectedProducts).map(productId => {
      const product = products.find(p => p.id === productId)
      const currentStock = inventory[productId] || 0
      
      let newValue, changeType
      
      switch (operationType) {
        case 'inventory':
          newValue = Math.max(0, currentStock + parseInt(bulkValue) || 0)
          changeType = 'stock'
          break
        case 'price':
          newValue = Math.max(0, (product.price || 0) + parseFloat(bulkValue) || 0)
          changeType = 'price'
          break
        case 'category':
          newValue = bulkValue
          changeType = 'category'
          break
        case 'status':
          newValue = bulkValue
          changeType = 'status'
          break
        default:
          newValue = bulkValue
          changeType = 'custom'
      }
      
      return {
        productId,
        productTitle: product.title,
        changeType,
        oldValue: changeType === 'stock' ? currentStock : 
                  changeType === 'price' ? product.price :
                  changeType === 'category' ? product.category :
                  changeType === 'status' ? product.status : 'N/A',
        newValue,
        change: changeType === 'stock' ? (parseInt(bulkValue) || 0) :
                changeType === 'price' ? (parseFloat(bulkValue) || 0) : 'N/A'
      }
    })
    
    setBulkChanges(changes)
    setPreviewMode(true)
  }

  // Apply bulk changes
  const applyChanges = async () => {
    setIsProcessing(true)
    
    try {
      let successCount = 0
      let errorCount = 0
      
      for (const change of bulkChanges) {
        try {
          switch (change.changeType) {
            case 'stock':
              await setStock(change.productId, change.newValue)
              break
            case 'price':
              await updateProduct(change.productId, { price: change.newValue })
              break
            case 'category':
              await updateProduct(change.productId, { category: change.newValue })
              break
            case 'status':
              await updateProduct(change.productId, { status: change.newValue })
              break
          }
          successCount++
          
          // Log the bulk operation
          auditLogger.log('bulk_operation', {
            operationType,
            productId: change.productId,
            productTitle: change.productTitle,
            changeType: change.changeType,
            oldValue: change.oldValue,
            newValue: change.newValue,
            change: change.change
          }, user?.id, user?.role)
          
        } catch (error) {
          console.error(`Failed to update product ${change.productId}:`, error)
          errorCount++
        }
      }
      
      if (successCount > 0) {
        toast.success(`Successfully updated ${successCount} products`)
        if (errorCount > 0) {
          toast.warning(`${errorCount} products failed to update`)
        }
      } else {
        toast.error('No products were updated')
      }
      
      // Reset state
      setSelectedProducts(new Set())
      setBulkValue('')
      setPreviewMode(false)
      setBulkChanges([])
      
    } catch (error) {
      toast.error('Failed to apply bulk changes')
      console.error('Bulk operation failed:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  // Cancel preview
  const cancelPreview = () => {
    setPreviewMode(false)
    setBulkChanges([])
  }

  // Export selected products
  const exportSelected = (format = 'csv') => {
    if (selectedProducts.size === 0) {
      toast.error('Please select products first')
      return
    }
    
    const selectedProductsData = products.filter(p => selectedProducts.has(p.id))
    const data = selectedProductsData.map(product => ({
      id: product.id,
      title: product.title,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: inventory[product.id] || 0,
      status: product.status || 'active',
      createdAt: product.createdAt,
      updatedAt: product.updatedAt
    }))
    
    if (format === 'json') {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `selected_products_${new Date().toISOString().split('T')[0]}.json`
      a.click()
      URL.revokeObjectURL(url)
    } else {
      // CSV export
      const headers = ['ID', 'Title', 'Description', 'Price', 'Category', 'Stock', 'Status', 'Created', 'Updated']
      const csvData = [headers.join(',')]
      
      data.forEach(product => {
        const row = [
          product.id,
          `"${product.title}"`,
          `"${product.description || ''}"`,
          product.price,
          product.category,
          product.stock,
          product.status,
          product.createdAt,
          product.updatedAt
        ].join(',')
        csvData.push(row)
      })
      
      const csv = csvData.join('\n')
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `selected_products_${new Date().toISOString().split('T')[0]}.csv`
      a.click()
      URL.revokeObjectURL(url)
    }
    
    toast.success(`Exported ${selectedProducts.size} products`)
  }

  // Delete selected products
  const deleteSelected = async () => {
    if (selectedProducts.size === 0) {
      toast.error('Please select products first')
      return
    }
    
    if (!confirm(`Are you sure you want to delete ${selectedProducts.size} products? This action cannot be undone.`)) {
      return
    }
    
    setIsProcessing(true)
    
    try {
      let successCount = 0
      let errorCount = 0
      
      for (const productId of selectedProducts) {
        try {
          await updateProduct(productId, { status: 'deleted' })
          successCount++
          
          // Log deletion
          const product = products.find(p => p.id === productId)
          auditLogger.log('bulk_delete', {
            productId,
            productTitle: product?.title || 'Unknown'
          }, user?.id, user?.role)
          
        } catch (error) {
          console.error(`Failed to delete product ${productId}:`, error)
          errorCount++
        }
      }
      
      if (successCount > 0) {
        toast.success(`Successfully deleted ${successCount} products`)
        if (errorCount > 0) {
          toast.warning(`${errorCount} products failed to delete`)
        }
      } else {
        toast.error('No products were deleted')
      }
      
      setSelectedProducts(new Set())
      
    } catch (error) {
      toast.error('Failed to delete products')
      console.error('Bulk delete failed:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Database className="h-8 w-8 text-primary" />
          Bulk Operations
        </h1>
        <p className="text-muted-foreground">
          Perform mass updates, inventory adjustments, and data management operations.
        </p>
      </div>

      {/* Operation Controls */}
      <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            Bulk Operation Settings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Operation Type</label>
              <select
                value={operationType}
                onChange={(e) => setOperationType(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border/50 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
              >
                <option value="inventory">Inventory Adjustment</option>
                <option value="price">Price Adjustment</option>
                <option value="category">Category Change</option>
                <option value="status">Status Change</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Value</label>
              <input
                type="text"
                value={bulkValue}
                onChange={(e) => setBulkValue(e.target.value)}
                placeholder={operationType === 'inventory' ? '+10 or -5' : 
                           operationType === 'price' ? '+5.99 or -2.50' : 
                           operationType === 'category' ? 'Electronics' : 'active'}
                className="w-full px-3 py-2 rounded-lg border border-border/50 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Selected</label>
              <div className="text-2xl font-bold text-primary">
                {selectedProducts.size}
              </div>
              <p className="text-xs text-muted-foreground">
                of {filteredProducts.length} products
              </p>
            </div>
            
            <div className="space-y-2 flex flex-col justify-end">
              <Button
                onClick={previewChanges}
                disabled={selectedProducts.size === 0 || !bulkValue}
                className="w-full"
              >
                <Edit3 className="h-4 w-4 mr-2" />
                Preview Changes
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters and Search */}
      <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-primary" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Search Products</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title or description..."
                  className="w-full pl-10 pr-3 py-2 rounded-lg border border-border/50 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border/50 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
              >
                <option value="all">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Stock Level</label>
              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border/50 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
              >
                <option value="all">All Stock Levels</option>
                <option value="low">Low Stock (≤10)</option>
                <option value="out">Out of Stock</option>
                <option value="healthy">Healthy Stock (>10)</option>
              </select>
            </div>
            
            <div className="space-y-2 flex flex-col justify-end">
              <Button
                onClick={selectAll}
                variant="outline"
                className="w-full"
              >
                {selectedProducts.size === filteredProducts.length ? 'Deselect All' : 'Select All'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Preview Mode */}
      {previewMode && (
        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-blue-200">
          <CardHeader className="bg-blue-50 border-b border-blue-200">
            <CardTitle className="flex items-center gap-2 text-blue-800">
              <AlertTriangle className="h-5 w-5" />
              Preview Changes ({bulkChanges.length} products)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="max-h-64 overflow-y-auto space-y-2">
                {bulkChanges.map((change, index) => (
                  <div key={change.productId} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex-1">
                      <div className="font-medium">{change.productTitle}</div>
                      <div className="text-sm text-blue-600">
                        {change.changeType}: {change.oldValue} → {change.newValue}
                        {change.change !== 'N/A' && (
                          <span className="ml-2 text-xs">
                            ({change.change > 0 ? '+' : ''}{change.change})
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="flex gap-3 justify-end">
                <Button
                  onClick={cancelPreview}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
                <Button
                  onClick={applyChanges}
                  disabled={isProcessing}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                >
                  {isProcessing ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  {isProcessing ? 'Applying...' : 'Apply Changes'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            Bulk Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={() => exportSelected('csv')}
              disabled={selectedProducts.size === 0}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Export CSV ({selectedProducts.size})
            </Button>
            
            <Button
              onClick={() => exportSelected('json')}
              disabled={selectedProducts.size === 0}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Export JSON ({selectedProducts.size})
            </Button>
            
            <Button
              onClick={deleteSelected}
              disabled={selectedProducts.size === 0 || isProcessing}
              variant="destructive"
              className="flex items-center gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Delete Selected ({selectedProducts.size})
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Products List */}
      <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Products ({filteredProducts.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredProducts.map(product => {
              const isSelected = selectedProducts.has(product.id)
              const currentStock = inventory[product.id] || 0
              
              return (
                <div
                  key={product.id}
                  className={`flex items-center gap-4 p-3 rounded-lg border transition-all duration-200 cursor-pointer hover:bg-muted/50 ${
                    isSelected ? 'border-primary bg-primary/5' : 'border-border/50'
                  }`}
                  onClick={() => toggleProduct(product.id)}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleProduct(product.id)}
                    className="h-4 w-4 text-primary focus:ring-primary/40 border-border/50 rounded"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{product.title}</div>
                    <div className="text-sm text-muted-foreground truncate">
                      {product.description || 'No description'}
                    </div>
                  </div>
                  
                  <div className="text-right space-y-1">
                    <div className="font-medium">${product.price}</div>
                    <div className={`text-sm ${
                      currentStock <= 0 ? 'text-red-600' :
                      currentStock <= 10 ? 'text-amber-600' :
                      'text-green-600'
                    }`}>
                      Stock: {currentStock}
                    </div>
                  </div>
                  
                  <div className="text-sm text-muted-foreground">
                    {product.category}
                  </div>
                </div>
              )
            })}
            
            {filteredProducts.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No products found matching your criteria.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
