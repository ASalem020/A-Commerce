import React, { useMemo, useState } from 'react'
import { useStore } from '@/store/store'
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingCart, 
  Users, 
  Package,
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  Download,
  Filter
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

// Simple chart components (in production, use libraries like Chart.js or Recharts)
const LineChart = ({ data, width = 300, height = 200, color = '#3b82f6' }) => {
  if (!data || data.length === 0) return null
  
  const maxValue = Math.max(...data.map(d => d.value))
  const minValue = Math.min(...data.map(d => d.value))
  const range = maxValue - minValue || 1
  
  const points = data.map((point, index) => {
    const x = (index / (data.length - 1)) * width
    const y = height - ((point.value - minValue) / range) * height
    return `${x},${y}`
  }).join(' ')
  
  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        points={points}
        className="animate-draw"
      />
      {data.map((point, index) => {
        const x = (index / (data.length - 1)) * width
        const y = height - ((point.value - minValue) / range) * height
        return (
          <circle
            key={index}
            cx={x}
            cy={y}
            r="4"
            fill={color}
            className="animate-pulse"
          />
        )
      })}
    </svg>
  )
}

const BarChart = ({ data, width = 300, height = 200, color = '#10b981' }) => {
  if (!data || data.length === 0) return null
  
  const maxValue = Math.max(...data.map(d => d.value))
  const barWidth = width / data.length
  const barSpacing = 4
  
  return (
    <svg width={width} height={height} className="overflow-visible">
      {data.map((bar, index) => {
        const barHeight = (bar.value / maxValue) * height
        const x = index * barWidth + barSpacing / 2
        const y = height - barHeight
        
        return (
          <rect
            key={index}
            x={x}
            y={y}
            width={barWidth - barSpacing}
            height={barHeight}
            fill={color}
            className="animate-fade-in-up"
            style={{ animationDelay: `${index * 100}ms` }}
          />
        )
      })}
    </svg>
  )
}

