import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { 
  X, 
  Plus, 
  Trash2, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Package, 
  DollarSign, 
  Truck,
  CreditCard,
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff,
  Search,
  ShoppingCart
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from '@/utils/toast'

// Enhanced validation schema
const orderSchema = z.object({
  customer: z.object({
    firstName: z.string().trim().min(1, 'First name is required'),
    lastName: z.string().trim().min(1, 'Last name is required'),
    email: z.string().email('Valid email is required'),
    phone: z.string().trim().min(10, 'Phone number must be at least 10 digits'),
  }),
  shipping: z.object({
    address: z.string().trim().min(1, 'Address is required'),
    city: z.string().trim().min(1, 'City is required'),
    state: z.string().trim().min(1, 'State is required'),
    zipCode: z.string().trim().min(5, 'ZIP code must be at least 5 characters'),
    country: z.string().trim().min(1, 'Country is required'),
  }),
  billing: z.object({
    address: z.string().trim().min(1, 'Billing address is required'),
    city: z.string().trim().min(1, 'Billing city is required'),
    state: z.string().trim().min(1, 'Billing state is required'),
    zipCode: z.string().trim().min(5, 'Billing ZIP code must be at least 5 characters'),
    country: z.string().trim().min(1, 'Billing country is required'),
  }),
  items: z.array(z.object({
    productId: z.string().min(1, 'Product is required'),
    quantity: z.coerce.number().min(1, 'Quantity must be at least 1'),
    price: z.coerce.number().min(0.01, 'Price must be greater than 0'),
  })).min(1, 'At least one item is required'),
  status: z.enum(['pending', 'confirmed', 'processing', 'shipping', 'delivering', 'delivered', 'cancelled', 'refunded']),
  paymentMethod: z.enum(['credit_card', 'paypal', 'bank_transfer', 'cash_on_delivery']),
  paymentStatus: z.enum(['pending', 'paid', 'failed', 'refunded']),
  shippingMethod: z.enum(['standard', 'express', 'overnight']),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
})

const ORDER_STATUSES = [
  { value: 'pending', label: 'Pending', color: 'bg-gray-100 text-gray-800' },
  { value: 'confirmed', label: 'Confirmed', color: 'bg-blue-100 text-blue-800' },
  { value: 'processing', label: 'Processing', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'shipping', label: 'Shipping', color: 'bg-indigo-100 text-indigo-800' },
  { value: 'delivering', label: 'Delivering', color: 'bg-purple-100 text-purple-800' },
  { value: 'delivered', label: 'Delivered', color: 'bg-green-100 text-green-800' },
  { value: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-800' },
  { value: 'refunded', label: 'Refunded', color: 'bg-orange-100 text-orange-800' },
]

const PAYMENT_METHODS = [
  { value: 'credit_card', label: 'Credit Card', icon: CreditCard },
  { value: 'paypal', label: 'PayPal', icon: CreditCard },
  { value: 'bank_transfer', label: 'Bank Transfer', icon: CreditCard },
  { value: 'cash_on_delivery', label: 'Cash on Delivery', icon: CreditCard },
]

const PAYMENT_STATUSES = [
  { value: 'pending', label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'paid', label: 'Paid', color: 'bg-green-100 text-green-800' },
  { value: 'failed', label: 'Failed', color: 'bg-red-100 text-red-800' },
  { value: 'refunded', label: 'Refunded', color: 'bg-orange-100 text-orange-800' },
]

const SHIPPING_METHODS = [
  { value: 'standard', label: 'Standard (3-5 days)', price: 5.99 },
  { value: 'express', label: 'Express (1-2 days)', price: 12.99 },
  { value: 'overnight', label: 'Overnight', price: 24.99 },
]

export default function OrderForm({ 
  order = null, 
  products = [], 
  onSave, 
  onCancel, 
  mode = 'create' 
}) {
  const [isLoading, setIsLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProducts, setSelectedProducts] = useState([])
  const [useShippingForBilling, setUseShippingForBilling] = useState(true)
  const [newTag, setNewTag] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    setValue,
    watch,
    reset
  } = useForm({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      customer: {
        firstName: order?.customer?.firstName || '',
        lastName: order?.customer?.lastName || '',
        email: order?.customer?.email || '',
        phone: order?.customer?.phone || '',
      },
      shipping: {
        address: order?.shipping?.address || '',
        city: order?.shipping?.city || '',
        state: order?.shipping?.state || '',
        zipCode: order?.shipping?.zipCode || '',
        country: order?.shipping?.country || 'United States',
      },
      billing: {
        address: order?.billing?.address || '',
        city: order?.billing?.city || '',
        state: order?.billing?.state || '',
        zipCode: order?.billing?.zipCode || '',
        country: order?.billing?.country || 'United States',
      },
      items: order?.items || [],
      status: order?.status || 'pending',
      paymentMethod: order?.paymentMethod || 'credit_card',
      paymentStatus: order?.paymentStatus || 'pending',
      shippingMethod: order?.shippingMethod || 'standard',
      notes: order?.notes || '',
      tags: order?.tags || [],
    }
  })

  const watchedValues = watch()

  // Filter products based on search
  const filteredProducts = products.filter(product =>
    product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.sku?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Add product to order
  const addProductToOrder = (product) => {
    const existingItem = watchedValues.items.find(item => item.productId === product.id)
    
    if (existingItem) {
      setValue('items', watchedValues.items.map(item => 
        item.productId === product.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ), { shouldValidate: true })
    } else {
      setValue('items', [...watchedValues.items, {
        productId: product.id,
        quantity: 1,
        price: product.price
      }], { shouldValidate: true })
    }
    
    setSearchQuery('')
    setSelectedProducts([])
  }

  // Remove product from order
  const removeProductFromOrder = (productId) => {
    setValue('items', watchedValues.items.filter(item => item.productId !== productId), { shouldValidate: true })
  }

  // Update item quantity
  const updateItemQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeProductFromOrder(productId)
      return
    }
    
    setValue('items', watchedValues.items.map(item => 
      item.productId === productId 
        ? { ...item, quantity: Math.max(1, quantity) }
        : item
    ), { shouldValidate: true })
  }

  // Update item price
  const updateItemPrice = (productId, price) => {
    setValue('items', watchedValues.items.map(item => 
      item.productId === productId 
        ? { ...item, price: Math.max(0.01, price) }
        : item
    ), { shouldValidate: true })
  }

  // Calculate totals
  const subtotal = watchedValues.items.reduce((sum, item) => sum + (item.quantity * item.price), 0)
  const shippingCost = SHIPPING_METHODS.find(m => m.value === watchedValues.shippingMethod)?.price || 0
  const tax = subtotal * 0.08 // 8% tax rate
  const total = subtotal + shippingCost + tax

  // Handle shipping/billing address sync
  useEffect(() => {
    if (useShippingForBilling) {
      setValue('billing.address', watchedValues.shipping.address)
      setValue('billing.city', watchedValues.shipping.city)
      setValue('billing.state', watchedValues.shipping.state)
      setValue('billing.zipCode', watchedValues.shipping.zipCode)
      setValue('billing.country', watchedValues.shipping.country)
    }
  }, [useShippingForBilling, watchedValues.shipping, setValue])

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

  // Form submission
  const onSubmit = async (data) => {
    setIsLoading(true)
    
    try {
      const orderData = {
        ...data,
        subtotal,
        shippingCost,
        tax,
        total,
        createdAt: order?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      
      await onSave(orderData)
      toast.success(`Order ${mode === 'create' ? 'created' : 'updated'} successfully`)
      reset()
    } catch (error) {
      toast.error(`Failed to ${mode} order: ${error.message}`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-card border rounded-2xl shadow-2xl w-full max-w-7xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border/50">
          <div>
            <h2 className="text-2xl font-bold">
              {mode === 'create' ? 'Create New Order' : 'Edit Order'}
            </h2>
            <p className="text-muted-foreground">
              {mode === 'create' ? 'Create a new customer order' : 'Update order information'}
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
              {/* Left Column - Customer & Shipping */}
              <div className="lg:col-span-2 space-y-6">
                {/* Customer Information */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5 text-primary" />
                      Customer Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">First Name *</label>
                        <input
                          {...register('customer.firstName')}
                          className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                          placeholder="Enter first name"
                        />
                        {errors.customer?.firstName && (
                          <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {errors.customer.firstName.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">Last Name *</label>
                        <input
                          {...register('customer.lastName')}
                          className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                          placeholder="Enter last name"
                        />
                        {errors.customer?.lastName && (
                          <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {errors.customer.lastName.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Email *</label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <input
                            {...register('customer.email')}
                            type="email"
                            className="w-full pl-10 pr-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                            placeholder="Enter email address"
                          />
                        </div>
                        {errors.customer?.email && (
                          <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {errors.customer.email.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">Phone *</label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <input
                            {...register('customer.phone')}
                            type="tel"
                            className="w-full pl-10 pr-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                            placeholder="Enter phone number"
                          />
                        </div>
                        {errors.customer?.phone && (
                          <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {errors.customer.phone.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Shipping Address */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Truck className="h-5 w-5 text-primary" />
                      Shipping Address
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Address *</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                          {...register('shipping.address')}
                          className="w-full pl-10 pr-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                          placeholder="Enter shipping address"
                        />
                      </div>
                      {errors.shipping?.address && (
                        <p className="text-sm text-red-500 flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          {errors.shipping.address.message}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">City *</label>
                        <input
                          {...register('shipping.city')}
                          className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                          placeholder="City"
                        />
                        {errors.shipping?.city && (
                          <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {errors.shipping.city.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">State *</label>
                        <input
                          {...register('shipping.state')}
                          className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                          placeholder="State"
                        />
                        {errors.shipping?.state && (
                          <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {errors.shipping.state.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">ZIP Code *</label>
                        <input
                          {...register('shipping.zipCode')}
                          className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                          placeholder="ZIP Code"
                        />
                        {errors.shipping?.zipCode && (
                          <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {errors.shipping.zipCode.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">Country *</label>
                        <select
                          {...register('shipping.country')}
                          className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                        >
                          <option value="United States">United States</option>
                          <option value="Canada">Canada</option>
                          <option value="United Kingdom">United Kingdom</option>
                          <option value="Germany">Germany</option>
                          <option value="France">France</option>
                          <option value="Australia">Australia</option>
                        </select>
                        {errors.shipping?.country && (
                          <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {errors.shipping.country.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Billing Address */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5 text-primary" />
                      Billing Address
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="useShippingForBilling"
                        checked={useShippingForBilling}
                        onChange={(e) => setUseShippingForBilling(e.target.checked)}
                        className="rounded border-border/50 text-primary focus:ring-primary/40"
                      />
                      <label htmlFor="useShippingForBilling" className="text-sm font-medium">
                        Same as shipping address
                      </label>
                    </div>

                    {!useShippingForBilling && (
                      <>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Billing Address *</label>
                          <input
                            {...register('billing.address')}
                            className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                            placeholder="Enter billing address"
                          />
                          {errors.billing?.address && (
                            <p className="text-sm text-red-500 flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" />
                              {errors.billing.address.message}
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div className="space-y-2">
                            <label className="text-sm font-medium">City *</label>
                            <input
                              {...register('billing.city')}
                              className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                              placeholder="City"
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-sm font-medium">State *</label>
                            <input
                              {...register('billing.state')}
                              className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                              placeholder="State"
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-sm font-medium">ZIP Code *</label>
                            <input
                              {...register('billing.zipCode')}
                              className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                              placeholder="ZIP Code"
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-sm font-medium">Country *</label>
                            <select
                              {...register('billing.country')}
                              className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                            >
                              <option value="United States">United States</option>
                              <option value="Canada">Canada</option>
                              <option value="United Kingdom">United Kingdom</option>
                              <option value="Germany">Germany</option>
                              <option value="France">France</option>
                              <option value="Australia">Australia</option>
                            </select>
                          </div>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>

                {/* Order Items */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ShoppingCart className="h-5 w-5 text-primary" />
                      Order Items
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Product Search */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Add Products</label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-10 pr-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                          placeholder="Search products by name or SKU"
                        />
                      </div>
                      
                      {searchQuery && filteredProducts.length > 0 && (
                        <div className="border border-border/50 rounded-lg max-h-48 overflow-y-auto">
                          {filteredProducts.map((product) => (
                            <div
                              key={product.id}
                              className="flex items-center justify-between p-3 hover:bg-muted/50 cursor-pointer border-b border-border/50 last:border-b-0"
                              onClick={() => addProductToOrder(product)}
                            >
                              <div className="flex items-center gap-3">
                                <img
                                  src={product.image}
                                  alt={product.title}
                                  className="w-10 h-10 rounded object-cover"
                                />
                                <div>
                                  <p className="font-medium text-sm">{product.title}</p>
                                  <p className="text-xs text-muted-foreground">{product.sku}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-medium text-sm">${product.price?.toFixed(2)}</p>
                                <p className="text-xs text-muted-foreground">In Stock: {product.stock || 0}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Order Items List */}
                    {watchedValues.items.length > 0 && (
                      <div className="space-y-3">
                        <div className="text-sm font-medium text-muted-foreground">Order Items</div>
                        {watchedValues.items.map((item, index) => {
                          const product = products.find(p => p.id === item.productId)
                          if (!product) return null
                          
                          return (
                            <div key={item.productId} className="flex items-center justify-between p-3 border border-border/50 rounded-lg bg-muted/30">
                              <div className="flex items-center gap-3">
                                <img
                                  src={product.image}
                                  alt={product.title}
                                  className="w-12 h-12 rounded object-cover"
                                />
                                <div>
                                  <p className="font-medium">{product.title}</p>
                                  <p className="text-sm text-muted-foreground">{product.sku}</p>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2">
                                  <label className="text-sm">Qty:</label>
                                  <input
                                    type="number"
                                    value={item.quantity}
                                    onChange={(e) => updateItemQuantity(item.productId, parseInt(e.target.value))}
                                    className="w-16 px-2 py-1 border border-border/50 rounded bg-background text-sm text-center"
                                    min="1"
                                  />
                                </div>
                                
                                <div className="flex items-center gap-2">
                                  <label className="text-sm">Price:</label>
                                  <input
                                    type="number"
                                    step="0.01"
                                    value={item.price}
                                    onChange={(e) => updateItemPrice(item.productId, parseFloat(e.target.value))}
                                    className="w-20 px-2 py-1 border border-border/50 rounded bg-background text-sm text-center"
                                    min="0.01"
                                  />
                                </div>
                                
                                <div className="text-right min-w-[80px]">
                                  <p className="font-medium">${(item.quantity * item.price).toFixed(2)}</p>
                                </div>
                                
                                <button
                                  type="button"
                                  onClick={() => removeProductFromOrder(item.productId)}
                                  className="text-red-600 hover:text-red-700 p-1"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}

                    {errors.items && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors.items.message}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Right Column - Order Details & Actions */}
              <div className="space-y-6">
                {/* Order Summary */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5 text-primary" />
                      Order Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span>Subtotal:</span>
                        <span>${subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Shipping:</span>
                        <span>${shippingCost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Tax (8%):</span>
                        <span>${tax.toFixed(2)}</span>
                      </div>
                      <div className="border-t border-border/50 pt-2">
                        <div className="flex justify-between font-semibold">
                          <span>Total:</span>
                          <span>${total.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Order Settings */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5 text-primary" />
                      Order Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Order Status</label>
                      <select
                        {...register('status')}
                        className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Payment Method</label>
                      <select
                        {...register('paymentMethod')}
                        className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                      >
                        {PAYMENT_METHODS.map((method) => (
                          <option key={method.value} value={method.value}>
                            {method.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Payment Status</label>
                      <select
                        {...register('paymentStatus')}
                        className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                      >
                        {PAYMENT_STATUSES.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Shipping Method</label>
                      <select
                        {...register('shippingMethod')}
                        className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                      >
                        {SHIPPING_METHODS.map((method) => (
                          <option key={method.value} value={method.value}>
                            {method.label} - ${method.price}
                          </option>
                        ))}
                      </select>
                    </div>
                  </CardContent>
                </Card>

                {/* Tags */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5 text-primary" />
                      Tags
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Add Tags</label>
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
                          className="px-3"
                        >
                          <Plus className="h-4 w-4" />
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
                  </CardContent>
                </Card>

                {/* Notes */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Package className="h-5 w-5 text-primary" />
                      Notes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <textarea
                      {...register('notes')}
                      rows={4}
                      className="w-full px-3 py-2 border border-border/50 rounded-lg bg-background focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200 resize-none"
                      placeholder="Add order notes..."
                    />
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-between pt-6 border-t border-border/50">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {isDirty && (
                  <span className="flex items-center gap-1 text-amber-600">
                    <AlertCircle className="h-3 w-3" />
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
                      <CheckCircle className="h-4 w-4" />
                      {mode === 'create' ? 'Create Order' : 'Update Order'}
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
