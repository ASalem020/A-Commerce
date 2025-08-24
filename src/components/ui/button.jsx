import React from 'react'
import { cn } from '@/lib/utils'

const buttonVariants = {
  default: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105",
  destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105",
  outline: "border border-border bg-background hover:bg-accent hover:text-accent-foreground transition-all duration-200 hover:scale-105",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105",
  ghost: "hover:bg-accent hover:text-accent-foreground transition-all duration-200 hover:scale-105",
  link: "text-primary underline-offset-4 hover:underline transition-all duration-200",
  gradient: "bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 hover:from-primary/90 hover:to-primary/70",
  glass: "backdrop-blur-md bg-background/80 border border-border/50 text-foreground hover:bg-background hover:border-primary/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105",
  glow: "bg-primary text-primary-foreground shadow-glow hover:shadow-glow-lg transition-all duration-300 hover:scale-105",
}

const buttonSizes = {
  default: "h-10 px-4 py-2",
  sm: "h-9 rounded-md px-3",
  lg: "h-11 rounded-md px-8",
  xl: "h-12 rounded-lg px-10 text-lg",
  icon: "h-10 w-10",
}

const Button = React.forwardRef(({ 
  className, 
  variant = "default", 
  size = "default", 
  loading = false,
  disabled = false,
  children, 
  ...props 
}, ref) => {
  const isDisabled = disabled || loading
  
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        buttonVariants[variant],
        buttonSizes[size],
        className
      )}
      ref={ref}
      disabled={isDisabled}
      {...props}
    >
      {loading && (
        <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  )
})

Button.displayName = "Button"

export { Button, buttonVariants, buttonSizes }