const PieChartComponent = ({ data, width = 200, height = 200 }) => {
  if (!data || data.length === 0) return null
  
  const total = data.reduce((sum, item) => sum + item.value, 0)
  let currentAngle = 0
  
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']
  
  return (
    <svg width={width} height={height} className="overflow-visible">
      {data.map((item, index) => {
        const sliceAngle = (item.value / total) * 2 * Math.PI
        const startAngle = currentAngle
        const endAngle = currentAngle + sliceAngle
        
        const x1 = width / 2 + Math.cos(startAngle) * (width / 2 - 20)
        const y1 = height / 2 + Math.sin(startAngle) * (height / 2 - 20)
        const x2 = width / 2 + Math.cos(endAngle) * (width / 2 - 20)
        const y2 = height / 2 + Math.sin(endAngle) * (height / 2 - 20)
        
        const largeArcFlag = sliceAngle > Math.PI ? 1 : 0
        
        const pathData = [
          `M ${width / 2} ${height / 2}`,
          `L ${x1} ${y1}`,
          `A ${width / 2 - 20} ${height / 2 - 20} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
          'Z'
        ].join(' ')
        
        currentAngle = endAngle
        
        return (
          <path
            key={index}
            d={pathData}
            fill={colors[index % colors.length]}
            className="animate-scale-in"
            style={{ animationDelay: `${index * 100}ms` }}
          />
        )
      })}
    </svg>
  )
}

export default function AnalyticsDashboard() {
  const { orders, products, reviews, inventory } = useStore()
  const [timeRange, setTimeRange] = useState('30d')
  const [viewMode, setViewMode] = useState('overview')

  // Enhanced analytics calculations
  const analytics = useMemo(() => {
    const now = new Date()
    const timeRanges = {
      '7d': 7,
      '30d': 30,
      '90d': 90,
      '1y': 365
    }
    
    const days = timeRanges[timeRange] || 30
    const startDate = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000))
    
    // Filter data by time range
    const recentOrders = orders.filter(order => 
      new Date(order.createdAt) >= startDate
    )
    
    // Revenue trends
    const dailyRevenue = {}
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate.getTime() + (i * 24 * 60 * 60 * 1000))
      const dateKey = date.toISOString().split('T')[0]
      dailyRevenue[dateKey] = 0
    }
    
    recentOrders.forEach(order => {
      const dateKey = new Date(order.createdAt).toISOString().split('T')[0]
      if (dailyRevenue[dateKey] !== undefined) {
        dailyRevenue[dateKey] += order.total || 0
      }
    })
    
    const revenueData = Object.entries(dailyRevenue).map(([date, value]) => ({
      date,
      value
    }))
    
    // Order trends
    const dailyOrders = {}
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate.getTime() + (i * 24 * 60 * 60 * 1000))
      const dateKey = date.toISOString().split('T')[0]
      dailyOrders[dateKey] = 0
    }
    
    recentOrders.forEach(order => {
      const dateKey = new Date(order.createdAt).toISOString().split('T')[0]
      if (dailyOrders[dateKey] !== undefined) {
        dailyOrders[dateKey] += 1
      }
    })
    
    const orderData = Object.entries(dailyOrders).map(([date, value]) => ({
      date,
      value
    }))
    
    // Category performance
    const categoryStats = {}
    products.forEach(product => {
      const category = product.category || 'Uncategorized'
      if (!categoryStats[category]) {
        categoryStats[category] = {
          count: 0,
          revenue: 0,
          stock: 0
        }
      }
      categoryStats[category].count++
      categoryStats[category].stock += inventory[product.id] || 0
    })
    
    // Calculate revenue per category from orders
    recentOrders.forEach(order => {
      if (order.items) {
        order.items.forEach(item => {
          const product = products.find(p => p.id === item.productId)
          if (product && categoryStats[product.category]) {
            categoryStats[product.category].revenue += (item.price || 0) * (item.quantity || 1)
          }
        })
      }
    })
    
    const categoryData = Object.entries(categoryStats).map(([name, stats]) => ({
      name,
      value: stats.revenue
    }))
    
    // Stock alerts
    const lowStockProducts = products.filter(p => {
      const stock = inventory[p.id] || 0
      return stock > 0 && stock <= 10
    })
    
    const outOfStockProducts = products.filter(p => {
      const stock = inventory[p.id] || 0
      return stock <= 0
    })
    
    // Customer metrics
    const uniqueCustomers = new Set(recentOrders.map(o => o.userId || o.email)).size
    const avgOrderValue = recentOrders.length > 0 
      ? recentOrders.reduce((sum, o) => sum + (o.total || 0), 0) / recentOrders.length 
      : 0
    
    // Rating trends
    const allReviews = Object.values(reviews).flat()
    const avgRating = allReviews.length > 0 
      ? allReviews.reduce((sum, r) => sum + (r.stars || 0), 0) / allReviews.length 
      : 0
    
    const ratingDistribution = [5, 4, 3, 2, 1].map(stars => ({
      stars,
      count: allReviews.filter(r => r.stars === stars).length
    }))
    
    return {
      revenueData,
      orderData,
      categoryData,
      lowStockProducts,
      outOfStockProducts,
      uniqueCustomers,
      avgOrderValue,
      avgRating,
      ratingDistribution,
      totalRevenue: recentOrders.reduce((sum, o) => sum + (o.total || 0), 0),
      totalOrders: recentOrders.length,
      totalProducts: products.length,
      totalInventory: Object.values(inventory).reduce((sum, stock) => sum + (stock || 0), 0)
    }
  }, [orders, products, reviews, inventory, timeRange])

  // Export functionality
  const exportAnalytics = (format = 'csv') => {
    const data = {
      timeRange,
      totalRevenue: analytics.totalRevenue,
      totalOrders: analytics.totalOrders,
      totalProducts: analytics.totalProducts,
      avgOrderValue: analytics.avgOrderValue,
      avgRating: analytics.avgRating
    }
    
    if (format === 'json') {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `analytics_${timeRange}_${new Date().toISOString().split('T')[0]}.json`
      a.click()
      URL.revokeObjectURL(url)
    } else {
      // CSV export
      const csv = [
        'Metric,Value',
        `Time Range,${timeRange}`,
        `Total Revenue,$${analytics.totalRevenue.toFixed(2)}`,
        `Total Orders,${analytics.totalOrders}`,
        `Total Products,${analytics.totalProducts}`,
        `Average Order Value,$${analytics.avgOrderValue.toFixed(2)}`,
        `Average Rating,${analytics.avgRating.toFixed(1)}`
      ].join('\n')
      
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `analytics_${timeRange}_${new Date().toISOString().split('T')[0]}.csv`
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <BarChart3 className="h-8 w-8 text-primary" />
          Analytics Dashboard
        </h1>
        <p className="text-muted-foreground">
          Comprehensive insights into your store's performance and trends.
        </p>
      </div>

      {/* Controls */}
      <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-primary" />
            Dashboard Controls
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Time Range:</span>
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="px-3 py-2 rounded-lg border border-border/50 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="1y">Last year</option>
              </select>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">View Mode:</span>
              <select
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
                className="px-3 py-2 rounded-lg border border-border/50 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
              >
                <option value="overview">Overview</option>
                <option value="revenue">Revenue</option>
                <option value="orders">Orders</option>
                <option value="inventory">Inventory</option>
              </select>
            </div>
            
            <div className="flex items-center gap-2 ml-auto">
              <Button
                onClick={() => exportAnalytics('csv')}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
              <Button
                onClick={() => exportAnalytics('json')}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Export JSON
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-primary group-hover:scale-110 transition-transform duration-200" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${analytics.totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-green-600 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                {timeRange} period
              </span>
            </p>
          </CardContent>
        </Card>

        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-primary group-hover:scale-110 transition-transform duration-200" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalOrders}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-blue-600 flex items-center gap-1">
                <Activity className="h-3 w-3" />
                {timeRange} period
              </span>
            </p>
          </CardContent>
        </Card>

        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Order Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary group-hover:scale-110 transition-transform duration-200" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${analytics.avgOrderValue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-green-600 flex items-center gap-1">
                <DollarSign className="h-3 w-3" />
                Per order
              </span>
            </p>
          </CardContent>
        </Card>

        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Unique Customers</CardTitle>
            <Users className="h-4 w-4 text-primary group-hover:scale-110 transition-transform duration-200" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.uniqueCustomers}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-blue-600 flex items-center gap-1">
                <Users className="h-3 w-3" />
                {timeRange} period
              </span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue Trend */}
        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Revenue Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center">
              <LineChart data={analytics.revenueData} color="#10b981" />
            </div>
            <div className="mt-4 text-center text-sm text-muted-foreground">
              Daily revenue over {timeRange}
            </div>
          </CardContent>
        </Card>

        {/* Order Trend */}
        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-primary" />
              Order Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center">
              <BarChart data={analytics.orderData} color="#3b82f6" />
            </div>
            <div className="mt-4 text-center text-sm text-muted-foreground">
              Daily orders over {timeRange}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Performance */}
      <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PieChart className="h-5 w-5 text-primary" />
            Category Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="flex items-center justify-center">
              <PieChartComponent data={analytics.categoryData} />
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold">Revenue by Category</h4>
              <div className="space-y-2">
                {analytics.categoryData
                  .sort((a, b) => b.value - a.value)
                  .slice(0, 5)
                  .map((category, index) => (
                    <div key={category.name} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{category.name}</span>
                      <span className="text-sm text-muted-foreground">
                        ${category.value.toFixed(2)}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Inventory Alerts */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-amber-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-700">
              <Package className="h-5 w-5" />
              Low Stock Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-600 mb-2">
              {analytics.lowStockProducts.length}
            </div>
            <p className="text-amber-600 mb-4">Products need restocking</p>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {analytics.lowStockProducts.slice(0, 5).map(product => (
                <div key={product.id} className="flex items-center justify-between text-sm">
                  <span className="truncate">{product.title}</span>
                  <span className="text-amber-600 font-medium">
                    {inventory[product.id] || 0} left
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-red-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <Package className="h-5 w-5" />
              Out of Stock
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600 mb-2">
              {analytics.outOfStockProducts.length}
            </div>
            <p className="text-red-600 mb-4">Products unavailable</p>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {analytics.outOfStockProducts.slice(0, 5).map(product => (
                <div key={product.id} className="flex items-center justify-between text-sm">
                  <span className="truncate">{product.title}</span>
                  <span className="text-red-600 font-medium">0 stock</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rating Analysis */}
      <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Customer Rating Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">
                {analytics.avgRating.toFixed(1)}
              </div>
              <div className="text-muted-foreground">Average Rating</div>
              <div className="flex items-center justify-center gap-1 mt-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <span
                    key={star}
                    className={`text-lg ${
                      star <= analytics.avgRating ? 'text-yellow-400' : 'text-gray-300'
                    }`}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold">Rating Distribution</h4>
              {analytics.ratingDistribution.map(({ stars, count }) => (
                <div key={stars} className="flex items-center gap-3">
                  <div className="flex items-center gap-1 w-16">
                    <span className="text-sm">{stars}</span>
                    <span className="text-yellow-400">★</span>
                  </div>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-yellow-400 h-2 rounded-full transition-all duration-500"
                      style={{
                        width: `${(count / Math.max(...analytics.ratingDistribution.map(r => r.count))) * 100}%`
                      }}
                    />
                  </div>
                  <span className="text-sm text-muted-foreground w-12 text-right">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
