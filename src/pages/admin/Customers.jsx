import React, { useState, useEffect } from 'react'
import { useStore } from '@/store/store'
import { 
  Search, 
  Filter, 
  MoreVertical, 
  Edit, 
  Eye, 
  Mail,
  Phone,
  Calendar,
  MapPin,
  User,
  Users,
  TrendingUp,
  ShoppingBag,
  DollarSign,
  Star,
  Crown,
  Shield,
  Download,
  RefreshCw,
  Settings,
  AlertCircle,
  CheckCircle,
  Clock,
  Ban
} from 'lucide-react'

export default function Customers() {
  const { users } = useStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [sortOrder, setSortOrder] = useState('asc')
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [viewMode, setViewMode] = useState('grid')

  // Mock customer data for demonstration
  const mockCustomers = [
    {
      id: 'CUST-001',
      name: 'John Smith',
      email: 'john.smith@email.com',
      phone: '+1 (555) 123-4567',
      status: 'active',
      joinDate: '2024-01-15',
      totalOrders: 12,
      totalSpent: 1247.50,
      lastOrder: '2024-03-20',
      location: 'New York, NY',
      tier: 'gold',
      avatar: null
    },
    {
      id: 'CUST-002',
      name: 'Sarah Johnson',
      email: 'sarah.j@email.com',
      phone: '+1 (555) 234-5678',
      status: 'active',
      joinDate: '2023-11-08',
      totalOrders: 8,
      totalSpent: 892.30,
      lastOrder: '2024-03-15',
      location: 'Los Angeles, CA',
      tier: 'silver',
      avatar: null
    },
    {
      id: 'CUST-003',
      name: 'Michael Brown',
      email: 'mike.brown@email.com',
      phone: '+1 (555) 345-6789',
      status: 'inactive',
      joinDate: '2023-08-22',
      totalOrders: 3,
      totalSpent: 156.75,
      lastOrder: '2024-01-10',
      location: 'Chicago, IL',
      tier: 'bronze',
      avatar: null
    },
    {
      id: 'CUST-004',
      name: 'Emily Davis',
      email: 'emily.davis@email.com',
      phone: '+1 (555) 456-7890',
      status: 'active',
      joinDate: '2024-02-03',
      totalOrders: 15,
      totalSpent: 2156.80,
      lastOrder: '2024-03-22',
      location: 'Miami, FL',
      tier: 'platinum',
      avatar: null
    },
    {
      id: 'CUST-005',
      name: 'David Wilson',
      email: 'david.wilson@email.com',
      phone: '+1 (555) 567-8901',
      status: 'suspended',
      joinDate: '2023-06-14',
      totalOrders: 6,
      totalSpent: 423.90,
      lastOrder: '2024-02-28',
      location: 'Seattle, WA',
      tier: 'bronze',
      avatar: null
    }
  ]

  const customers = mockCustomers

  const getStatusInfo = (status) => {
    switch (status) {
      case 'active':
        return { color: 'text-green-600 bg-green-100 dark:bg-green-900/30', icon: CheckCircle, text: 'Active' }
      case 'inactive':
        return { color: 'text-gray-600 bg-gray-100 dark:bg-gray-700/50', icon: Clock, text: 'Inactive' }
      case 'suspended':
        return { color: 'text-red-600 bg-red-100 dark:bg-red-900/30', icon: Ban, text: 'Suspended' }
      default:
        return { color: 'text-gray-600 bg-gray-100 dark:bg-gray-700/50', icon: Clock, text: 'Unknown' }
    }
  }

  const getTierInfo = (tier) => {
    switch (tier) {
      case 'platinum':
        return { color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30', icon: Crown, text: 'Platinum' }
      case 'gold':
        return { color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30', icon: Star, text: 'Gold' }
      case 'silver':
        return { color: 'text-gray-600 bg-gray-100 dark:bg-gray-700/50', icon: Shield, text: 'Silver' }
      case 'bronze':
        return { color: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30', icon: Shield, text: 'Bronze' }
      default:
        return { color: 'text-gray-600 bg-gray-100 dark:bg-gray-700/50', icon: Shield, text: 'Standard' }
    }
  }

  const stats = [
    {
      name: 'Total Customers',
      value: users,
      change: '+12%',
      changeType: 'positive',
      icon: Users
    },
    {
      name: 'Active Customers',
      value: users.filter(c => c.status === 'active').length,
      change: '+8%',
      changeType: 'positive',
      icon: CheckCircle
    },
    {
      name: 'Total Revenue',
      value: `$${users.reduce((sum, c) => sum + (c.totalSpent || 0), 0).toFixed(2)}`,
      change: '+15.3%',
      changeType: 'positive',
      icon: DollarSign
    },
    {
      name: 'Avg. Order Value',
      value: `$${(customers.reduce((sum, c) => sum + (c.totalSpent || 0), 0) / Math.max(customers.reduce((sum, c) => sum + (c.totalOrders || 0), 0), 1)).toFixed(2)}`,
      change: '+5.2%',
      changeType: 'positive',
      icon: ShoppingBag
    }
  ]

  const filteredCustomers = customers
    .filter(customer => {
      const matchesSearch = 
        customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.phone.includes(searchTerm)
      
      const matchesStatus = statusFilter === 'all' || customer.status === statusFilter
      
      return matchesSearch && matchesStatus
    })
    .sort((a, b) => {
      let aValue, bValue
      
      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase()
          bValue = b.name.toLowerCase()
          break
        case 'joinDate':
          aValue = new Date(a.joinDate)
          bValue = new Date(b.joinDate)
          break
        case 'totalOrders':
          aValue = a.totalOrders || 0
          bValue = b.totalOrders || 0
          break
        case 'totalSpent':
          aValue = a.totalSpent || 0
          bValue = b.totalSpent || 0
          break
        case 'lastOrder':
          aValue = new Date(a.lastOrder || '1970-01-01')
          bValue = new Date(b.lastOrder || '1970-01-01')
          break
        default:
          aValue = a.name.toLowerCase()
          bValue = b.name.toLowerCase()
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

  const exportCustomers = () => {
    const data = customers.map(customer => ({
      id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      status: customer.status,
      joinDate: customer.joinDate,
      totalOrders: customer.totalOrders,
      totalSpent: customer.totalSpent,
      lastOrder: customer.lastOrder,
      location: customer.location,
      tier: customer.tier
    }))

    const csv = [
      ['Customer ID', 'Name', 'Email', 'Phone', 'Status', 'Join Date', 'Total Orders', 'Total Spent', 'Last Order', 'Location', 'Tier'],
      ...data.map(item => [item.id, item.name, item.email, item.phone, item.status, item.joinDate, item.totalOrders, item.totalSpent, item.lastOrder, item.location, item.tier])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'customers-export.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Never'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-blue-600 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            Customer Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage customer accounts, view profiles, and track customer activity
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={exportCustomers}
            className="flex items-center gap-2 px-4 py-2 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-200"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
          <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-xl p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all duration-200 ${
                viewMode === 'grid' 
                  ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm' 
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <div className="w-4 h-4 grid grid-cols-2 gap-0.5">
                <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
                <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
                <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
                <div className="w-1.5 h-1.5 bg-current rounded-sm"></div>
              </div>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all duration-200 ${
                viewMode === 'list' 
                  ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm' 
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <div className="w-4 h-4 space-y-1">
                <div className="w-full h-0.5 bg-current rounded-sm"></div>
                <div className="w-full h-0.5 bg-current rounded-sm"></div>
                <div className="w-full h-0.5 bg-current rounded-sm"></div>
              </div>
            </button>
          </div>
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
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                <stat.icon className="w-6 h-6 text-green-600 dark:text-green-400" />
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
              placeholder="Search customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300 placeholder:text-gray-400 dark:placeholder:text-gray-500"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
          >
            <option value="name">Customer Name</option>
            <option value="joinDate">Join Date</option>
            <option value="totalOrders">Total Orders</option>
            <option value="totalSpent">Total Spent</option>
            <option value="lastOrder">Last Order</option>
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

      {/* Customers Display */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCustomers.map((customer, index) => {
            const statusInfo = getStatusInfo(customer.status)
            const tierInfo = getTierInfo(customer.tier)
            
            return (
              <div
                key={customer.id}
                className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-xl transition-all duration-300 animate-in slide-in-from-bottom-4 duration-500"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Customer Header */}
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
                          {customer.name}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {customer.id}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                        <statusInfo.icon className="w-3 h-3 inline mr-1" />
                        {statusInfo.text}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${tierInfo.color}`}>
                        <tierInfo.icon className="w-3 h-3 inline mr-1" />
                        {tierInfo.text}
                      </span>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Mail className="w-4 h-4" />
                      {customer.email}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Phone className="w-4 h-4" />
                      {customer.phone}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <MapPin className="w-4 h-4" />
                      {customer.location}
                    </div>
                  </div>
                </div>

                {/* Customer Stats */}
                <div className="p-6">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {customer.totalOrders}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Total Orders</p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        ${customer.totalSpent?.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Total Spent</p>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Member since:</span>
                      <span className="text-gray-900 dark:text-white font-medium">
                        {formatDate(customer.joinDate)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Last order:</span>
                      <span className="text-gray-900 dark:text-white font-medium">
                        {formatDate(customer.lastOrder)}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-6">
                    <button
                      onClick={() => setSelectedCustomer(customer)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                    >
                      <Eye className="w-4 h-4" />
                      View Details
                    </button>
                    <button className="p-2 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-200">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Tier
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Orders
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Total Spent
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Last Order
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredCustomers.map((customer, index) => {
                  const statusInfo = getStatusInfo(customer.status)
                  const tierInfo = getTierInfo(customer.tier)
                  
                  return (
                    <tr key={customer.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-3">
                            <User className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {customer.name}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {customer.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.color}`}>
                          <statusInfo.icon className="w-3 h-3 mr-1" />
                          {statusInfo.text}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${tierInfo.color}`}>
                          <tierInfo.icon className="w-3 h-3 mr-1" />
                          {tierInfo.text}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {customer.totalOrders}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        ${customer.totalSpent?.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {formatDate(customer.lastOrder)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setSelectedCustomer(customer)}
                            className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 transition-colors duration-200"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors duration-200">
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {/* {filteredCustomers.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No customers found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {searchTerm || statusFilter !== 'all'
              ? 'Try adjusting your search or filter criteria'
              : 'Customers will appear here once they register'
            }
          </p>
        </div>
      )} */}

      {/* Customer Detail Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Customer Details</h2>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
              >
                ×
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-100px)]">
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                      {selectedCustomer.name}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">{selectedCustomer.id}</p>
                  </div>
                </div>

                {/* Contact Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <h4 className="font-semibold text-gray-900 dark:text-white">Contact Information</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600 dark:text-gray-400">{selectedCustomer.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600 dark:text-gray-400">{selectedCustomer.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600 dark:text-gray-400">{selectedCustomer.location}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-semibold text-gray-900 dark:text-white">Account Details</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Member since:</span>
                        <span className="text-gray-900 dark:text-white font-medium">
                          {formatDate(selectedCustomer.joinDate)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Status:</span>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusInfo(selectedCustomer.status).color}`}>
                            {/* <getStatusInfo(selectedCustomer.status).icon className="w-3 h-3 mr-1" /> */}
                          {getStatusInfo(selectedCustomer.status).text}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Tier:</span>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getTierInfo(selectedCustomer.tier).color}`}>
                            {/* <getTierInfo(selectedCustomer.tier).icon className="w-3 h-3 mr-1" />   */}
                          {getTierInfo(selectedCustomer.tier).text}
                        </span>
                      </div>  
                    </div>
                  </div>
                </div>

                {/* Order Statistics */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {selectedCustomer.totalOrders}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Total Orders</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      ${selectedCustomer.totalSpent?.toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Total Spent</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      ${(selectedCustomer.totalSpent / Math.max(selectedCustomer.totalOrders, 1)).toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Avg. Order</p>
                  </div>
                </div>

                {/* Recent Activity */}
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Recent Activity</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <span className="text-gray-600 dark:text-gray-400">Last order placed</span>
                      <span className="text-gray-900 dark:text-white font-medium">
                        {formatDate(selectedCustomer.lastOrder)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
