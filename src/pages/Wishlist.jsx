import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { 
  Heart, 
  ShoppingBag, 
  Trash2, 
  ArrowRight,
  Star,
  Share2,
  Eye,
  Plus,
  Minus
} from 'lucide-react'

export default function Wishlist() {
  const [wishlistItems, setWishlistItems] = useState([
    {
      id: 1,
      title: "Premium Wireless Headphones",
      price: 199.99,
      comparePrice: 249.99,
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop",
      category: "Electronics",
      inStock: true,
      rating: 4.8,
      reviews: 124
    },
    {
      id: 2,
      title: "Designer T-Shirt Collection",
      price: 49.99,
      comparePrice: 79.99,
      image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=300&fit=crop",
      category: "Clothing",
      inStock: true,
      rating: 4.6,
      reviews: 89
    },
    {
      id: 3,
      title: "Smart Watch Series 5",
      price: 299.99,
      comparePrice: 399.99,
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop",
      category: "Electronics",
      inStock: false,
      rating: 4.9,
      reviews: 256
    },
    {
      id: 4,
      title: "Leather Backpack",
      price: 89.99,
      comparePrice: 129.99,
      image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300&h=300&fit=crop",
      category: "Accessories",
      inStock: true,
      rating: 4.7,
      reviews: 67
    },
    {
      id: 5,
      title: "Wireless Charging Pad",
      price: 39.99,
      comparePrice: 59.99,
      image: "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=300&h=300&fit=crop",
      category: "Electronics",
      inStock: true,
      rating: 4.5,
      reviews: 43
    },
    {
      id: 6,
      title: "Organic Cotton Sheets",
      price: 79.99,
      comparePrice: 119.99,
      image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=300&h=300&fit=crop",
      category: "Home",
      inStock: true,
      rating: 4.8,
      reviews: 156
    }
  ])

  const [selectedItems, setSelectedItems] = useState(new Set())
  const [sortBy, setSortBy] = useState('added')

  const removeFromWishlist = (itemId) => {
    setWishlistItems(prev => prev.filter(item => item.id !== itemId))
    setSelectedItems(prev => {
      const newSelected = new Set(prev)
      newSelected.delete(itemId)
      return newSelected
    })
  }

  const toggleSelection = (itemId) => {
    setSelectedItems(prev => {
      const newSelected = new Set(prev)
      if (newSelected.has(itemId)) {
        newSelected.delete(itemId)
      } else {
        newSelected.add(itemId)
      }
      return newSelected
    })
  }

  const selectAll = () => {
    if (selectedItems.size === wishlistItems.length) {
      setSelectedItems(new Set())
    } else {
      setSelectedItems(new Set(wishlistItems.map(item => item.id)))
    }
  }

  const removeSelected = () => {
    setWishlistItems(prev => prev.filter(item => !selectedItems.has(item.id)))
    setSelectedItems(new Set())
  }

  const addToCart = (item) => {
    // Add to cart logic here
    console.log('Added to cart:', item.title)
  }

  const shareWishlist = () => {
    // Share logic here
    console.log('Sharing wishlist')
  }

  const sortedItems = [...wishlistItems].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return a.price - b.price
      case 'price-high':
        return b.price - a.price
      case 'name':
        return a.title.localeCompare(b.title)
      case 'rating':
        return b.rating - a.rating
      default:
        return 0
    }
  })

  if (wishlistItems.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center">
        <div className="text-center animate-in slide-in-from-bottom-4 duration-500">
          <div className="w-32 h-32 bg-gradient-to-br from-pink-100 to-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Heart className="w-16 h-16 text-pink-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Your wishlist is empty</h2>
          <p className="text-lg text-gray-600 mb-8 max-w-md">
            Start adding items you love to your wishlist. They'll be saved here for later!
          </p>
          <Link
            to="/products"
            className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-pink-600 to-red-600 text-white font-semibold rounded-full hover:from-pink-700 hover:to-red-700 transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl"
          >
            Start Shopping
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-red-600 rounded-xl flex items-center justify-center">
                <Heart className="w-6 h-6 text-white fill-current" />
              </div>
        <div>
                <h1 className="text-3xl font-bold text-gray-900">My Wishlist</h1>
                <p className="text-gray-600 mt-1">
                  {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved
                </p>
              </div>
            </div>
            
            {/* Actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={shareWishlist}
                className="inline-flex items-center gap-2 px-4 py-2 border-2 border-gray-200 text-gray-700 font-medium rounded-xl hover:border-gray-300 hover:bg-gray-50 transition-all duration-300"
              >
                <Share2 className="w-4 h-4" />
                Share
              </button>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 hover:scale-105 shadow-lg"
              >
                Continue Shopping
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Toolbar */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedItems.size === wishlistItems.length}
                  onChange={selectAll}
                  className="w-4 h-4 text-pink-600 border-gray-300 rounded focus:ring-pink-500 focus:ring-2"
                />
                <span className="text-sm font-medium text-gray-700">
                  Select All ({selectedItems.size}/{wishlistItems.length})
                </span>
              </label>
              
              {selectedItems.size > 0 && (
                <button
                  onClick={removeSelected}
                  className="inline-flex items-center gap-2 px-3 py-1 text-red-600 hover:text-red-700 text-sm font-medium hover:bg-red-50 rounded-lg transition-all duration-200"
                >
                  <Trash2 className="w-4 h-4" />
                  Remove Selected
                </button>
              )}
            </div>
            
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border-2 border-gray-200 rounded-lg bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 text-sm"
              >
                <option value="added">Recently Added</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Wishlist Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sortedItems.map((item, index) => (
            <div
              key={item.id}
              className="group bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden animate-in slide-in-from-bottom-4 duration-500 hover:shadow-xl transition-all duration-300"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Product Image */}
              <div className="relative aspect-square overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300" />
                
                {/* Quick Actions */}
                <div className="absolute top-4 right-4 flex flex-col space-y-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <button
                    onClick={() => toggleSelection(item.id)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 ${
                      selectedItems.has(item.id)
                        ? 'bg-pink-500 text-white'
                        : 'bg-white/90 backdrop-blur-sm text-gray-700 hover:bg-white'
                    } hover:scale-110`}
                  >
                    <Heart className={`w-5 h-5 ${selectedItems.has(item.id) ? 'fill-current' : ''}`} />
                  </button>
                  <Link
                    to={`/product/${item.id}`}
                    className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-700 hover:bg-white hover:scale-110 transition-all duration-200"
                    title="View details"
                  >
                    <Eye className="w-5 h-5" />
                  </Link>
                </div>

                {/* Stock Status */}
                {!item.inStock && (
                  <div className="absolute top-4 left-4">
                    <span className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                      Out of Stock
                    </span>
                  </div>
                )}

                {/* Category Badge */}
                <div className="absolute bottom-4 left-4">
                  <span className="bg-white/90 backdrop-blur-sm text-gray-700 px-3 py-1 rounded-full text-xs font-medium">
                    {item.category}
                  </span>
                </div>
              </div>
              
              {/* Product Info */}
              <div className="p-6">
                {/* Rating */}
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.floor(item.rating)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-600">
                    {item.rating} ({item.reviews})
                  </span>
                </div>
                
                <h3 className="font-semibold text-gray-900 mb-3 line-clamp-2 group-hover:text-pink-600 transition-colors duration-300">
                  {item.title}
                </h3>
                
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-xl font-bold text-gray-900">
                    ${item.price.toFixed(2)}
                  </span>
                  {item.comparePrice && (
                    <span className="text-lg text-gray-500 line-through">
                      ${item.comparePrice.toFixed(2)}
                    </span>
                  )}
                  {item.comparePrice && (
                    <span className="text-sm text-green-600 bg-green-50 px-2 py-1 rounded-full font-medium">
                      Save ${(item.comparePrice - item.price).toFixed(2)}
                    </span>
                  )}
                </div>
                
                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => addToCart(item)}
                    disabled={!item.inStock}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:scale-105 shadow-lg"
                  >
                    <ShoppingBag className="w-4 h-4 mr-2" />
                    Add to Cart
                  </button>
                  <button
                    onClick={() => removeFromWishlist(item.id)}
                    className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-gray-600 hover:bg-red-100 hover:text-red-600 transition-all duration-300 hover:scale-105"
                    title="Remove from wishlist"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State for No Results */}
        {sortedItems.length === 0 && (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No items found</h3>
            <p className="text-gray-600 mb-6">Try adjusting your filters or search criteria</p>
        </div>
      )}
      </div>
    </div>
  )
}
