import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { 
  X, 
  Plus, 
  Minus, 
  Trash2, 
  Package, 
  AlertTriangle, 
  TrendingUp, 
  BarChart3,
  DollarSign,
  Hash,
  Search,
  Filter,
  Eye,
  Edit,
  Save,
  RotateCcw,
  Download,
  Upload
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from '@/utils/toast'

// Enhanced validation schema
const inventorySchema = z.object({
  productId: z.string().min(1, 'Product is required'),
  currentStock: z.coerce.number().min(0, 'Stock cannot be negative'),
  reorderPoint: z.coerce.number().min(0, 'Reorder point cannot be negative'),
  maxStock: z.coerce.number().min(0, 'Max stock cannot be negative'),
  supplier: z.string().trim().min(1, 'Supplier is required'),
  cost: z.coerce.number().min(0, 'Cost cannot be negative'),
  leadTime: z.coerce.number().min(0, 'Lead time cannot be negative'),
  location: z.string().trim().min(1, 'Location is required'),
  notes: z.string().optional(),
})

const STOCK_LEVELS = [
  { value: 'critical', label: 'Critical (< 5)', color: 'bg-red-100 text-red-800', threshold: 5 },
  { value: 'low', label: 'Low (5-20)', color: 'bg-orange-100 text-orange-800', threshold: 20 },
  { value: 'medium', label: 'Medium (20-50)', color: 'bg-yellow-100 text-yellow-800', threshold: 50 },
  { value: 'high', label: 'High (50-100)', color: 'bg-blue-100 text-blue-800', threshold: 100 },
  { value: 'excess', label: 'Excess (> 100)', color: 'bg-green-100 text-green-800', threshold: Infinity },
]

const LOCATIONS = [
  'Warehouse A - Section 1',
  'Warehouse A - Section 2',
  'Warehouse B - Section 1',
  'Warehouse B - Section 2',
  'Storage Room 1',
  'Storage Room 2',
  'Display Area',
  'Back Stock',
]

export default function InventoryForm({ 
  inventory = null, 
  products = [], 
  onSave, 
  onCancel, 
  mode = 'create' 
}) {
  const [isLoading, setIsLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProducts, setSelectedProducts] = useState([])
  const [bulkOperations, setBulkOperations] = useState([])
  const [showBulkImport, setShowBulkImport] = useState(false)
  const [importData, setImportData] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    setValue,
    watch,
    reset
  } = useForm({
    resolver: zodResolver(inventorySchema),
    defaultValues: {
      productId: inventory?.productId || '',
      currentStock: inventory?.currentStock || 0,
      reorderPoint: inventory?.reorderPoint || 10,
      maxStock: inventory?.maxStock || 100,
      supplier: inventory?.supplier || '',
      cost: inventory?.cost || 0,
      leadTime: inventory?.leadTime || 7,
      location: inventory?.location || '',
      notes: inventory?.notes || '',
    }
  })

  const watchedValues = watch()

  // Filter products based on search
  const filteredProducts = products.filter(product =>
    product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.sku?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Get stock level status
  const getStockLevel = (stock) => {
    return STOCK_LEVELS.find(level => stock <= level.threshold) || STOCK_LEVELS[STOCK_LEVELS.length - 1]
  }

  // Calculate inventory value
  const inventoryValue = watchedValues.currentStock * watchedValues.cost

  // Calculate days of inventory
  const daysOfInventory = watchedValues.currentStock > 0 ? Math.ceil(watchedValues.currentStock / 10) : 0 // Assuming 10 units sold per day

  // Handle bulk stock adjustment
  const handleBulkStockAdjustment = (adjustment) => {
    if (selectedProducts.length === 0) {
      toast.error('Please select products first')
      return
    }

    const operations = selectedProducts.map(productId => ({
      productId,
      adjustment,
      timestamp: new Date().toISOString(),
    }))

    setBulkOperations(prev => [...prev, ...operations])
    toast.success(`Bulk stock adjustment applied to ${selectedProducts.length} products`)
    setSelectedProducts([])
  }

  // Handle bulk import
  const handleBulkImport = () => {
    try {
      const data = JSON.parse(importData)
      if (!Array.isArray(data)) {
        throw new Error('Data must be an array')
      }

      const operations = data.map(item => ({
        productId: item.productId,
        currentStock: item.currentStock || 0,
        reorderPoint: item.reorderPoint || 10,
        maxStock: item.maxStock || 100,
        supplier: item.supplier || '',
        cost: item.cost || 0,
        leadTime: item.leadTime || 7,
        location: item.location || '',
        notes: item.notes || '',
        timestamp: new Date().toISOString(),
      }))

      setBulkOperations(prev => [...prev, ...operations])
      toast.success(`Imported ${operations.length} inventory records`)
      setImportData('')
      setShowBulkImport(false)
    } catch (error) {
      toast.error(`Import failed: ${error.message}`)
    }
  }

  // Export inventory data
  const exportInventoryData = () => {
    const data = products.map(product => ({
      productId: product.id,
      title: product.title,
      sku: product.sku,
      category: product.category,
      currentStock: inventory?.currentStock || 0,
      reorderPoint: inventory?.reorderPoint || 10,
      maxStock: inventory?.maxStock || 100,
      supplier: inventory?.supplier || '',
      cost: inventory?.cost || 0,
      leadTime: inventory?.leadTime || 7,
      location: inventory?.location || '',
      notes: inventory?.notes || '',
    }))

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'inventory-export.json'
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Inventory data exported successfully')
  }

  // Form submission
  const onSubmit = async (data) => {
    setIsLoading(true)
    
    try {
      const inventoryData = {
        ...data,
        inventoryValue,
        daysOfInventory,
        stockLevel: getStockLevel(data.currentStock).value,
        lastUpdated: new Date().toISOString(),
      }
      
      await onSave(inventoryData)
      toast.success(`Inventory ${mode === 'create' ? 'created' : 'updated'} successfully`)
      reset()
    } catch (error) {
      toast.error(`Failed to ${mode} inventory: ${error.message}`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-card border rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border/50">
          <div>
            <h2 className="text-2xl font-bold">
              {mode === 'create' ? 'Add Inventory Item' : 'Edit Inventory Item'}
            </h2>
            <p className="text-muted-foreground">
              {mode === 'create' ? 'Add new inventory item' : 'Update inventory information'}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onCancel}
            className="h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Form Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-120px)]">
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column - Product Selection & Stock */}
              <div className="lg:col-span-2 space-y-6">
                {/* Product Selection */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5 text-primary" />
                      Product Selection
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Search Products</label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-10 pr-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                          placeholder="Search by name, SKU, or category"
                        />
                      </div>
                      
                      {searchQuery && filteredProducts.length > 0 && (
                        <div className="border border-border/50 rounded-lg max-h-48 overflow-y-auto">
                          {filteredProducts.map((product) => (
                            <div
                              key={product.id}
                              className="flex items-center justify-between p-3 hover:bg-muted/50 cursor-pointer border-b border-border/50 last:border-b-0"
                              onClick={() => {
                                setValue('productId', product.id)
                                setSearchQuery('')
                              }}
                            >
                              <div className="flex items-center gap-3">
                                <img
                                  src={product.image}
                                  alt={product.title}
                                  className="w-10 h-10 rounded object-cover"
                                />
                                <div>
                                  <p className="font-medium text-sm">{product.title}</p>
                                  <p className="text-xs text-muted-foreground">{product.sku} • {product.category}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-medium text-sm">${product.price?.toFixed(2)}</p>
                                <p className="text-xs text-muted-foreground">Current: {product.stock || 0}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {watchedValues.productId && (
                      <div className="p-3 border border-border/50 rounded-lg bg-muted/30">
                        <div className="flex items-center gap-3">
                          <img
                            src={products.find(p => p.id === watchedValues.productId)?.image}
                            alt="Selected product"
                            className="w-12 h-12 rounded object-cover"
                          />
                          <div>
                            <p className="font-medium">{products.find(p => p.id === watchedValues.productId)?.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {products.find(p => p.id === watchedValues.productId)?.sku} • 
                              {products.find(p => p.id === watchedValues.productId)?.category}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {errors.productId && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        {errors.productId.message}
                      </p>
                    )}
                  </CardContent>
                </Card>

                {/* Stock Management */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-primary" />
                      Stock Management
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Current Stock *</label>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setValue('currentStock', Math.max(0, watchedValues.currentStock - 1))}
                            className="px-2"
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <input
                            {...register('currentStock')}
                            type="number"
                            className="flex-1 px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200 text-center"
                            min="0"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setValue('currentStock', watchedValues.currentStock + 1)}
                            className="px-2"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        {errors.currentStock && (
                          <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            {errors.currentStock.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">Reorder Point *</label>
                        <input
                          {...register('reorderPoint')}
                          type="number"
                          className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                          min="0"
                        />
                        {errors.reorderPoint && (
                          <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            {errors.reorderPoint.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">Max Stock *</label>
                        <input
                          {...register('maxStock')}
                          type="number"
                          className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                          min="0"
                        />
                        {errors.maxStock && (
                          <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            {errors.maxStock.message}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Stock Level Indicator */}
                    <div className="p-3 border border-border/50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Stock Level:</span>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStockLevel(watchedValues.currentStock).color}`}>
                          {getStockLevel(watchedValues.currentStock).label}
                        </span>
                      </div>
                      
                      {watchedValues.currentStock <= watchedValues.reorderPoint && (
                        <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded text-amber-800 text-sm">
                          <AlertTriangle className="h-4 w-4 inline mr-2" />
                          Stock is at or below reorder point. Consider restocking.
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Supplier & Cost Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-primary" />
                      Supplier & Cost Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Supplier *</label>
                        <input
                          {...register('supplier')}
                          className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                          placeholder="Enter supplier name"
                        />
                        {errors.supplier && (
                          <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            {errors.supplier.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">Unit Cost *</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                          <input
                            {...register('cost')}
                            type="number"
                            step="0.01"
                            className="w-full pl-8 pr-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                            placeholder="0.00"
                          />
                        </div>
                        {errors.cost && (
                          <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            {errors.cost.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Lead Time (days) *</label>
                        <input
                          {...register('leadTime')}
                          type="number"
                          className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                          min="0"
                        />
                        {errors.leadTime && (
                          <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            {errors.leadTime.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">Storage Location *</label>
                        <select
                          {...register('location')}
                          className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                        >
                          <option value="">Select location</option>
                          {LOCATIONS.map((location) => (
                            <option key={location} value={location}>{location}</option>
                          ))}
                        </select>
                        {errors.location && (
                          <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            {errors.location.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Notes */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5 text-primary" />
                      Additional Notes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <textarea
                      {...register('notes')}
                      rows={4}
                      className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200 resize-none"
                      placeholder="Add inventory notes, special handling instructions, etc."
                    />
                  </CardContent>
                </Card>
              </div>

              {/* Right Column - Analytics & Actions */}
              <div className="space-y-6">
                {/* Inventory Analytics */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-primary" />
                      Inventory Analytics
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span>Inventory Value:</span>
                        <span className="font-semibold">${inventoryValue.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Days of Inventory:</span>
                        <span className="font-semibold">{daysOfInventory} days</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Stock Level:</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStockLevel(watchedValues.currentStock).color}`}>
                          {getStockLevel(watchedValues.currentStock).label}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Reorder Status:</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          watchedValues.currentStock <= watchedValues.reorderPoint 
                            ? 'bg-red-100 text-red-800' 
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {watchedValues.currentStock <= watchedValues.reorderPoint ? 'Reorder Needed' : 'Stock OK'}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Bulk Operations */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5 text-primary" />
                      Bulk Operations
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Quick Stock Adjustments</label>
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleBulkStockAdjustment(-5)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Minus className="h-4 w-4 mr-1" />
                          -5
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleBulkStockAdjustment(5)}
                          className="text-green-600 hover:text-green-700 hover:bg-green-50"
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          +5
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setShowBulkImport(true)}
                        className="w-full"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Bulk Import
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={exportInventoryData}
                        className="w-full"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Export Data
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Recent Operations */}
                {bulkOperations.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Package className="h-5 w-5 text-primary" />
                        Recent Operations
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 max-h-32 overflow-y-auto">
                        {bulkOperations.slice(-5).map((op, index) => (
                          <div key={index} className="text-xs p-2 bg-muted/30 rounded border border-border/50">
                            <div className="flex items-center justify-between">
                              <span>Product {op.productId}</span>
                              <span className={`px-2 py-1 rounded text-xs ${
                                op.adjustment > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                              }`}>
                                {op.adjustment > 0 ? '+' : ''}{op.adjustment}
                              </span>
                            </div>
                            <div className="text-muted-foreground text-xs">
                              {new Date(op.timestamp).toLocaleTimeString()}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>

            {/* Bulk Import Modal */}
            {showBulkImport && (
              <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70">
                <div className="bg-card border rounded-xl shadow-xl w-full max-w-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">Bulk Import Inventory</h3>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setShowBulkImport(false)}
                      className="h-6 w-6"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">JSON Data</label>
                      <textarea
                        value={importData}
                        onChange={(e) => setImportData(e.target.value)}
                        rows={8}
                        className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200 resize-none font-mono text-sm"
                        placeholder='[{"productId": "123", "currentStock": 50, "reorderPoint": 10, "maxStock": 100, "supplier": "Supplier Name", "cost": 25.99, "leadTime": 7, "location": "Warehouse A - Section 1", "notes": "Sample note"}]'
                      />
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        onClick={handleBulkImport}
                        disabled={!importData.trim()}
                        className="flex-1"
                      >
                        Import Data
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowBulkImport(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Form Actions */}
            <div className="flex items-center justify-between pt-6 border-t border-border/50">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {isDirty && (
                  <span className="flex items-center gap-1 text-amber-600">
                    <AlertTriangle className="h-3 w-3" />
                    Unsaved changes
                  </span>
                )}
              </div>
              
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="min-w-[120px]"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Saving...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Save className="h-4 w-4" />
                      {mode === 'create' ? 'Add Inventory' : 'Update Inventory'}
                    </div>
                  )}
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
