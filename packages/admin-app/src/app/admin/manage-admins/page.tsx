'use client';

import { useState, useEffect } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { AdminGuard } from '@/components/AdminGuard';
import { getCreatableRoles } from '@/lib/admin-hierarchy';
import { PasswordStrengthIndicator } from '@/components/PasswordStrengthIndicator';
import { generateSecurePassword, PASSWORD_REQUIREMENTS } from '@/lib/password-validation';

interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  role: string;
  isActive: boolean;
  lastLoginAt: string | null;
  loginAttempts: number;
  createdAt: string;
  updatedAt: string;
}

export default function ManageAdminsPage() {
  const { admin } = useAdminAuth();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<AdminUser | null>(null);

  // Check if current admin can manage admins
  const canManageAdmins = admin && ['OwnerAdmin', 'SuperAdmin'].includes(admin.role);

  useEffect(() => {
    if (canManageAdmins) {
      fetchAdmins();
    }
  }, [canManageAdmins]);

  const fetchAdmins = async () => {
    try {
      const response = await fetch('/api/admin/admin-users');
      if (response.ok) {
        const data = await response.json();
        setAdmins(data.admins);
      } else {
        setError('Failed to fetch admin users');
      }
    } catch (error) {
      setError('Error fetching admin users');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAdmin = async (formData: any) => {
    try {
      const response = await fetch('/api/admin/admin-users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchAdmins();
        setShowCreateForm(false);
      } else {
        const error = await response.json();
        setError(error.error || 'Failed to create admin');
      }
    } catch (error) {
      setError('Error creating admin');
    }
  };

  const handleUpdateAdmin = async (id: string, formData: any) => {
    try {
      const response = await fetch(`/api/admin/admin-users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchAdmins();
        setEditingAdmin(null);
      } else {
        const error = await response.json();
        setError(error.error || 'Failed to update admin');
      }
    } catch (error) {
      setError('Error updating admin');
    }
  };

  const handleDeleteAdmin = async (id: string) => {
    if (!confirm('Are you sure you want to delete this admin?')) return;

    try {
      const response = await fetch(`/api/admin/admin-users/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchAdmins();
      } else {
        const error = await response.json();
        setError(error.error || 'Failed to delete admin');
      }
    } catch (error) {
      setError('Error deleting admin');
    }
  };

  if (!canManageAdmins) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600">Only OwnerAdmin and SuperAdmin can manage admin users.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading admin users...</div>
      </div>
    );
  }

  return (
    <AdminGuard requiredRole="SuperAdmin">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-white">Manage Admin Users</h1>
            <p className="text-slate-300 mt-2">
              Create, update, and manage admin user accounts
            </p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Create New Admin
          </button>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <div className="bg-white shadow-sm rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Admin
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Login
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {admins.map((adminUser) => (
                <tr key={adminUser.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {adminUser.displayName}
                      </div>
                      <div className="text-sm text-gray-500">{adminUser.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                      {adminUser.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      adminUser.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {adminUser.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {adminUser.lastLoginAt 
                      ? new Date(adminUser.lastLoginAt).toLocaleDateString()
                      : 'Never'
                    }
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => setEditingAdmin(adminUser)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      Edit
                    </button>
                    {adminUser.id !== admin?.id && (
                      <button
                        onClick={() => handleDeleteAdmin(adminUser.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showCreateForm && (
          <CreateAdminForm
            onClose={() => setShowCreateForm(false)}
            onSubmit={handleCreateAdmin}
            currentAdminRole={admin?.role || ''}
          />
        )}

        {editingAdmin && (
          <EditAdminForm
            admin={editingAdmin}
            onClose={() => setEditingAdmin(null)}
            onSubmit={(formData) => handleUpdateAdmin(editingAdmin.id, formData)}
            currentAdminRole={admin?.role || ''}
          />
        )}
      </div>
    </AdminGuard>
  );
}

// Create Admin Form Component
function CreateAdminForm({ onClose, onSubmit, currentAdminRole }: {
  onClose: () => void;
  onSubmit: (data: any) => void;
  currentAdminRole: string;
}) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    displayName: '',
    role: 'ContentAdmin',
  });

  const availableRoles = getCreatableRoles(currentAdminRole as any);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const generateSuggestedPassword = () => {
    const suggestedPassword = generateSecurePassword(PASSWORD_REQUIREMENTS.minLength);
    setFormData({ ...formData, password: suggestedPassword });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Create New Admin</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <div className="mt-1 flex space-x-2">
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="flex-1 border border-gray-300 rounded-md px-3 py-2"
                placeholder="Enter password or use suggestion"
              />
              <button
                type="button"
                onClick={generateSuggestedPassword}
                className="px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm"
                title="Generate a secure password that meets platform requirements"
              >
                Suggest
              </button>
            </div>
            <PasswordStrengthIndicator password={formData.password} />
            <p className="text-xs text-gray-500 mt-1">
              Platform requires: {PASSWORD_REQUIREMENTS.minLength}+ chars, uppercase, lowercase, numbers, special chars
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Display Name</label>
            <input
              type="text"
              value={formData.displayName}
              onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Role</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
            >
              {availableRoles.map(role => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Create Admin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Edit Admin Form Component
function EditAdminForm({ admin, onClose, onSubmit, currentAdminRole }: {
  admin: AdminUser;
  onClose: () => void;
  onSubmit: (data: any) => void;
  currentAdminRole: string;
}) {
  const [formData, setFormData] = useState({
    email: admin.email,
    displayName: admin.displayName,
    role: admin.role,
    isActive: admin.isActive,
    password: '',
  });

  const availableRoles = getCreatableRoles(currentAdminRole as any);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { password, ...submitData } = formData;
    if (password) {
      onSubmit({ ...submitData, password });
    } else {
      onSubmit(submitData);
    }
  };

  const generateSuggestedPassword = () => {
    const suggestedPassword = generateSecurePassword(PASSWORD_REQUIREMENTS.minLength);
    setFormData({ ...formData, password: suggestedPassword });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Edit Admin</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Display Name</label>
            <input
              type="text"
              value={formData.displayName}
              onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Role</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
            >
              {availableRoles.map(role => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="mr-2"
              />
              <span className="text-sm font-medium text-gray-700">Active</span>
            </label>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">New Password (leave blank to keep current)</label>
            <div className="mt-1 flex space-x-2">
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="flex-1 border border-gray-300 rounded-md px-3 py-2"
                placeholder="Enter new password or use suggestion"
              />
              <button
                type="button"
                onClick={generateSuggestedPassword}
                className="px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm"
                title="Generate a secure password that meets platform requirements"
              >
                Suggest
              </button>
            </div>
            {formData.password && <PasswordStrengthIndicator password={formData.password} />}
            {formData.password && (
              <p className="text-xs text-gray-500 mt-1">
                Platform requires: {PASSWORD_REQUIREMENTS.minLength}+ chars, uppercase, lowercase, numbers, special chars
              </p>
            )}
          </div>
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Update Admin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
