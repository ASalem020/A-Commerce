import React, { useState, useEffect } from 'react'
import { useStore } from '@/store/store'
import { 
  Search, 
  Filter, 
  MoreVertical, 
  Edit, 
  Plus, 
  Trash2,
  BarChart3,
  TrendingUp,
  TrendingDown,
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
  Ban,
  Users,
  Package,
  CreditCard,
  Eye,
  Heart,
  ShoppingCart,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Target,
  Zap
} from 'lucide-react'

export default function Analytics() {
  const { products, orders, users } = useStore()
  const [dateRange, setDateRange] = useState('30d')
  const [selectedMetric, setSelectedMetric] = useState('sales')
  const [viewMode, setViewMode] = useState('overview')

  // Mock analytics data for demonstration
  const mockAnalytics = {
    overview: {
      totalRevenue: 45678.90,
      totalOrders: 1234,
      totalCustomers: 567,
      totalProducts: 89,
      revenueChange: 12.5,
      ordersChange: 8.3,
      customersChange: 15.7,
      productsChange: 3.2
    },
    sales: {
      daily: [1200, 1350, 980, 1450, 1100, 1600, 1400, 1250, 1800, 1650, 1400, 1550, 1700, 1600, 1450, 1300, 1500, 1750, 1600, 1400, 1250, 1100, 1350, 1500, 1600, 1400, 1300, 1200, 1450, 1550],
      weekly: [8500, 9200, 7800, 10500, 9800, 11200, 9500],
      monthly: [45000, 52000, 48000, 55000, 51000, 58000, 54000, 60000, 56000, 62000, 58000, 64000]
    },
    topProducts: [
      { id: 1, name: 'Wireless Headphones', sales: 234, revenue: 11700, growth: 15.3 },
      { id: 2, name: 'Smart Watch', sales: 189, revenue: 9450, growth: 8.7 },
      { id: 3, name: 'Laptop Stand', sales: 156, revenue: 3120, growth: 22.1 },
      { id: 4, name: 'Phone Case', sales: 298, revenue: 1490, growth: 5.2 },
      { id: 5, name: 'USB Cable', sales: 445, revenue: 890, growth: 12.8 }
    ],
    topCategories: [
      { name: 'Electronics', sales: 1234, revenue: 45678, growth: 18.5 },
      { name: 'Clothing', sales: 987, revenue: 23456, growth: 12.3 },
      { name: 'Home & Garden', sales: 654, revenue: 18901, growth: 8.9 },
      { name: 'Sports', sales: 432, revenue: 12345, growth: 15.7 },
      { name: 'Books', sales: 321, revenue: 6789, growth: 6.4 }
    ],
    customerMetrics: {
      newCustomers: 89,
      returningCustomers: 478,
      customerRetention: 84.2,
      avgOrderValue: 37.02,
      customerLifetimeValue: 156.78
    },
    traffic: {
      pageViews: 45678,
      uniqueVisitors: 23456,
      bounceRate: 32.5,
      avgSessionDuration: 245,
      conversionRate: 3.8
    }
  }

  const analytics = mockAnalytics

  const getMetricIcon = (metric) => {
    switch (metric) {
      case 'sales':
        return ShoppingBag
      case 'revenue':
        return DollarSign
      case 'customers':
        return Users
      case 'products':
        return Package
      default:
        return BarChart3
    }
  }

  const getMetricColor = (metric) => {
    switch (metric) {
      case 'sales':
        return 'from-blue-600 to-cyan-600'
      case 'revenue':
        return 'from-green-600 to-emerald-600'
      case 'customers':
        return 'from-purple-600 to-pink-600'
      case 'products':
        return 'from-orange-600 to-red-600'
      default:
        return 'from-gray-600 to-slate-600'
    }
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M'
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K'
    }
    return num.toString()
  }

  const getChangeColor = (change) => {
    if (change > 0) return 'text-green-600 dark:text-green-400'
    if (change < 0) return 'text-red-600 dark:text-red-400'
    return 'text-gray-600 dark:text-gray-400'
  }

  const getChangeIcon = (change) => {
    if (change > 0) return ArrowUpRight
    if (change < 0) return ArrowDownRight
    return TrendingUp
  }

  const exportAnalytics = () => {
    const data = {
      overview: analytics.overview,
      topProducts: analytics.topProducts,
      topCategories: analytics.topCategories,
      customerMetrics: analytics.customerMetrics,
      traffic: analytics.traffic
    }

    const json = JSON.stringify(data, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'analytics-export.json'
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
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            Analytics Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Track your business performance and gain insights into customer behavior
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          <button
            onClick={exportAnalytics}
            className="flex items-center gap-2 px-4 py-2 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-200"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Object.entries({
          revenue: { label: 'Total Revenue', value: analytics.overview.totalRevenue, change: analytics.overview.revenueChange, icon: DollarSign, color: 'from-green-600 to-emerald-600' },
          orders: { label: 'Total Orders', value: analytics.overview.totalOrders, change: analytics.overview.ordersChange, icon: ShoppingBag, color: 'from-blue-600 to-cyan-600' },
          customers: { label: 'Total Customers', value: analytics.overview.totalCustomers, change: analytics.overview.customersChange, icon: Users, color: 'from-purple-600 to-pink-600' },
          products: { label: 'Total Products', value: analytics.overview.totalProducts, change: analytics.overview.productsChange, icon: Package, color: 'from-orange-600 to-red-600' }
        }).map(([key, stat], index) => (
          <div
            key={key}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-300 animate-in slide-in-from-bottom-4 duration-500"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-xl flex items-center justify-center">
                <stat.icon className="w-6 h-6 text-gray-600 dark:text-gray-400" />
              </div>
              <div className={`w-8 h-8 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center`}>
                {stat.change > 0 ? (
                  <ArrowUpRight className="w-4 h-4 text-white" />
                ) : (
                  <ArrowDownRight className="w-4 h-4 text-white" />
                )}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                {stat.label}
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {key === 'revenue' ? formatCurrency(stat.value) : formatNumber(stat.value)}
              </p>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <span className={`text-sm font-medium ${getChangeColor(stat.change)}`}>
                {stat.change > 0 ? '+' : ''}{stat.change}%
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                from last period
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Sales Performance</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedMetric('sales')}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-all duration-200 ${
                  selectedMetric === 'sales'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Sales
              </button>
              <button
                onClick={() => setSelectedMetric('revenue')}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-all duration-200 ${
                  selectedMetric === 'revenue'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Revenue
              </button>
            </div>
          </div>
          
          {/* Chart Placeholder */}
          <div className="h-64 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl flex items-center justify-center">
            <div className="text-center">
              <BarChart3 className="w-16 h-16 text-blue-400 dark:text-blue-500 mx-auto mb-4" />
              <p className="text-blue-600 dark:text-blue-400 font-medium">Sales Chart</p>
              <p className="text-blue-500 dark:text-blue-400 text-sm">Interactive chart would be displayed here</p>
            </div>
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Top Products</h3>
          <div className="space-y-4">
            {analytics.topProducts.map((product, index) => (
              <div key={product.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">
                      {product.name}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {product.sales} sales
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {formatCurrency(product.revenue)}
                  </p>
                  <p className={`text-xs ${getChangeColor(product.growth)}`}>
                    +{product.growth}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Secondary Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Categories */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Top Categories</h3>
          <div className="space-y-4">
            {analytics.topCategories.map((category, index) => (
              <div key={category.name} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {category.name}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {formatNumber(category.sales)} sales
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {formatCurrency(category.revenue)}
                  </p>
                  <p className={`text-xs ${getChangeColor(category.growth)}`}>
                    +{category.growth}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Customer Metrics */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Customer Insights</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {analytics.customerMetrics.newCustomers}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">New Customers</p>
            </div>
            <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {analytics.customerMetrics.returningCustomers}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Returning</p>
            </div>
            <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {analytics.customerMetrics.customerRetention}%
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Retention Rate</p>
            </div>
            <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(analytics.customerMetrics.avgOrderValue)}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Avg. Order</p>
            </div>
          </div>
        </div>
      </div>

      {/* Traffic & Conversion */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Traffic Metrics */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Traffic Overview</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <div className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-blue-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Page Views</span>
              </div>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">
                {formatNumber(analytics.traffic.pageViews)}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-green-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Unique Visitors</span>
              </div>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">
                {formatNumber(analytics.traffic.uniqueVisitors)}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <div className="flex items-center gap-3">
                <Target className="w-5 h-5 text-purple-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">Conversion Rate</span>
              </div>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">
                {analytics.traffic.conversionRate}%
              </span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors duration-200">
              <Activity className="w-5 h-5" />
              <span className="text-sm font-medium">Generate Report</span>
            </button>
            <button className="w-full flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors duration-200">
              <TrendingUp className="w-5 h-5" />
              <span className="text-sm font-medium">View Trends</span>
            </button>
            <button className="w-full flex items-center gap-3 p-3 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors duration-200">
              <Zap className="w-5 h-5" />
              <span className="text-sm font-medium">Export Data</span>
            </button>
          </div>
        </div>
      </div>

      {/* Performance Indicators */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Performance Indicators</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {analytics.overview.revenueChange}%
            </p>
            <p className="text-sm text-green-700 dark:text-green-300">Revenue Growth</p>
          </div>
          
          <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <ShoppingBag className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {analytics.overview.ordersChange}%
            </p>
            <p className="text-sm text-blue-700 dark:text-blue-300">Order Growth</p>
          </div>
          
          <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <Users className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {analytics.overview.customersChange}%
            </p>
            <p className="text-sm text-purple-700 dark:text-purple-300">Customer Growth</p>
          </div>
          
          <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl">
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
              <Package className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {analytics.overview.productsChange}%
            </p>
            <p className="text-sm text-orange-700 dark:text-orange-300">Product Growth</p>
          </div>
        </div>
      </div>
    </div>
  )
}

