import React, { useState, useMemo } from 'react'
import { useStore } from '@/store/store'
import { 
  Shield, 
  Users, 
  UserCheck, 
  UserX, 
  Lock, 
  Unlock, 
  Eye, 
  EyeOff,
  Edit3,
  Save,
  X,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toast } from '@/utils/toast'

// Permission definitions
const PERMISSIONS = {
  // Product management
  'products.view': { label: 'View Products', description: 'Can view product listings and details' },
  'products.create': { label: 'Create Products', description: 'Can create new products' },
  'products.edit': { label: 'Edit Products', description: 'Can modify existing products' },
  'products.delete': { label: 'Delete Products', description: 'Can remove products from the system' },
  
  // Inventory management
  'inventory.view': { label: 'View Inventory', description: 'Can view stock levels and inventory data' },
  'inventory.edit': { label: 'Edit Inventory', description: 'Can adjust stock levels and inventory' },
  'inventory.bulk': { label: 'Bulk Operations', description: 'Can perform bulk inventory operations' },
  
  // Order management
  'orders.view': { label: 'View Orders', description: 'Can view order listings and details' },
  'orders.edit': { label: 'Edit Orders', description: 'Can modify order status and details' },
  'orders.cancel': { label: 'Cancel Orders', description: 'Can cancel customer orders' },
  'orders.refund': { label: 'Process Refunds', description: 'Can process order refunds' },
  
  // Customer management
  'customers.view': { label: 'View Customers', description: 'Can view customer information' },
  'customers.edit': { label: 'Edit Customers', description: 'Can modify customer details' },
  'customers.delete': { label: 'Delete Customers', description: 'Can remove customer accounts' },
  
  // Analytics and reporting
  'analytics.view': { label: 'View Analytics', description: 'Can access analytics dashboard' },
  'reports.generate': { label: 'Generate Reports', description: 'Can create and export reports' },
  
  // System administration
  'users.manage': { label: 'Manage Users', description: 'Can create, edit, and delete user accounts' },
  'roles.manage': { label: 'Manage Roles', description: 'Can create and modify user roles' },
  'settings.view': { label: 'View Settings', description: 'Can view system settings' },
  'settings.edit': { label: 'Edit Settings', description: 'Can modify system settings' },
  
  // Content management
  'content.view': { label: 'View Content', description: 'Can view website content' },
  'content.edit': { label: 'Edit Content', description: 'Can modify website content' },
  'content.publish': { label: 'Publish Content', description: 'Can publish content changes' }
}

// Role definitions with default permissions
const DEFAULT_ROLES = {
  'super_admin': {
    label: 'Super Administrator',
    description: 'Full access to all system features and settings',
    permissions: Object.keys(PERMISSIONS),
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200'
  },
  'admin': {
    label: 'Administrator',
    description: 'Full access to business operations, limited system access',
    permissions: [
      'products.view', 'products.create', 'products.edit', 'products.delete',
      'inventory.view', 'inventory.edit', 'inventory.bulk',
      'orders.view', 'orders.edit', 'orders.cancel', 'orders.refund',
      'customers.view', 'customers.edit',
      'analytics.view', 'reports.generate',
      'content.view', 'content.edit', 'content.publish'
    ],
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200'
  },
  'manager': {
    label: 'Manager',
    description: 'Access to product and order management, limited customer access',
    permissions: [
      'products.view', 'products.create', 'products.edit',
      'inventory.view', 'inventory.edit',
      'orders.view', 'orders.edit',
      'customers.view',
      'analytics.view'
    ],
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200'
  },
  'editor': {
    label: 'Content Editor',
    description: 'Access to content management and basic product viewing',
    permissions: [
      'products.view',
      'content.view', 'content.edit', 'content.publish'
    ],
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200'
  },
  'viewer': {
    label: 'Viewer',
    description: 'Read-only access to basic information',
    permissions: [
      'products.view',
      'inventory.view',
      'orders.view',
      'analytics.view'
    ],
    color: 'text-gray-600',
    bgColor: 'bg-gray-50',
    borderColor: 'border-gray-200'
  }
}

