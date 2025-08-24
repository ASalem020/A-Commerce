import React, { useMemo } from 'react'
import { useStore } from '@/store/store'
import { 
  Package, 
  ShoppingCart, 
  Users, 
  TrendingUp, 
  DollarSign, 
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function Admin() {
  const { orders, products, reviews, inventory, inventoryV } = useStore()

  // Enhanced metrics calculations
  const metrics = useMemo(() => {
    const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0)
    const totalOrders = orders.length
    const totalProducts = products.length
    const totalCustomers = new Set(orders.map(order => order.userId || order.email)).size
    
    // Calculate average order value
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0
    
    // Calculate inventory value
    const inventoryValue = products.reduce((sum, product) => {
      const stock = inventory[product.id] || 0
      return sum + (stock * (product.price || 0))
    }, 0)
    
    // Calculate low stock products
    const lowStockProducts = products.filter(product => {
      const stock = inventory[product.id] || 0
      return stock > 0 && stock <= 10
    }).length
    
    // Calculate out of stock products
    const outOfStockProducts = products.filter(product => {
      const stock = inventory[product.id] || 0
      return stock <= 0
    }).length
    
    // Calculate average rating
    const allReviews = Object.values(reviews).flat()
    const avgRating = allReviews.length > 0 
      ? allReviews.reduce((sum, review) => sum + (review.stars || 0), 0) / allReviews.length 
      : 0
    
    // Recent orders (last 7 days)
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    const recentOrders = orders.filter(order => new Date(order.createdAt) > sevenDaysAgo)
    const recentRevenue = recentOrders.reduce((sum, order) => sum + (order.total || 0), 0)
    
    // Order status breakdown
    const orderStatuses = orders.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1
      return acc
    }, {})
    
    return {
      totalRevenue,
      totalOrders,
      totalProducts,
      totalCustomers,
      avgOrderValue,
      inventoryValue,
      lowStockProducts,
      outOfStockProducts,
      avgRating,
      recentOrders: recentOrders.length,
      recentRevenue,
      orderStatuses
    }
  }, [orders, products, reviews, inventory])

  // Status badge component
  const StatusBadge = ({ status, count }) => {
    const statusConfig = {
      'shipping': { color: 'bg-blue-100 text-blue-800 border-blue-200', icon: Clock },
      'delivering': { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: TrendingUp },
      'delivered': { color: 'bg-green-100 text-green-800 border-green-200', icon: CheckCircle },
      'cancelled': { color: 'bg-red-100 text-red-800 border-red-200', icon: XCircle }
    }
    
    const config = statusConfig[status] || statusConfig['shipping']
    const Icon = config.icon
    
    return (
      <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium ${config.color}`}>
        <Icon className="h-4 w-4" />
        <span className="capitalize">{status}</span>
        <span className="font-bold">{count}</span>
      </div>
    )
  }

  return (
    <main className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
          Admin Dashboard
        </h1>
        <p className="text-muted-foreground">
          Welcome back! Here's what's happening with your store today.
        </p>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-primary group-hover:scale-110 transition-transform duration-200" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${Number(metrics.totalRevenue || 0).toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {metrics.recentOrders > 0 && (
                <span className="text-green-600 flex items-center gap-1">
                  <ArrowUpRight className="h-3 w-3" />
                  +${Number(metrics.recentRevenue || 0).toFixed(2)} this week
                </span>
              )}
            </p>
          </CardContent>
        </Card>

        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-primary group-hover:scale-110 transition-transform duration-200" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Number(metrics.totalOrders || 0)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {metrics.recentOrders > 0 && (
                <span className="text-green-600 flex items-center gap-1">
                  <ArrowUpRight className="h-3 w-3" />
                  +{metrics.recentOrders} this week
                </span>
              )}
            </p>
          </CardContent>
        </Card>

        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Products</CardTitle>
            <Package className="h-4 w-4 text-primary group-hover:scale-110 transition-transform duration-200" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Number(metrics.totalProducts || 0)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {metrics.lowStockProducts > 0 && (
                <span className="text-amber-600 flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  {metrics.lowStockProducts} low stock
                </span>
              )}
            </p>
          </CardContent>
        </Card>

        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Customers</CardTitle>
            <Users className="h-4 w-4 text-primary group-hover:scale-110 transition-transform duration-200" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Number(metrics.totalCustomers || 0)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-blue-600 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                {Number(metrics.avgOrderValue || 0).toFixed(2)} avg order
              </span>
            </p>
          </CardContent>
        </Card>
        </div>

      {/* Secondary Metrics */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Inventory Value</CardTitle>
            <Package className="h-4 w-4 text-primary group-hover:scale-110 transition-transform duration-200" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${Number(metrics.inventoryValue || 0).toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {metrics.outOfStockProducts > 0 && (
                <span className="text-red-600 flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  {metrics.outOfStockProducts} out of stock
                </span>
              )}
            </p>
          </CardContent>
        </Card>

        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Average Rating</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary group-hover:scale-110 transition-transform duration-200" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Number(metrics.avgRating || 0).toFixed(1)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-green-600 flex items-center gap-1">
                <CheckCircle className="h-3 w-3" />
                Customer satisfaction
              </span>
            </p>
          </CardContent>
        </Card>

        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Stock Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500 group-hover:scale-110 transition-transform duration-200" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{Number(metrics.lowStockProducts || 0)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-amber-600 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" />
                Products need restocking
              </span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Order Status Overview */}
      <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" />
            Order Status Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {Object.entries(metrics.orderStatuses).map(([status, count]) => (
              <StatusBadge key={status} status={status} count={count} />
            ))}
            {Object.keys(metrics.orderStatuses).length === 0 && (
              <p className="text-muted-foreground">No orders yet</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Orders */}
      <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            Recent Orders
          </CardTitle>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <div className="text-center py-8">
              <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No orders yet</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-80 overflow-auto">
              {orders.slice(0, 10).map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors duration-200">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-sm font-semibold text-primary">#{order.id}</span>
                    </div>
                    <div>
                      <p className="font-medium">Order #{order.id}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString()} • ${Number(order.total ?? 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                      order.status === 'delivering' ? 'bg-yellow-100 text-yellow-800' :
                      order.status === 'shipping' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {order.status}
                    </span>
                    <button className="p-2 rounded-lg hover:bg-muted transition-colors duration-200">
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <button className="flex items-center gap-3 p-4 rounded-lg border border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-all duration-200 group">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                <Package className="h-5 w-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="font-medium">Add Product</p>
                <p className="text-sm text-muted-foreground">Create new product listing</p>
              </div>
            </button>
            
            <button className="flex items-center gap-3 p-4 rounded-lg border border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-all duration-200 group">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="font-medium">View Analytics</p>
                <p className="text-sm text-muted-foreground">Check performance metrics</p>
              </div>
            </button>
            
            <button className="flex items-center gap-3 p-4 rounded-lg border border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-all duration-200 group">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="font-medium">Manage Users</p>
                <p className="text-sm text-muted-foreground">Customer and admin accounts</p>
              </div>
            </button>
        </div>
        </CardContent>
      </Card>
    </main>
  )
}
