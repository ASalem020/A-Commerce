import React from 'react'
import { Navigate } from 'react-router-dom'
import { useStore } from '@/store/store'

export default function RequireRole({ role = 'admin', children }) {
  const { user } = useStore()
  if (!user || user.role !== role) {
    return <Navigate to="/" replace />
  }
  return children
}