export default function RoleBasedAccess() {
  const { user, auditLogger } = useStore()
  
  const [roles, setRoles] = useState(DEFAULT_ROLES)
  const [users, setUsers] = useState([
    {
      id: 1,
      name: 'John Admin',
      email: 'john@techshop.com',
      role: 'super_admin',
      status: 'active',
      lastLogin: '2024-01-15T10:30:00Z',
      permissions: DEFAULT_ROLES.super_admin.permissions
    },
    {
      id: 2,
      name: 'Sarah Manager',
      email: 'sarah@techshop.com',
      role: 'manager',
      status: 'active',
      lastLogin: '2024-01-14T15:45:00Z',
      permissions: DEFAULT_ROLES.manager.permissions
    },
    {
      id: 3,
      name: 'Mike Editor',
      email: 'mike@techshop.com',
      role: 'editor',
      status: 'active',
      lastLogin: '2024-01-13T09:15:00Z',
      permissions: DEFAULT_ROLES.editor.permissions
    }
  ])
  
  const [editingRole, setEditingRole] = useState(null)
  const [editingUser, setEditingUser] = useState(null)
  const [showCreateRole, setShowCreateRole] = useState(false)
  const [showCreateUser, setShowCreateUser] = useState(false)
  const [newRole, setNewRole] = useState({ name: '', label: '', description: '', permissions: [] })
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'viewer', status: 'active' })

  // Check if current user has permission
  const hasPermission = (permission) => {
    if (!user) return false
    const userRole = roles[user.role]
    return userRole?.permissions.includes(permission) || false
  }

  // Check if current user can manage roles
  const canManageRoles = hasPermission('roles.manage')
  const canManageUsers = hasPermission('users.manage')

  // Filter permissions by category
  const permissionCategories = useMemo(() => {
    const categories = {}
    Object.entries(PERMISSIONS).forEach(([key, permission]) => {
      const category = key.split('.')[0]
      if (!categories[category]) {
        categories[category] = []
      }
      categories[category].push({ key, ...permission })
    })
    return categories
  }, [])

  // Create new role
  const createRole = () => {
    if (!newRole.name || !newRole.label) {
      toast.error('Role name and label are required')
      return
    }

    if (roles[newRole.name]) {
      toast.error('Role with this name already exists')
      return
    }

    const role = {
      ...newRole,
      permissions: newRole.permissions
    }

    setRoles(prev => ({ ...prev, [newRole.name]: role }))
    setNewRole({ name: '', label: '', description: '', permissions: [] })
    setShowCreateRole(false)

    // Log role creation
    auditLogger.log('role_created', {
      roleName: newRole.name,
      roleLabel: newRole.label,
      permissions: newRole.permissions
    }, user?.id, user?.role)

    toast.success(`Role "${newRole.label}" created successfully`)
  }

  // Update existing role
  const updateRole = (roleName, updates) => {
    setRoles(prev => ({
      ...prev,
      [roleName]: { ...prev[roleName], ...updates }
    }))

    // Log role update
    auditLogger.log('role_updated', {
      roleName,
      updates
    }, user?.id, user?.role)

    toast.success(`Role "${roles[roleName].label}" updated successfully`)
  }

  // Delete role
  const deleteRole = (roleName) => {
    if (roleName === 'super_admin') {
      toast.error('Super Administrator role cannot be deleted')
      return
    }

    // Check if any users are using this role
    const usersWithRole = users.filter(u => u.role === roleName)
    if (usersWithRole.length > 0) {
      toast.error(`Cannot delete role "${roles[roleName].label}" - ${usersWithRole.length} users are using it`)
      return
    }

    if (confirm(`Are you sure you want to delete the role "${roles[roleName].label}"?`)) {
      const { [roleName]: deletedRole, ...remainingRoles } = roles
      setRoles(remainingRoles)

      // Log role deletion
      auditLogger.log('role_deleted', {
        roleName,
        roleLabel: deletedRole.label
      }, user?.id, user?.role)

      toast.success(`Role "${deletedRole.label}" deleted successfully`)
    }
  }

  // Create new user
  const createUser = () => {
    if (!newUser.name || !newUser.email) {
      toast.error('User name and email are required')
      return
    }

    if (users.find(u => u.email === newUser.email)) {
      toast.error('User with this email already exists')
      return
    }

    const user = {
      ...newUser,
      id: Date.now(),
      role: newUser.role,
      status: newUser.status,
      lastLogin: null,
      permissions: roles[newUser.role]?.permissions || []
    }

    setUsers(prev => [...prev, user])
    setNewUser({ name: '', email: '', role: 'viewer', status: 'active' })
    setShowCreateUser(false)

    // Log user creation
    auditLogger.log('user_created', {
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      userRole: user.role
    }, user?.id, user?.role)

    toast.success(`User "${user.name}" created successfully`)
  }

  // Update user role
  const updateUserRole = (userId, newRole) => {
    if (!canManageUsers) {
      toast.error('You do not have permission to manage users')
      return
    }

    setUsers(prev => prev.map(u => 
      u.id === userId 
        ? { ...u, role: newRole, permissions: roles[newRole]?.permissions || [] }
        : u
    ))

    const user = users.find(u => u.id === userId)
    
    // Log role change
    auditLogger.log('user_role_changed', {
      userId,
      userName: user?.name,
      oldRole: user?.role,
      newRole
    }, user?.id, user?.role)

    toast.success(`User role updated successfully`)
  }

  // Toggle user status
  const toggleUserStatus = (userId) => {
    if (!canManageUsers) {
      toast.error('You do not have permission to manage users')
      return
    }

    setUsers(prev => prev.map(u => 
      u.id === userId 
        ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' }
        : u
    ))

    const user = users.find(u => u.id === userId)
    const newStatus = user?.status === 'active' ? 'inactive' : 'active'
    
    // Log status change
    auditLogger.log('user_status_changed', {
      userId,
      userName: user?.name,
      oldStatus: user?.status,
      newStatus
    }, user?.id, user?.role)

    toast.success(`User status updated to ${newStatus}`)
  }

  // Toggle permission for role
  const togglePermission = (roleName, permission) => {
    if (!canManageRoles) {
      toast.error('You do not have permission to manage roles')
      return
    }

    const role = roles[roleName]
    const hasPermission = role.permissions.includes(permission)
    
    if (hasPermission) {
      updateRole(roleName, {
        permissions: role.permissions.filter(p => p !== permission)
      })
    } else {
      updateRole(roleName, {
        permissions: [...role.permissions, permission]
      })
    }
  }

  // Check if permission is inherited from role
  const isPermissionInherited = (userPermissions, rolePermissions, permission) => {
    return rolePermissions.includes(permission) && userPermissions.includes(permission)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Shield className="h-8 w-8 text-primary" />
          Role-Based Access Control
        </h1>
        <p className="text-muted-foreground">
          Manage user roles, permissions, and access levels for your admin panel.
        </p>
      </div>

      {/* Current User Info */}
      <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-primary" />
            Your Current Permissions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Role</div>
              <div className="text-lg font-semibold">{user?.role ? roles[user.role]?.label : 'Guest'}</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Permissions</div>
              <div className="text-lg font-semibold">
                {user?.role ? roles[user.role]?.permissions.length : 0}
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium text-muted-foreground">Status</div>
              <div className="text-lg font-semibold text-green-600">Active</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Roles Management */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Roles List */}
        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              User Roles
            </CardTitle>
            {canManageRoles && (
              <Button
                onClick={() => setShowCreateRole(true)}
                size="sm"
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                New Role
              </Button>
            )}
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(roles).map(([roleName, role]) => (
                <div
                  key={roleName}
                  className={`p-4 rounded-lg border transition-all duration-200 ${role.bgColor} ${role.borderColor}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h3 className={`font-semibold ${role.color}`}>{role.label}</h3>
                      <p className="text-sm text-muted-foreground">{role.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {canManageRoles && roleName !== 'super_admin' && (
                        <>
                          <Button
                            onClick={() => setEditingRole(roleName)}
                            size="sm"
                            variant="outline"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button
                            onClick={() => deleteRole(roleName)}
                            size="sm"
                            variant="destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Permissions:</span>
                    <span className="font-medium">{role.permissions.length}</span>
                    <span className="text-muted-foreground">•</span>
                    <span className="text-muted-foreground">Users:</span>
                    <span className="font-medium">
                      {users.filter(u => u.role === roleName).length}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Role Details/Editing */}
        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {editingRole ? (
                <>
                  <Edit3 className="h-5 w-5 text-primary" />
                  Edit Role: {roles[editingRole]?.label}
                </>
              ) : (
                <>
                  <Info className="h-5 w-5 text-primary" />
                  Role Details
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {editingRole ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Role Label</label>
                  <input
                    type="text"
                    value={roles[editingRole].label}
                    onChange={(e) => updateRole(editingRole, { label: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-border/50 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Description</label>
                  <textarea
                    value={roles[editingRole].description}
                    onChange={(e) => updateRole(editingRole, { description: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 rounded-lg border border-border/50 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                  />
                </div>
                
                <div className="flex gap-2">
                  <Button
                    onClick={() => setEditingRole(null)}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <X className="h-4 w-4" />
                    Cancel
                  </Button>
                  <Button
                    onClick={() => setEditingRole(null)}
                    className="flex items-center gap-2"
                  >
                    <Save className="h-4 w-4" />
                    Save Changes
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Select a role to view details or click edit to modify.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Permissions Management */}
      {canManageRoles && (
        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-primary" />
              Permissions Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {Object.entries(permissionCategories).map(([category, permissions]) => (
                <div key={category} className="space-y-3">
                  <h3 className="font-semibold text-lg capitalize">{category}</h3>
                  <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {permissions.map(({ key, label, description }) => (
                      <div key={key} className="space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id={key}
                            checked={editingRole ? roles[editingRole]?.permissions.includes(key) : false}
                            onChange={() => editingRole && togglePermission(editingRole, key)}
                            disabled={!editingRole}
                            className="h-4 w-4 text-primary focus:ring-primary/40 border-border/50 rounded"
                          />
                          <label htmlFor={key} className="text-sm font-medium cursor-pointer">
                            {label}
                          </label>
                        </div>
                        <p className="text-xs text-muted-foreground ml-6">{description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Users Management */}
      <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Users Management
          </CardTitle>
          {canManageUsers && (
            <Button
              onClick={() => setShowCreateUser(true)}
              size="sm"
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              New User
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {users.map(user => (
              <div
                key={user.id}
                className="flex items-center justify-between p-4 rounded-lg border border-border/50 bg-card hover:bg-muted/50 transition-all duration-200"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div>
                      <h3 className="font-semibold">{user.name}</h3>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                      user.status === 'active' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {user.status}
                    </div>
                  </div>
                  
                  <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
                    <span>Role: {roles[user.role]?.label}</span>
                    <span>Permissions: {user.permissions.length}</span>
                    {user.lastLogin && (
                      <span>Last login: {new Date(user.lastLogin).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
                
                {canManageUsers && (
                  <div className="flex items-center gap-2">
                    <select
                      value={user.role}
                      onChange={(e) => updateUserRole(user.id, e.target.value)}
                      className="px-3 py-2 rounded-lg border border-border/50 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                    >
                      {Object.entries(roles).map(([roleName, role]) => (
                        <option key={roleName} value={roleName}>{role.label}</option>
                      ))}
                    </select>
                    
                    <Button
                      onClick={() => toggleUserStatus(user.id)}
                      variant={user.status === 'active' ? 'destructive' : 'default'}
                      size="sm"
                    >
                      {user.status === 'active' ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Create Role Modal */}
      {showCreateRole && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Create New Role</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Role Name (unique identifier)</label>
                <input
                  type="text"
                  value={newRole.name}
                  onChange={(e) => setNewRole(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., senior_manager"
                  className="w-full px-3 py-2 rounded-lg border border-border/50 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Display Label</label>
                <input
                  type="text"
                  value={newRole.label}
                  onChange={(e) => setNewRole(prev => ({ ...prev, label: e.target.value }))}
                  placeholder="e.g., Senior Manager"
                  className="w-full px-3 py-2 rounded-lg border border-border/50 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <textarea
                  value={newRole.description}
                  onChange={(e) => setNewRole(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the role's purpose and responsibilities..."
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg border border-border/50 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                />
              </div>
              
              <div className="flex gap-2 justify-end">
                <Button
                  onClick={() => setShowCreateRole(false)}
                  variant="outline"
                >
                  Cancel
                </Button>
                <Button onClick={createRole}>
                  Create Role
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Create User Modal */}
      {showCreateUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Create New User</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Full Name</label>
                <input
                  type="text"
                  value={newUser.name}
                  onChange={(e) => setNewUser(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter full name"
                  className="w-full px-3 py-2 rounded-lg border border-border/50 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Email Address</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="Enter email address"
                  className="w-full px-3 py-2 rounded-lg border border-border/50 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Role</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser(prev => ({ ...prev, role: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-border/50 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                >
                  {Object.entries(roles).map(([roleName, role]) => (
                    <option key={roleName} value={roleName}>{role.label}</option>
                  ))}
                </select>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <select
                  value={newUser.status}
                  onChange={(e) => setNewUser(prev => ({ ...prev, status: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-border/50 bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50 transition-all duration-200"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              
              <div className="flex gap-2 justify-end">
                <Button
                  onClick={() => setShowCreateUser(false)}
                  variant="outline"
                >
                  Cancel
                </Button>
                <Button onClick={createUser}>
                  Create User
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
