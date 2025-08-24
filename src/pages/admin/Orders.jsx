import React, { useState, useEffect } from 'react'
import { useStore } from '@/store/store'
import { 
  Search, 
  Filter, 
  MoreVertical, 
  Eye, 
  Package, 
  Truck, 
  CheckCircle, 
  Clock,
  AlertCircle,
  DollarSign,
  TrendingUp,
  Users,
  Calendar,
  MapPin,
  Phone,
  Mail,
  CreditCard
} from 'lucide-react'

export default function Orders() {
  const { orders, loading } = useStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')
  const [selectedDateRange, setSelectedDateRange] = useState('all')
  const [sortBy, setSortBy] = useState('date')
  const [sortOrder, setSortOrder] = useState('desc')
  const [selectedOrder, setSelectedOrder] = useState(null)

  // Mock orders data for demonstration
  const mockOrders = [
    {
      id: 'ORD-001',
      customer: {
        name: 'John Doe',
        email: 'john.doe@example.com',
        phone: '+1 (555) 123-4567',
        address: '123 Commerce Street, New York, NY 10001'
      },
      items: [
        { id: 1, name: 'Premium Wireless Headphones', price: 199.99, quantity: 1, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&h=100&fit=crop' },
        { id: 2, name: 'Designer T-Shirt', price: 49.99, quantity: 2, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=100&h=100&fit=crop' }
      ],
      total: 299.97,
      status: 'delivered',
      paymentStatus: 'paid',
      paymentMethod: 'credit_card',
      orderDate: '2024-01-15T10:30:00Z',
      deliveryDate: '2024-01-18T14:20:00Z',
      trackingNumber: 'TRK123456789'
    },
    {
      id: 'ORD-002',
      customer: {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        phone: '+1 (555) 987-6543',
        address: '456 Business Ave, Los Angeles, CA 90210'
      },
      items: [
        { id: 3, name: 'Smart Watch', price: 299.99, quantity: 1, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop' }
      ],
      total: 299.99,
      status: 'shipped',
      paymentStatus: 'paid',
      paymentMethod: 'paypal',
      orderDate: '2024-01-16T15:45:00Z',
      deliveryDate: null,
      trackingNumber: 'TRK987654321'
    },
    {
      id: 'ORD-003',
      customer: {
        name: 'Bob Johnson',
        email: 'bob.johnson@example.com',
        phone: '+1 (555) 456-7890',
        address: '789 Market St, Chicago, IL 60601'
      },
      items: [
        { id: 4, name: 'Laptop Stand', price: 89.99, quantity: 1, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=100&h=100&fit=crop' }
      ],
      total: 89.99,
      status: 'processing',
      paymentStatus: 'pending',
      paymentMethod: 'credit_card',
      orderDate: '2024-01-17T09:15:00Z',
      deliveryDate: null,
      trackingNumber: null
    }
  ]

  const ordersData = orders.length > 0 ? orders : mockOrders

  const getStatusInfo = (status) => {
    switch (status) {
      case 'delivered':
        return { 
          color: 'text-green-600 bg-green-100 dark:bg-green-900/30', 
          icon: CheckCircle, 
          text: 'Delivered' 
        }
      case 'shipped':
        return { 
          color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30', 
          icon: Truck, 
          text: 'Shipped' 
        }
      case 'processing':
        return { 
          color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30', 
          icon: Clock, 
          text: 'Processing' 
        }
      case 'cancelled':
        return { 
          color: 'text-red-600 bg-red-100 dark:bg-red-900/30', 
          icon: AlertCircle, 
          text: 'Cancelled' 
        }
      default:
        return { 
          color: 'text-gray-600 bg-gray-100 dark:bg-gray-900/30', 
          icon: Clock, 
          text: 'Pending' 
        }
    }
  }

  const getPaymentStatusInfo = (status) => {
    switch (status) {
      case 'paid':
        return { 
          color: 'text-green-600 bg-green-100 dark:bg-green-900/30', 
          text: 'Paid' 
        }
      case 'pending':
        return { 
          color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30', 
          text: 'Pending' 
        }
      case 'failed':
        return { 
          color: 'text-red-600 bg-red-100 dark:bg-red-900/30', 
          text: 'Failed' 
        }
      default:
        return { 
          color: 'text-gray-600 bg-gray-100 dark:bg-gray-900/30', 
          text: 'Unknown' 
        }
    }
  }

  const getPaymentMethodInfo = (method) => {
    switch (method) {
      case 'credit_card':
        return { icon: CreditCard, text: 'Credit Card' }
      case 'paypal':
        return { icon: CreditCard, text: 'PayPal' }
      default:
        return { icon: CreditCard, text: 'Other' }
    }
  }

  const filteredOrders = ordersData
    .filter(order => {
      const matchesSearch = 
        order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customer.email.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesStatus = !selectedStatus || order.status === selectedStatus
      return matchesSearch && matchesStatus
    })
    .sort((a, b) => {
      let aValue, bValue
      
      switch (sortBy) {
        case 'date':
          aValue = new Date(a.orderDate)
          bValue = new Date(b.orderDate)
          break
        case 'total':
          aValue = a.total
          bValue = b.total
          break
        case 'customer':
          aValue = a.customer.name.toLowerCase()
          bValue = b.customer.name.toLowerCase()
          break
        default:
          aValue = new Date(a.orderDate)
          bValue = new Date(b.orderDate)
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

  const stats = [
    {
      name: 'Total Orders',
      value: ordersData.length,
      change: '+12%',
      changeType: 'positive',
      icon: Package
    },
    {
      name: 'Total Revenue',
      value: `$${ordersData.reduce((sum, order) => sum + order.total, 0).toFixed(2)}`,
      change: '+8.2%',
      changeType: 'positive',
      icon: DollarSign
    },
    {
      name: 'Pending Orders',
      value: ordersData.filter(o => o.status === 'processing').length,
      change: '-3%',
      changeType: 'negative',
      icon: Clock
    },
    {
      name: 'Delivered Orders',
      value: ordersData.filter(o => o.status === 'delivered').length,
      change: '+15%',
      changeType: 'positive',
      icon: CheckCircle
    }
  ]

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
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
            Orders
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage customer orders and track delivery status
          </p>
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300 placeholder:text-gray-400 dark:placeholder:text-gray-500"
            />
          </div>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
          >
            <option value="">All Statuses</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
          >
            <option value="date">Order Date</option>
            <option value="total">Total Amount</option>
            <option value="customer">Customer Name</option>
          </select>

          {/* Sort Order */}
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
          >
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.map((order, index) => {
          const statusInfo = getStatusInfo(order.status)
          const paymentStatusInfo = getPaymentStatusInfo(order.paymentStatus)
          const paymentMethodInfo = getPaymentMethodInfo(order.paymentMethod)
          const StatusIcon = statusInfo.icon
          
          return (
            <div
              key={order.id}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-300 animate-in slide-in-from-bottom-4 duration-500"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="p-6">
                {/* Order Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                      <StatusIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {order.id}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {formatDate(order.orderDate)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      ${order.total.toFixed(2)}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                        {statusInfo.text}
                      </span>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${paymentStatusInfo.color}`}>
                        {paymentStatusInfo.text}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Customer Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Customer Information
                    </h4>
                    <div className="space-y-2 text-sm">
                      <p className="text-gray-900 dark:text-white font-medium">{order.customer.name}</p>
                      <p className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        {order.customer.email}
                      </p>
                      <p className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        {order.customer.phone}
                      </p>
                      <p className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {order.customer.address}
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <CreditCard className="w-4 h-4" />
                      Payment & Shipping
                    </h4>
                    <div className="space-y-2 text-sm">
                      <p className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                        <paymentMethodInfo.icon className="w-4 h-4" />
                        {paymentMethodInfo.text}
                      </p>
                      {order.trackingNumber && (
                        <p className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                          <Truck className="w-4 h-4" />
                          Tracking: {order.trackingNumber}
                        </p>
                      )}
                      {order.deliveryDate && (
                        <p className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          Delivered: {formatDate(order.deliveryDate)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">Order Items</h4>
                  <div className="space-y-3">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-gray-900 dark:text-white">{item.name}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Qty: {item.quantity} × ${item.price}
                          </p>
                        </div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          ${(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-2">
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200">
                      <Eye className="w-4 h-4 mr-2 inline" />
                      View Details
                    </button>
                    {order.status === 'processing' && (
                      <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200">
                        <Truck className="w-4 h-4 mr-2 inline" />
                        Mark Shipped
                      </button>
                    )}
                    {order.status === 'shipped' && (
                      <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200">
                        <CheckCircle className="w-4 h-4 mr-2 inline" />
                        Mark Delivered
                      </button>
                    )}
                  </div>
                  
                  <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200">
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Empty State */}
      {filteredOrders.length === 0 && (
        <div className="text-center py-12">
          <Package className="w-16 h-16 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No orders found
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            {searchTerm || selectedStatus 
              ? 'Try adjusting your search or filter criteria'
              : 'Orders will appear here once customers start placing them'
            }
          </p>
        </div>
      )}
    </div>
  )
}
