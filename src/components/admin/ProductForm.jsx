import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { 
  X, 
  Plus, 
  Trash2, 
  Upload, 
  Image as ImageIcon,
  Package,
  DollarSign,
  Tag,
  FileText,
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from '@/utils/toast'
import api from '@/api/client'
import { useStore } from '@/store/store'

// Enhanced validation schema
const productSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(100, 'Title must be less than 100 characters'),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(500, 'Description must be less than 500 characters'),
  price: z.coerce.number().min(0.01, 'Price must be greater than 0').max(99999.99, 'Price must be less than $100,000'),
  comparePrice: z.coerce.number().min(0, 'Compare price must be greater than or equal to 0').optional(),
  category: z.string().trim().min(1, 'Category is required'),
  brand: z.string().trim().optional(),
  sku: z.string().trim().max(50, 'SKU must be less than 50 characters').optional(),
  stock: z.coerce.number().min(0, 'Stock cannot be negative').default(0),
  weight: z.coerce.number().min(0, 'Weight must be greater than or equal to 0').optional(),
  dimensions: z.object({
    length: z.coerce.number().min(0, 'Length must be greater than or equal to 0').optional(),
    width: z.coerce.number().min(0, 'Width must be greater than or equal to 0').optional(),
    height: z.coerce.number().min(0, 'Height must be greater than or equal to 0').optional(),
  }).optional(),
  tags: z.array(z.string().trim().min(1)).optional().default([]),
  images: z.array(z.string().url('Image must be a valid URL')).min(1, 'At least one image is required'),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  metaTitle: z.string().trim().max(60, 'Meta title must be less than 60 characters').optional(),
  metaDescription: z.string().trim().max(160, 'Meta description must be less than 160 characters').optional(),
})

