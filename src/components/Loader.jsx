import React from 'react'

export default function Loader({ size = 'md', className = '' }) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16'
  }

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className="relative">
        {/* Main spinner */}
        <div className={`${sizeClasses[size]} animate-spin rounded-full border-4 border-muted border-t-primary`} />
        
        {/* Glow effect */}
        <div className={`absolute inset-0 ${sizeClasses[size]} rounded-full bg-primary/20 blur-sm animate-pulse`} />
        
        {/* Inner ring */}
        <div className={`absolute inset-1 ${sizeClasses[size === 'xl' ? 'lg' : size === 'lg' ? 'md' : 'sm']} rounded-full border-2 border-primary/30 animate-ping`} />
      </div>
    </div>
  )
}

// Full page loader
export function FullPageLoader() {
  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="text-center">
        <Loader size="xl" className="mb-4" />
        <p className="text-muted-foreground animate-pulse">Loading...</p>
      </div>
    </div>
  )
}

// Skeleton loader for content
export function Skeleton({ className = '', lines = 1 }) {
  return (
    <div className={`animate-pulse ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-4 bg-muted rounded mb-2 last:mb-0"
          style={{ 
            width: i === lines - 1 ? '75%' : '100%',
            animationDelay: `${i * 100}ms`
          }}
        />
      ))}
    </div>
  )
}

// Product card skeleton
export function ProductCardSkeleton() {
  return (
    <div className="h-full flex flex-col rounded-2xl border border-border/50 overflow-hidden bg-card animate-fade-in">
      {/* Image skeleton */}
      <div className="aspect-[4/3] bg-muted animate-pulse" />
      
      {/* Content skeleton */}
      <div className="p-5 space-y-3">
        <Skeleton lines={2} />
        <div className="flex gap-1">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-4 w-4 bg-muted rounded animate-pulse" />
          ))}
        </div>
        <Skeleton lines={1} className="w-1/3" />
        <div className="flex gap-2 pt-2">
          <Skeleton lines={1} className="w-20" />
          <Skeleton lines={1} className="w-16" />
        </div>
      </div>
    </div>
  )
}

// Grid skeleton for product lists
export function ProductGridSkeleton({ count = 8, columns = 4 }) {
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-${columns} gap-6`}>
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  )
}
