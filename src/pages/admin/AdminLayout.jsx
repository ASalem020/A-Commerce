import React, { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Package, 
  FolderOpen, 
  BarChart3, 
  ShoppingCart, 
  Users, 
  Megaphone, 
  FileText,
  ChevronRight,
  Settings,
  LogOut,
  Shield,
  Database,
  Activity
} from 'lucide-react'

export default function AdminLayout() {
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navigationItems = [
    {
      title: 'Main',
      items: [
        { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }
      ]
    },
    {
      title: 'Management',
      items: [
        { to: '/admin/products', label: 'Products', icon: Package },
        { to: '/admin/categories', label: 'Categories', icon: FolderOpen },
        { to: '/admin/inventory', label: 'Inventory', icon: BarChart3 }
      ]
    },
    {
      title: 'Operations',
      items: [
        { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
        { to: '/admin/customers', label: 'Customers', icon: Users }
      ]
    },
    {
      title: 'Analytics',
      items: [
        { to: '/admin/analytics', label: 'Analytics', icon: Activity },
        { to: '/admin/bulk-operations', label: 'Bulk Operations', icon: Database }
      ]
    },
    {
      title: 'Administration',
      items: [
        { to: '/admin/roles', label: 'Access Control', icon: Shield },
        { to: '/admin/promotions', label: 'Promotions', icon: Megaphone },
        { to: '/admin/content', label: 'Content', icon: FileText }
      ]
    }
  ]

  const NavItem = ({ to, label, icon: Icon, end = false }) => {
    const isActive = end ? location.pathname === to : location.pathname.startsWith(to)
    
    return (
      <NavLink
        to={to}
        end={end}
        onClick={() => setSidebarOpen(false)}
        className={({ isActive: active }) => `
          group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 relative
          focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.98]
          ${active 
            ? 'bg-primary/10 text-primary border border-primary/20 shadow-sm' 
            : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
          }
        `}
      >
        {({ isActive: active }) => (
          <>
            <Icon className={`h-5 w-5 transition-all duration-200 ${
              active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
            }`} />
            <span className="flex-1">{label}</span>
            {active && (
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-l-full" />
            )}
            <ChevronRight className={`h-4 w-4 transition-all duration-200 ${
              active ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
            } ${active ? 'rotate-90' : ''}`} />
          </>
        )}
      </NavLink>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-muted/20 via-background to-muted/10">
      <div className="flex">
        {/* Sidebar */}
        <aside className={`
          fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border/50 shadow-xl transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          md:relative md:translate-x-0
        `}>
          {/* Sidebar Header */}
          <div className="flex items-center justify-between p-6 border-b border-border/50">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
                <span className="text-white font-bold text-sm">A</span>
              </div>
              <span className="text-lg font-bold">Admin Panel</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-2 rounded-lg hover:bg-muted/50 transition-colors duration-200"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation - Make it flex-1 to take available space */}
          <div className="flex flex-col h-full">
            <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
              {navigationItems.map((section) => (
                <div key={section.title} className="space-y-2">
                  <h3 className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {section.title}
                  </h3>
                  <div className="space-y-1">
                    {section.items.map((item) => (
                      <NavItem key={item.to} {...item} />
                    ))}
                  </div>
                </div>
              ))}
            </nav>

            {/* Sidebar Footer - Fixed at bottom */}
            <div className="p-4 border-t border-border/50 bg-card">
              <div className="space-y-2">
                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200">
                  <Settings className="h-5 w-5" />
                  <span>Settings</span>
                </button>
                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 transition-all duration-200">
                  <LogOut className="h-5 w-5" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Mobile header */}
          <div className="md:hidden flex items-center justify-between p-4 border-b border-border/50 bg-card">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-lg hover:bg-muted/50 transition-colors duration-200"
            >
              <ChevronRight className="h-5 w-5 rotate-180" />
            </button>
            <span className="font-semibold">Admin Panel</span>
            <div className="w-10" />
          </div>

          {/* Page content */}
          <PageTransition key={location.pathname}>
            <main className="p-6">
              <Outlet />
            </main>
          </PageTransition>
        </div>
      </div>
    </div>
  )
}

// Lightweight page transition wrapper applied to all admin pages
function PageTransition({ children }) {
  const [cls, setCls] = useState('opacity-0 translate-y-2')
  useEffect(() => {
    const id = requestAnimationFrame(() => setCls('opacity-100 translate-y-0'))
    return () => cancelAnimationFrame(id)
  }, [])
  return (
    <div className={`transition-all duration-300 ease-out ${cls}`}>
      {children}
    </div>
  )
}