export default function ProductForm({ 
  product = null, 
  categories = [], 
  onSave, 
  onCancel, 
  mode = 'create' 
}) {
  const { addCategory: addCategoryStore } = useStore()
  const [isLoading, setIsLoading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [newTag, setNewTag] = useState('')
  const [newCategory, setNewCategory] = useState('')
  const [variants, setVariants] = useState(product?.variants || [])
  const [variantStock, setVariantStock] = useState({})
  const [variantSku, setVariantSku] = useState({})
  const [initialVariantStock, setInitialVariantStock] = useState({})
  const [initialVariants, setInitialVariants] = useState([])

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    setValue,
    watch,
    reset
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      title: product?.title || '',
      description: product?.description || '',
      price: product?.price || '',
      comparePrice: product?.comparePrice || '',
      category: product?.category || '',
      brand: product?.brand || '',
      sku: product?.sku || '',
      stock: product?.stock ?? 0,
      weight: product?.weight || '',
      dimensions: {
        length: product?.dimensions?.length || '',
        width: product?.dimensions?.width || '',
        height: product?.dimensions?.height || '',
      },
      tags: product?.tags || [],
      images: product?.images || [],
      isActive: product?.isActive ?? true,
      isFeatured: product?.isFeatured ?? false,
      isTrending: product?.isTrending ?? false,
      metaTitle: product?.metaTitle || '',
      metaDescription: product?.metaDescription || '',
    }
  })

  const watchedValues = watch()

  // Reset form when editing an existing product
  useEffect(() => {
    if (!product) return
    // Reset react-hook-form values
    reset({
      title: product.title || '',
      description: product.description || '',
      price: product.price || '',
      comparePrice: product.comparePrice || '',
      category: product.category || '',
      brand: product.brand || '',
      sku: product.sku || '',
      stock: product.stock ?? 0,
      weight: product.weight || '',
      dimensions: {
        length: product.dimensions?.length || '',
        width: product.dimensions?.width || '',
        height: product.dimensions?.height || '',
      },
      tags: product.tags || [],
      images: product.images || [],
      isActive: product.isActive ?? true,
      isFeatured: product.isFeatured ?? false,
      isTrending: product.isTrending ?? false,
      metaTitle: product.metaTitle || '',
      metaDescription: product.metaDescription || '',
    })
    // Reset variants and stock maps
    setVariants(product.variants || [])
    setVariantStock(product.variantInventory || {})
    setInitialVariantStock(product.variantInventory || {})
    setInitialVariants(product.variants || [])
  }, [product, reset])

  // Compute variant combinations and total stock
  const getVariantCombinations = () => {
    const clean = variants
      .filter(v => (v.name || '').trim())
      .map(v => ({
        name: v.name.trim(),
        values: (v.values || []).map(x => (x.label || '').trim()).filter(Boolean)
      }))
      .filter(v => v.values.length > 0)
    if (clean.length === 0) return []

    // Cartesian product of values
    const cartesian = (arrs) => arrs.reduce((acc, curr) => acc.flatMap(a => curr.map(b => [...a, b])), [[]])
    const valueSets = clean.map(v => v.values)
    const combos = cartesian(valueSets)
    return combos.map(values => {
      const parts = values.map((val, i) => `${clean[i].name}: ${val}`)
      const key = parts.join(' | ')
      return { key, parts, labels: values }
    })
  }

  const combinations = getVariantCombinations()
  const hasVariantCombos = combinations.length > 0
  const totalVariantStock = hasVariantCombos
    ? combinations.reduce((sum, c) => sum + (parseInt(variantStock[c.key], 10) || 0), 0)
    : 0

  // Handle image upload
  const handleImageUpload = async (file) => {
    if (!file) return
    
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
    if (!allowedTypes.includes(file.type)) {
      toast.error('Invalid file type. Please upload an image (JPEG, PNG, WebP, or GIF)')
      return
    }
    
    // Validate file size (10MB limit)
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      toast.error('File size too large. Please upload an image smaller than 10MB')
      return
    }
    
    setIsLoading(true)
    setUploadProgress(0)
    
    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90))
      }, 100)
      
      const result = await api.upload(file)
      clearInterval(progressInterval)
      setUploadProgress(100)
      
      if (result?.url) {
        const currentImages = watchedValues.images
        setValue('images', [...currentImages, result.url], { shouldValidate: true })
        toast.success('Image uploaded successfully')
      } else {
        throw new Error('Upload response missing URL')
      }
    } catch (error) {
      console.error('Image upload error:', error)
      toast.error(`Upload failed: ${error.message}`)
    } finally {
      setIsLoading(false)
      setUploadProgress(0)
    }
  }

  // Handle tag management
  const addTag = () => {
    if (newTag.trim() && !watchedValues.tags.includes(newTag.trim())) {
      setValue('tags', [...watchedValues.tags, newTag.trim()], { shouldValidate: true })
      setNewTag('')
    }
  }

  const removeTag = (tagToRemove) => {
    setValue('tags', watchedValues.tags.filter(tag => tag !== tagToRemove), { shouldValidate: true })
  }

  // Handle category management (persist to backend via store)
  const handleAddCategory = async () => {
    const name = newCategory.trim()
    if (!name || categories.includes(name)) return
    try {
      await addCategoryStore(name)
      toast.success('Category added successfully')
      setNewCategory('')
    } catch (e) {
      toast.error(`Failed to add category: ${e.message}`)
    }
  }

  // Handle variant management
  const addVariant = () => {
    setVariants([...variants, { name: '', values: [{ label: '' }] }])
  }

  const removeVariant = (index) => {
    setVariants(variants.filter((_, i) => i !== index))
  }

  const updateVariant = (index, field, value) => {
    const updated = [...variants]
    updated[index] = { ...updated[index], [field]: value }
    setVariants(updated)
  }

  const addVariantValue = (variantIndex) => {
    const updated = [...variants]
    updated[variantIndex].values.push({ label: '' })
    setVariants(updated)
  }

  const removeVariantValue = (variantIndex, valueIndex) => {
    const updated = [...variants]
    updated[variantIndex].values.splice(valueIndex, 1)
    setVariants(updated)
  }

  const updateVariantValue = (variantIndex, valueIndex, label) => {
    const updated = [...variants]
    updated[variantIndex].values[valueIndex].label = label
    setVariants(updated)
  }

  // Form submission
  const onSubmit = async (data) => {
    setIsLoading(true)
    
    try {
      // Prevent no-op updates (nothing changed)
      const variantsChanged = JSON.stringify(initialVariants) !== JSON.stringify(variants)
      const variantStockChanged = JSON.stringify(initialVariantStock) !== JSON.stringify(variantStock)
      const formChanged = isDirty || variantsChanged || variantStockChanged
      if (!formChanged) {
        // Nothing changed, do not call onSave
        setIsLoading(false)
        toast.success('No changes to save')
        return
      }

      // Validate required fields
      if (!data.title?.trim()) {
        throw new Error('Product title is required')
      }
      if (!data.description?.trim()) {
        throw new Error('Product description is required')
      }
      if (!data.price || data.price <= 0) {
        throw new Error('Product price must be greater than 0')
      }
      if (!data.category?.trim()) {
        throw new Error('Product category is required')
      }
      if (!data.images || data.images.length === 0) {
        throw new Error('At least one product image is required')
      }
      
      // Validate variant stock when variants exist
      if (hasVariantCombos) {
        const hasStock = Object.values(variantStock).some(stock => stock > 0)
        if (!hasStock) {
          throw new Error('At least one variant must have stock when variants are defined')
        }
      }

      const productData = {
        ...data,
        variants,
        // Attach stock rules
        stock: hasVariantCombos ? undefined : Number(data.stock || 0),
        variantInventory: hasVariantCombos ? { ...variantStock } : undefined,
        stockTotal: hasVariantCombos ? totalVariantStock : Number(data.stock || 0),
        createdAt: product?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      
      await onSave(productData)
      toast.success(`Product ${mode === 'create' ? 'created' : 'updated'} successfully`)
      reset()
    } catch (error) {
      console.error('Product form submission error:', error)
      toast.error(`Failed to ${mode} product: ${error.message}`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-gradient-to-br from-white via-gray-50/95 to-white border border-gray-200/60 rounded-3xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden animate-in slide-in-from-bottom-4 duration-500 scale-in-95">
        {/* Header */}
        <div className="flex items-center justify-between p-8 border-b border-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-gradient-to-r from-gray-50/80 to-white/80 backdrop-blur-sm">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text text-transparent">
              {mode === 'create' ? '✨ Create New Product' : '✏️ Edit Product'}
            </h2>
            <p className="text-gray-600 font-medium">
              {mode === 'create' ? 'Add a stunning new product to your catalog' : 'Update and enhance your product information'}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onCancel}
            className="h-10 w-10 rounded-full hover:bg-red-50 hover:text-red-600 transition-all duration-200 group"
          >
            <X className="h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
          </Button>
        </div>

        {/* Form Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-120px)] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
          <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-8">
            {/* Basic Information */}
            <Card className="group hover:shadow-lg transition-all duration-300 border-0 shadow-md bg-gradient-to-br from-white to-gray-50/50">
              <CardHeader className="bg-gradient-to-r from-blue-50/80 to-indigo-50/80 border-b border-blue-100/50">
                <CardTitle className="flex items-center gap-3 text-xl font-bold text-gray-800">
                  <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl text-white">
                    <Package className="h-6 w-6" />
                  </div>
                  Basic Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3 group">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      Product Title *
                    </label>
                    <input
                      {...register('title')}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 placeholder:text-gray-400 hover:border-gray-300"
                      placeholder="Enter product title"
                    />
                    {errors.title && (
                      <p className="text-sm text-red-500 flex items-center gap-2 animate-in slide-in-from-top-2 duration-200">
                        <AlertCircle className="h-4 w-4" />
                        {errors.title.message}
                      </p>
                    )}
                  </div>

                  {false && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium">SKU</label>
                      <input
                        {...register('sku')}
                        className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                        placeholder="Enter SKU"
                      />
                      {errors.sku && (
                        <p className="text-sm text-red-500 flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          {errors.sku.message}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="space-y-3 group">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      Category *
                    </label>
                    <div className="flex gap-3">
                      <select
                        {...register('category')}
                        className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl bg-white focus:ring-4 focus:ring-green-100 focus:border-green-500 transition-all duration-300 hover:border-gray-300"
                      >
                        <option value="">Select category</option>
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                      <input
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        placeholder="New category"
                        className="w-36 px-4 py-3 border-2 border-gray-200 rounded-xl bg-white text-sm focus:ring-4 focus:ring-green-100 focus:border-green-500 transition-all duration-300 hover:border-gray-300"
                      />
                      <Button
                        type="button"
                        onClick={handleAddCategory}
                        variant="outline"
                        size="sm"
                        className="px-4 py-3 rounded-xl border-2 border-green-200 hover:border-green-500 hover:bg-green-50 transition-all duration-300 hover:scale-105"
                      >
                        <Plus className="h-4 w-4 text-green-600" />
                      </Button>
                    </div>
                    {errors.category && (
                      <p className="text-sm text-red-500 flex items-center gap-2 animate-in slide-in-from-top-2 duration-200">
                        <AlertCircle className="h-4 w-4" />
                        {errors.category.message}
                      </p>
                    )}
                  </div>

                  {false && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Brand</label>
                      <input
                        {...register('brand')}
                        className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                        placeholder="Enter brand name"
                      />
                      {errors.brand && (
                        <p className="text-sm text-red-500 flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          {errors.brand.message}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-3 group">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                    Description *
                  </label>
                  <textarea
                    {...register('description')}
                    rows={4}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-white focus:ring-4 focus:ring-purple-100 focus:border-purple-500 transition-all duration-300 resize-none placeholder:text-gray-400 hover:border-gray-300"
                    placeholder="Enter product description"
                  />
                  {errors.description && (
                    <p className="text-sm text-red-500 flex items-center gap-2 animate-in slide-in-from-top-2 duration-200">
                      <AlertCircle className="h-4 w-4" />
                      {errors.description.message}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Pricing & Inventory */}
            <Card className="group hover:shadow-lg transition-all duration-300 border-0 shadow-md bg-gradient-to-br from-white to-amber-50/30">
              <CardHeader className="bg-gradient-to-r from-amber-50/80 to-orange-50/80 border-b border-amber-100/50">
                <CardTitle className="flex items-center gap-3 text-xl font-bold text-gray-800">
                  <div className="p-2 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl text-white">
                    <DollarSign className="h-6 w-6" />
                  </div>
                  Pricing & Inventory
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-3 group">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
                      Price *
                    </label>
                    <div className="relative group">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-600 font-semibold text-lg">$</span>
                      <input
                        {...register('price')}
                        type="number"
                        step="0.01"
                        className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl bg-white focus:ring-4 focus:ring-amber-100 focus:border-amber-500 transition-all duration-300 placeholder:text-gray-400 hover:border-gray-300"
                        placeholder="0.00"
                      />
                    </div>
                    {errors.price && (
                      <p className="text-sm text-red-500 flex items-center gap-2 animate-in slide-in-from-top-2 duration-200">
                        <AlertCircle className="h-4 w-4" />
                        {errors.price.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-3 group">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                      Compare Price
                    </label>
                    <div className="relative group">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-600 font-semibold text-lg">$</span>
                      <input
                        {...register('comparePrice')}
                        type="number"
                        step="0.01"
                        className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl bg-white focus:ring-4 focus:ring-orange-100 focus:border-orange-500 transition-all duration-300 placeholder:text-gray-400 hover:border-gray-300"
                        placeholder="0.00"
                      />
                    </div>
                    {errors.comparePrice && (
                      <p className="text-sm text-red-500 flex items-center gap-2 animate-in slide-in-from-top-2 duration-200">
                        <AlertCircle className="h-4 w-4" />
                        {errors.comparePrice.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-3 group">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                      Stock
                      {hasVariantCombos && (
                        <span className="ml-2 text-xs text-gray-500 font-normal">(Disabled - Use variant stock below)</span>
                      )}
                    </label>
                    <input
                      {...register('stock')}
                      type="number"
                      min={0}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-white focus:ring-4 focus:ring-red-100 focus:border-red-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:border-gray-300"
                      placeholder="0"
                      disabled={hasVariantCombos}
                    />
                    {hasVariantCombos && (
                      <div className="text-xs text-gray-600 bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-xl px-4 py-3 shadow-sm">
                        📦 Stock is managed per variant below. Total available: <span className="font-bold text-red-600">{totalVariantStock}</span>
                      </div>
                    )}
                  </div>
                </div>
                {false && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Weight (lbs)</label>
                      <input
                        {...register('weight')}
                        type="number"
                        step="0.01"
                        className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                        placeholder="0.00"
                      />
                      {errors.weight && (
                        <p className="text-sm text-red-500 flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          {errors.weight.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Length (in)</label>
                      <input
                        {...register('dimensions.length')}
                        type="number"
                        step="0.01"
                        className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                        placeholder="0.00"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Width (in)</label>
                      <input
                        {...register('dimensions.width')}
                        type="number"
                        step="0.01"
                        className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                        placeholder="0.00"
                      />
                    </div>
                </div>
                )}
              </CardContent>
            </Card>

            {/* Images */}
            <Card className="group hover:shadow-lg transition-all duration-300 border-0 shadow-md bg-gradient-to-br from-white to-emerald-50/30">
              <CardHeader className="bg-gradient-to-r from-emerald-50/80 to-teal-50/80 border-b border-emerald-100/50">
                <CardTitle className="flex items-center gap-3 text-xl font-bold text-gray-800">
                  <div className="p-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl text-white">
                    <ImageIcon className="h-6 w-6" />
                  </div>
                  Product Images
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 p-6">
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                    Upload Images *
                  </label>
                  <div className="border-2 border-dashed border-emerald-200 rounded-2xl p-8 text-center hover:border-emerald-400 hover:bg-emerald-50/30 transition-all duration-300 group cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        const files = Array.from(e.target.files || [])
                        files.forEach(handleImageUpload)
                      }}
                      className="hidden"
                      id="image-upload"
                    />
                    <label htmlFor="image-upload" className="cursor-pointer">
                      <div className="p-4 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-2xl inline-block mb-4 group-hover:scale-110 transition-transform duration-300">
                        <Upload className="h-12 w-12 text-emerald-600" />
                      </div>
                      <p className="text-lg font-semibold text-gray-700 mb-2">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-sm text-gray-500">
                        PNG, JPG, GIF up to 10MB
                      </p>
                    </label>
                  </div>
                  
                  {isLoading && (
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-emerald-500 to-teal-600 h-3 rounded-full transition-all duration-500 ease-out shadow-sm"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  )}
                </div>

                {watchedValues.images.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-semibold text-gray-700">Image Gallery</label>
                      <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full">First image is used as the product card image</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {watchedValues.images.map((image, index) => (
                        <div key={index} className="relative group animate-in slide-in-from-bottom-2 duration-300" style={{ animationDelay: `${index * 100}ms` }}>
                          <div className="aspect-square overflow-hidden rounded-2xl border-2 border-gray-200 hover:border-emerald-300 transition-all duration-300 group-hover:shadow-lg">
                            <img
                              src={image}
                              alt={`Product ${index + 1}`}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                            />
                          </div>
                          {index === 0 ? (
                            <span className="absolute top-2 left-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs px-3 py-1 rounded-full shadow-lg font-semibold">Primary</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                const imgs = [...watchedValues.images]
                                const [chosen] = imgs.splice(index, 1)
                                setValue('images', [chosen, ...imgs], { shouldValidate: true })
                              }}
                              className="absolute top-2 left-2 bg-black/80 text-white text-xs px-2 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-black hover:scale-105"
                              title="Set as primary"
                            >
                              Set primary
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              const newImages = watchedValues.images.filter((_, i) => i !== index)
                              setValue('images', newImages, { shouldValidate: true })
                            }}
                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-red-600 hover:scale-105 shadow-lg"
                            title="Remove image"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {errors.images && (
                  <p className="text-sm text-red-500 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.images.message}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Tags (hidden, not stored) */}
            {false && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="h-5 w-5 text-primary" />
                  Tags
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Tags</label>
                  <div className="flex gap-2">
                    <input
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                      className="flex-1 px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                      placeholder="Enter tag and press Enter"
                    />
                    <Button
                      type="button"
                      onClick={addTag}
                      variant="outline"
                      size="sm"
                      className="px-4"
                    >
                      Add
                    </Button>
                  </div>
                </div>

                {watchedValues.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {watchedValues.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="hover:text-red-600 transition-colors duration-200"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {errors.tags && (
                  <p className="text-sm text-red-500 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.tags.message}
                  </p>
                )}
              </CardContent>
            </Card>
            )}

            {/* Variants */}
            <Card className="group hover:shadow-lg transition-all duration-300 border-0 shadow-md bg-gradient-to-br from-white to-violet-50/30">
              <CardHeader className="bg-gradient-to-r from-violet-50/80 to-purple-50/80 border-b border-violet-100/50">
                <CardTitle className="flex items-center gap-3 text-xl font-bold text-gray-800">
                  <div className="p-2 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl text-white">
                    <Package className="h-6 w-6" />
                  </div>
                  Product Variants
                </CardTitle>
                {variants.length > 0 && (
                  <div className="text-sm text-gray-600 font-medium">
                    {hasVariantCombos ? (
                      <span className="flex items-center gap-2">
                        <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
                        {combinations.length} variant combinations • Total stock: <span className="font-bold text-green-600">{totalVariantStock}</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <span className="w-3 h-3 bg-amber-500 rounded-full animate-pulse"></span>
                        {variants.length} variant groups defined • No combinations yet
                      </span>
                    )}
                  </div>
                )}
              </CardHeader>
              <CardContent className="space-y-6 p-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600 font-medium">
                    Add variant options like size, color, material, etc.
                  </p>
                  <Button
                    type="button"
                    onClick={addVariant}
                    variant="outline"
                    size="sm"
                    className="px-4 py-2 rounded-xl border-2 border-violet-200 hover:border-violet-500 hover:bg-violet-50 transition-all duration-300 hover:scale-105"
                  >
                    <Plus className="h-4 w-4 mr-2 text-violet-600" />
                    Add Variant
                  </Button>
                </div>

                                {variants.length === 0 ? (
                  <div className="text-center py-12 text-gray-500 animate-in fade-in duration-500">
                    <div className="p-6 bg-gradient-to-br from-violet-100 to-purple-100 rounded-3xl inline-block mb-4">
                      <Package className="h-16 w-16 text-violet-500" />
                    </div>
                    <p className="text-lg font-semibold text-gray-700 mb-2">No variants defined yet</p>
                    <p className="text-sm text-gray-500">Add variant options like size, color, material, etc.</p>
                  </div>
                ) : (
                  variants.map((variant, variantIndex) => (
                    <div key={variantIndex} className="border-2 border-violet-200 rounded-2xl p-6 space-y-4 bg-gradient-to-br from-white to-violet-50/30 hover:shadow-lg transition-all duration-300 animate-in slide-in-from-bottom-2 duration-300" style={{ animationDelay: `${variantIndex * 100}ms` }}>
                      <div className="flex items-center justify-between">
                        <input
                          value={variant.name}
                          onChange={(e) => updateVariant(variantIndex, 'name', e.target.value)}
                          placeholder="Variant name (e.g., Size, Color)"
                          className="flex-1 px-4 py-3 border-2 border-violet-200 rounded-xl bg-white focus:ring-4 focus:ring-violet-100 focus:border-violet-500 transition-all duration-300 mr-4 placeholder:text-gray-400 hover:border-violet-300"
                        />
                        <Button
                          type="button"
                          onClick={() => removeVariant(variantIndex)}
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 p-3 rounded-xl transition-all duration-300 hover:scale-105"
                        >
                          <Trash2 className="h-5 w-5" />
                        </Button>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-semibold text-gray-700">Values</label>
                          <Button
                            type="button"
                            onClick={() => addVariantValue(variantIndex)}
                            variant="outline"
                            size="sm"
                            className="px-3 py-2 rounded-xl border-2 border-violet-200 hover:border-violet-500 hover:bg-violet-50 transition-all duration-300 hover:scale-105"
                          >
                            <Plus className="h-3 w-3 mr-1 text-violet-600" />
                            Add Value
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {variant.values.map((value, valueIndex) => (
                            <div key={valueIndex} className="flex items-center gap-2 animate-in slide-in-from-left-2 duration-300" style={{ animationDelay: `${valueIndex * 50}ms` }}>
                              <input
                                value={value.label}
                                onChange={(e) => updateVariantValue(variantIndex, valueIndex, e.target.value)}
                                placeholder="Value"
                                className="flex-1 px-3 py-2 border-2 border-violet-200 rounded-lg bg-white text-sm focus:ring-2 focus:ring-violet-100 focus:border-violet-500 transition-all duration-300 placeholder:text-gray-400 hover:border-violet-300"
                              />
                              {variant.values.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeVariantValue(variantIndex, valueIndex)}
                                  className="text-red-600 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 transition-all duration-300 hover:scale-105"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))
                )}

                {hasVariantCombos && (
                  <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-500">
                    <div className="flex items-center justify-between">
                      <div className="text-lg font-bold text-gray-800">Variant Stock Management</div>
                      <div className="text-sm text-gray-600 bg-gradient-to-r from-green-100 to-emerald-100 px-4 py-2 rounded-full border border-green-200">
                        Total stock: <span className="font-bold text-green-700">{totalVariantStock}</span>
                      </div>
                    </div>
                    <div className="border-2 border-violet-200 rounded-2xl overflow-hidden bg-gradient-to-br from-white to-violet-50/20 shadow-lg">
                      <div className="bg-gradient-to-r from-violet-100 to-purple-100 px-6 py-4 border-b border-violet-200">
                        <div className="text-sm font-semibold text-violet-800">Set stock for each variant combination</div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
                        {combinations.map((combo, index) => (
                          <div key={combo.key} className="flex items-center justify-between p-4 border-b border-violet-100 last:border-b-0 hover:bg-violet-50/50 transition-all duration-300 animate-in slide-in-from-right-2 duration-300" style={{ animationDelay: `${index * 100}ms` }}>
                            <div className="text-sm font-semibold text-gray-700">{combo.key}</div>
                            <div className="flex items-center gap-3">
                              <input
                                type="number"
                                min={0}
                                className="w-32 px-3 py-2 text-sm border-2 border-violet-200 rounded-xl bg-white focus:ring-2 focus:ring-violet-100 focus:border-violet-500 transition-all duration-300 hover:border-violet-300"
                                value={variantStock[combo.key] ?? ''}
                                onChange={(e) => {
                                  const value = e.target.value
                                  const numValue = value === '' ? '' : Math.max(0, parseInt(value, 10) || 0)
                                  setVariantStock(prev => ({ ...prev, [combo.key]: numValue }))
                                }}
                                onBlur={(e) => {
                                  // Ensure the value is a valid number on blur
                                  const value = e.target.value
                                  if (value !== '' && (isNaN(value) || parseInt(value, 10) < 0)) {
                                    setVariantStock(prev => ({ ...prev, [combo.key]: 0 }))
                                  }
                                }}
                                placeholder="0"
                              />
                              <span className="text-sm text-violet-600 font-semibold w-10 text-center bg-violet-100 px-2 py-1 rounded-lg">
                                {variantStock[combo.key] || 0}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    {totalVariantStock === 0 && (
                      <div className="text-sm text-amber-700 bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-2xl px-6 py-4 shadow-sm animate-pulse">
                        ⚠️ Warning: No stock defined for variants. At least one variant must have stock.
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Advanced Options */}
            {false && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Advanced Options
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="flex items-center space-x-2">
                    <input
                      {...register('isActive')}
                      type="checkbox"
                      id="isActive"
                      className="rounded border-border/50 text-primary focus:ring-primary/40"
                    />
                    <label htmlFor="isActive" className="text-sm font-medium">
                      Active Product
                    </label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      {...register('isFeatured')}
                      type="checkbox"
                      id="isFeatured"
                      className="rounded border-border/50 text-primary focus:ring-primary/40"
                    />
                    <label htmlFor="isFeatured" className="text-sm font-medium">
                      Featured Product
                    </label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      {...register('isTrending')}
                      type="checkbox"
                      id="isTrending"
                      className="rounded border-border/50 text-primary focus:ring-primary/40"
                    />
                    <label htmlFor="isTrending" className="text-sm font-medium">
                      Trending Product
                    </label>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Meta Title</label>
                    <input
                      {...register('metaTitle')}
                      className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                      placeholder="SEO meta title"
                    />
                    {errors.metaTitle && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors.metaTitle.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Meta Description</label>
                    <textarea
                      {...register('metaDescription')}
                      rows={3}
                      className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200 resize-none"
                      placeholder="SEO meta description"
                    />
                    {errors.metaDescription && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors.metaDescription.message}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            )}

            {/* Form Actions */}
            <div className="flex items-center justify-between pt-8 border-t-2 border-gradient-to-r from-gray-100 via-gray-200 to-gray-100 bg-gradient-to-r from-gray-50/50 to-white/50 rounded-2xl p-6">
              <div className="flex items-center gap-3">
                {isDirty && (
                  <span className="flex items-center gap-2 text-amber-700 bg-gradient-to-r from-amber-50 to-yellow-50 px-4 py-2 rounded-full border border-amber-200 animate-pulse">
                    <AlertCircle className="h-4 w-4" />
                    <span className="font-semibold">Unsaved changes</span>
                  </span>
                )}
              </div>
              
              <div className="flex items-center gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                  disabled={isLoading}
                  className="px-6 py-3 rounded-xl border-2 border-gray-300 hover:border-gray-400 hover:bg-gray-50 transition-all duration-300 hover:scale-105"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="min-w-[140px] px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span className="font-medium">Saving...</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5" />
                      <span className="font-medium">{mode === 'create' ? 'Create Product' : 'Update Product'}</span>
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
