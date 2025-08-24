import { useState } from 'react'
import { useForm, FormProvider } from 'react-hook-form'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Home from './pages/Home'
import Register from './pages/Register'
import ProductDetails from './pages/ProductDetails'
import Checkout from './pages/Checkout'
import ThankYou from './pages/ThankYou'
import ProductList from './pages/ProductList'
import Category from './pages/Category'
import Search from './pages/Search'
import Profile from './pages/Profile'
import Orders from './pages/Orders'
import Cart from './pages/Cart'
import Login from './pages/Login'
import About from './pages/About'
import Contact from './pages/Contact'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import { StoreProvider } from './store/store.jsx'
import Pagination from './components/ui/Pagination'
import ScrollToTop from './components/ScrollToTop'
import Wishlist from './pages/Wishlist'
import Admin from './pages/admin/Admin'
import AdminLayout from './pages/admin/AdminLayout'
import AdminProducts from './pages/admin/Products'
import AdminInventory from './pages/admin/Inventory'
import AdminOrders from './pages/admin/Orders'
import AdminOrderDetails from './pages/admin/OrderDetails'
import AdminCustomers from './pages/admin/Customers'
import AdminPromotions from './pages/admin/Promotions'
import AdminContent from './pages/admin/Content'
import AdminCategories from './pages/admin/Categories'
import RequireRole from './components/RequireRole'
import { initTelemetry, trackPage } from './utils/telemetry'
import { Toaster } from 'react-hot-toast'
import PageFade from './components/PageFade'
import ErrorBoundary from './components/ErrorBoundary'

// Import new admin components
import AnalyticsDashboard from './components/admin/AnalyticsDashboard'
import BulkOperations from './components/admin/BulkOperations'
import RoleBasedAccess from './components/admin/RoleBasedAccess'

function AppInner() {
  const location = useLocation()
  const methods = useForm()
  const [submitted, setSubmitted] = useState(null)
  const onSubmit = (data) => setSubmitted(data)

  // Track pageviews on route change
  useEffect(() => {
    trackPage(location.pathname)
  }, [location.pathname])

  return (
    <>
      <Navbar />
      <FormProvider {...methods}>
        <PageFade k={location.pathname}>
        <ScrollToTop />
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<ProductList />} />
            <Route path="/c/:slug" element={<Category />} />
            <Route path="/search" element={<Search />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/thank-you/:id" element={<ThankYou />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/admin" element={<RequireRole role="admin"><AdminLayout /></RequireRole>}>
              <Route index element={<Admin />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="inventory" element={<AdminInventory />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="orders/:id" element={<AdminOrderDetails />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="customers" element={<AdminCustomers />} />
              <Route path="promotions" element={<AdminPromotions />} />
              <Route path="content" element={<AdminContent />} />
              {/* New enhanced admin routes with error boundaries */}
              <Route path="analytics" element={
                <ErrorBoundary>
                  <AnalyticsDashboard />
                </ErrorBoundary>
              } />
              <Route path="bulk-operations" element={
                <ErrorBoundary>
                  <BulkOperations />
                </ErrorBoundary>
              } />
              <Route path="roles" element={
                <ErrorBoundary>
                  <RoleBasedAccess />
                </ErrorBoundary>
              } />
            </Route>
            <Route path="/profile" element={<Profile />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register onSubmit={onSubmit} submitted={submitted} />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </PageFade>
      </FormProvider>
      <Footer />
    </>
  )
}

function App() {
  useEffect(() => {
    initTelemetry()
  }, [])

  const location = typeof window !== 'undefined' ? window.location : null
  useEffect(() => {
    // track on initial load and subsequent route changes (AppInner also re-renders with location)
    trackPage(location?.pathname || '/')
  }, [])

  return (
    <BrowserRouter>
      <StoreProvider>
        <ErrorBoundary>
          <AppInner />
        </ErrorBoundary>
        <Toaster />
      </StoreProvider>
    </BrowserRouter>
  )
}

export default App
