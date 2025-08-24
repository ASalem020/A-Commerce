import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { 
  ShoppingBag, 
  ArrowRight, 
  ChevronLeft, 
  ChevronRight,
  Truck,
  Shield,
  RefreshCw,
  CreditCard,
  Zap,
  TrendingUp,
  Sparkles
} from 'lucide-react'
import { useStore } from '@/store/store'
import HomeProductCard from '@/components/HomeProductCard'

export default function Home() {
  const { products, categories, homepage } = useStore()
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isVisible, setIsVisible] = useState(false)

  // Get featured products from store
  const featuredProducts = homepage?.featuredIds?.map(id => products.find(p => p.id === id)).filter(Boolean) || products.slice(0, 8)
  
  // Get trending products from store
  const trendingProducts = homepage?.trendingIds?.map(id => products.find(p => p.id === id)).filter(Boolean) || products.slice(0, 12)
  
  // Hero slides
  const heroSlides = [
    {
      title: "New Collection 2024",
      subtitle: "Discover the latest trends in fashion",
      description: "Shop our exclusive collection with up to 50% off",
      image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=600&fit=crop",
      cta: "Shop Now",
      color: "from-blue-600 to-purple-600"
    },
    {
      title: "Summer Essentials",
      subtitle: "Light & comfortable clothing",
      description: "Perfect for your summer adventures",
      image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&h=600&fit=crop",
      cta: "Explore",
      color: "from-orange-500 to-pink-500"
    },
    {
      title: "Premium Quality",
      subtitle: "Handcrafted with care",
      description: "Experience luxury in every detail",
      image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200&h=600&fit=crop",
      cta: "Learn More",
      color: "from-emerald-600 to-teal-600"
    }
  ]

  useEffect(() => {
    setIsVisible(true)
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
      {/* Hero Section */}
      <section className="relative h-[80vh] min-h-[600px] overflow-hidden">
        {/* Hero Slides */}
        <div className="relative h-full">
          {heroSlides.map((slide, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
                index === currentSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
              }`}
            >
              {/* Background Image */}
              <div className="absolute inset-0">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40" />
              </div>
              
              {/* Content */}
              <div className="relative h-full flex items-center">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="max-w-2xl animate-in slide-in-from-left-4 duration-1000">
                    <div className={`inline-block px-4 py-2 rounded-full bg-gradient-to-r ${slide.color} text-white text-sm font-medium mb-6 animate-in slide-in-from-top-4 duration-1000 delay-200`}>
                      <Sparkles className="inline w-4 h-4 mr-2" />
                      {slide.subtitle}
                    </div>
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                      {slide.title}
                    </h1>
                    <p className="text-lg sm:text-xl text-gray-200 mb-8 max-w-lg">
                      {slide.description}
                    </p>
                    <Link
                      to="/products"
                      className="inline-flex items-center px-8 py-4 bg-white text-gray-900 font-semibold rounded-full hover:bg-gray-100 transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl group"
                    >
                      {slide.cta}
                      <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all duration-300 hover:scale-110"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all duration-300 hover:scale-110"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Slide Indicators */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex space-x-3">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentSlide ? 'bg-white scale-125' : 'bg-white/50 hover:bg-white/75'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Truck, title: "Free Shipping", desc: "On orders over $50" },
              { icon: Shield, title: "Secure Payment", desc: "100% secure checkout" },
              { icon: RefreshCw, title: "Easy Returns", desc: "30 day return policy" },
              { icon: CreditCard, title: "Flexible Payment", desc: "Multiple payment options" }
            ].map((feature, index) => (
              <div
                key={index}
                className="text-center group animate-in slide-in-from-bottom-4 duration-500"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 animate-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Shop by Category
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Discover our curated collections designed to match your style and needs
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {categories.slice(0, 8).map((category, index) => {
              const section = homepage?.categorySections?.[category]
              const isEnabled = section?.enabled
              
              return (
                <Link
                  key={category}
                  to={`/category/${category}`}
                  className={`group animate-in slide-in-from-bottom-4 duration-500 hover:scale-105 transition-transform duration-300 ${
                    !isEnabled ? 'opacity-50' : ''
                  }`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-blue-200">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                      <ShoppingBag className="w-8 h-8 text-blue-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
                      {category}
                    </h3>
                    {!isEnabled && (
                      <p className="text-xs text-gray-400 mt-1">Section disabled</p>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div className="animate-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
                Featured Products
              </h2>
              <p className="text-lg text-gray-600">
                Handpicked items you'll love
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-full hover:from-blue-700 hover:to-purple-700 transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl animate-in slide-in-from-bottom-4 duration-500 delay-200"
            >
              View All
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featuredProducts.map((product, index) => (
              <HomeProductCard
                key={product.id}
                product={product}
                index={index}
                variant="default"
              />
            ))}
          </div>
        </div>
      </section>

      {/* Trending Products */}
      <section className="py-16 bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div className="animate-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
                Trending Now
              </h2>
              <p className="text-lg text-gray-600">
                Most popular products this week
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-full hover:from-orange-600 hover:to-red-600 transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl animate-in slide-in-from-bottom-4 duration-500 delay-200"
            >
              View All
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {trendingProducts.map((product, index) => (
              <HomeProductCard
                key={product.id}
                product={product}
                index={index}
                variant="trending"
              />
            ))}
          </div>
        </div>
      </section>

      {/* Category Sections */}
      {homepage?.categorySections && Object.entries(homepage.categorySections)
        .filter(([_, section]) => section.enabled)
        .map(([category, section], sectionIndex) => {
          const categoryProducts = section.productIds
            .map(id => products.find(p => p.id === id))
            .filter(Boolean)
            .slice(0, 8) // Show max 8 products per section
          
          if (categoryProducts.length === 0) return null
          
          return (
            <section key={category} className={`py-16 ${sectionIndex % 2 === 0 ? 'bg-white' : 'bg-gradient-to-br from-gray-50 to-white'}`}>
              <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-12">
                  <div className="animate-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
                      {section.title}
                    </h2>
                    <p className="text-lg text-gray-600">
                      {section.description}
                    </p>
                  </div>
                  <Link
                    to={`/category/${category}`}
                    className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-full hover:from-blue-700 hover:to-purple-700 transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl animate-in slide-in-from-bottom-4 duration-500 delay-200"
                  >
                    View All
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {categoryProducts.map((product, index) => (
                    <HomeProductCard
                      key={product.id}
                      product={product}
                      index={index}
                      variant="default"
                    />
                  ))}
                </div>
              </div>
            </section>
          )
        })}

      {/* Newsletter Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-2xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Stay Updated
            </h2>
            <p className="text-lg text-blue-100 mb-8">
              Get the latest updates on new products, exclusive offers, and fashion trends
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-6 py-3 rounded-full border-0 focus:ring-4 focus:ring-white/30 focus:outline-none text-gray-900 placeholder-gray-500"
              />
              <button className="px-8 py-3 bg-white text-blue-600 font-semibold rounded-full hover:bg-gray-100 transition-all duration-300 hover:scale-105 shadow-lg">
                Subscribe
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
