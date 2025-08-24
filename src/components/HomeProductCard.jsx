import React from 'react'
import { Heart, ShoppingBag, Star } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function HomeProductCard({ 
  product, 
  index = 0, 
  variant = 'default', // 'default', 'trending'
  showQuickActions = true 
}) {
  if (!product) return null

  const isTrending = variant === 'trending'
  const accentColor = isTrending ? 'from-orange-500 to-red-500' : 'from-blue-500 to-purple-600'
  const hoverBorderColor = isTrending ? 'hover:border-orange-200' : 'hover:border-blue-200'
  const hoverTextColor = isTrending ? 'group-hover:text-orange-600' : 'group-hover:text-blue-600'

  return (
    <div
      className="group animate-in slide-in-from-bottom-4 duration-500 hover:scale-105 transition-transform duration-300"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className={`bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 ${hoverBorderColor} overflow-hidden`}>
        {/* Product Image */}
        <div className="relative aspect-square overflow-hidden">
          <img
            src={product.images?.[0] || product.image || 'https://via.placeholder.com/300x300'}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300" />
          
          {/* Trending Badge */}
          {isTrending && (
            <div className="absolute top-4 left-4">
              <div className={`bg-gradient-to-r ${accentColor} text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1`}>
                <span className="w-3 h-3">🔥</span>
                Trending
              </div>
            </div>
          )}
          
          {/* Quick Actions */}
          {showQuickActions && (
            <div className="absolute top-4 right-4 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
              <button className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-700 hover:bg-white hover:scale-110 transition-all duration-200">
                <Heart className="w-5 h-5" />
              </button>
              <button className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-700 hover:bg-white hover:scale-110 transition-all duration-200">
                <ShoppingBag className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
        
        {/* Product Info */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500 uppercase tracking-wide">
              {product.category}
            </span>
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-yellow-400 fill-current" />
              <span className="text-sm text-gray-600">4.8</span>
            </div>
          </div>
          
          <h3 className={`font-semibold text-gray-900 mb-2 line-clamp-2 transition-colors duration-300 ${hoverTextColor}`}>
            {product.title}
          </h3>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold text-gray-900">
                ${product.price?.toFixed(2)}
              </span>
              {product.comparePrice && (
                <span className="text-sm text-gray-500 line-through">
                  ${product.comparePrice.toFixed(2)}
                </span>
              )}
            </div>
            
            <button className={`w-8 h-8 bg-gradient-to-r ${accentColor} rounded-full flex items-center justify-center text-white hover:scale-110 transition-transform duration-200`}>
              <ShoppingBag className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
