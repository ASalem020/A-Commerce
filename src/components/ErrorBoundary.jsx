import React from 'react'
import api from '@/api/client'
import { AlertTriangle, RefreshCw, Home, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null,
      errorId: null 
    }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    // Generate unique error ID for tracking
    const errorId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    this.setState({
      error,
      errorInfo,
      errorId
    })

    // Log error to console for debugging
    console.error('Error Boundary caught an error:', error, errorInfo)
    
    // In production, send to error reporting service
    this.logErrorToService(error, errorInfo, errorId)
    
    // Log to audit system if available
    if (window.store?.auditLogger) {
      window.store.auditLogger.log('error_boundary', {
        errorId,
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        url: window.location.href,
        userAgent: navigator.userAgent
      }, window.store.user?.id, window.store.user?.role)
    }
  }

  logErrorToService(error, errorInfo, errorId) {
    // In production, implement error reporting service (e.g., Sentry, LogRocket)
    try {
      // Send to backend
      api.errorLog({
        errorId,
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        url: window.location.href,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
      }).catch(console.error)
    } catch (e) {
      console.error('Failed to log error to service:', e)
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null, errorId: null })
  }

  handleGoHome = () => {
    window.location.href = '/'
  }

  handleGoBack = () => {
    window.history.back()
  }

  render() {
    if (this.state.hasError) {
      const { error, errorInfo, errorId } = this.state
      
      return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl shadow-2xl border-red-200">
            <CardHeader className="text-center border-b border-red-200 bg-red-50">
              <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle className="h-8 w-8 text-red-600" />
              </div>
              <CardTitle className="text-2xl text-red-800">Something went wrong</CardTitle>
              <p className="text-red-600 mt-2">
                We've encountered an unexpected error. Our team has been notified.
              </p>
            </CardHeader>
            
            <CardContent className="p-6 space-y-6">
              {/* Error Details */}
              <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                <h3 className="font-semibold text-red-800 mb-2">Error Details</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium text-red-700">Error ID:</span>
                    <code className="ml-2 px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-mono">
                      {errorId}
                    </code>
                  </div>
                  <div>
                    <span className="font-medium text-red-700">Message:</span>
                    <p className="text-red-600 mt-1">{error?.message || 'Unknown error'}</p>
                  </div>
                  <div>
                    <span className="font-medium text-red-700">Location:</span>
                    <p className="text-red-600 mt-1">{window.location.href}</p>
                  </div>
                </div>
              </div>

              {/* User Actions */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button 
                  onClick={this.handleRetry}
                  variant="default"
                  className="flex items-center gap-2 bg-red-600 hover:bg-red-700"
                >
                  <RefreshCw className="h-4 w-4" />
                  Try Again
                </Button>
                
                <Button 
                  onClick={this.handleGoBack}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Go Back
                </Button>
                
                <Button 
                  onClick={this.handleGoHome}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <Home className="h-4 w-4" />
                  Go Home
                </Button>
              </div>

              {/* Help Section */}
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <h3 className="font-semibold text-blue-800 mb-2">Need Help?</h3>
                <p className="text-blue-700 text-sm mb-3">
                  If this error persists, please contact our support team with the Error ID above.
                </p>
                <div className="flex flex-col sm:flex-row gap-2 text-sm">
                  <a 
                    href="mailto:support@techshop.com" 
                    className="text-blue-600 hover:text-blue-800 underline"
                  >
                    support@techshop.com
                  </a>
                  <span className="text-blue-400">•</span>
                  <span className="text-blue-600">+1 (555) 123-4567</span>
                </div>
              </div>

              {/* Development Mode - Show Stack Trace */}
              {process.env.NODE_ENV === 'development' && (
                <details className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <summary className="font-semibold text-gray-800 cursor-pointer mb-2">
                    Stack Trace (Development Only)
                  </summary>
                  <pre className="text-xs text-gray-600 overflow-auto max-h-40 bg-gray-100 p-2 rounded">
                    {error?.stack}
                  </pre>
                  {errorInfo?.componentStack && (
                    <details className="mt-2">
                      <summary className="font-medium text-gray-700 cursor-pointer">
                        Component Stack
                      </summary>
                      <pre className="text-xs text-gray-600 overflow-auto max-h-40 bg-gray-100 p-2 rounded mt-1">
                        {errorInfo.componentStack}
                      </pre>
                    </details>
                  )}
                </details>
              )}
            </CardContent>
          </Card>
        </div>
      )
    }

    return this.props.children
  }
}

// Higher-order component for wrapping components with error boundary
export function withErrorBoundary(WrappedComponent, fallback = null) {
  return function WithErrorBoundary(props) {
    return (
      <ErrorBoundary fallback={fallback}>
        <WrappedComponent {...props} />
      </ErrorBoundary>
    )
  }
}

// Hook for manual error handling
export function useErrorHandler() {
  const [error, setError] = React.useState(null)
  
  const handleError = React.useCallback((error, context = 'unknown') => {
    console.error(`Error in ${context}:`, error)
    setError(error)
    
    // Log to audit system if available
    if (window.store?.auditLogger) {
      window.store.auditLogger.log('manual_error', {
        message: error.message,
        stack: error.stack,
        context,
        url: window.location.href
      }, window.store.user?.id, window.store.user?.role)
    }
  }, [])
  
  const clearError = React.useCallback(() => {
    setError(null)
  }, [])
  
  return { error, handleError, clearError }
}

export default ErrorBoundary
