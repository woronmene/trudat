'use client';

import { useState, useEffect } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { toast } from 'sonner';

interface User {
  id: string;
  username: string;
  email: string;
  userLevel: string;
  createdAt: Date;
}

interface Subscription {
  id: string;
  tierName: string;
  isActive: boolean;
  startDate: Date;
  endDate: Date;
  amount: number;
  currency: string;
  isAdminGranted: boolean;
}

export default function SubscriptionManagementPage() {
  const { admin, loading: authLoading } = useAdminAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userSubscriptions, setUserSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTier, setSelectedTier] = useState('bronze');
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');

  const isAllowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'FinanceAdmin';

  useEffect(() => {
    if (admin && !isAllowed) {
      return;
    }
    fetchUsers();
  }, [admin, isAllowed]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/users', {
        credentials: 'include'
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to fetch users:', response.status, errorText);
        throw new Error(`Failed to fetch users: ${response.status}`);
      }
      
      const data = await response.json();
      setUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleUserSelect = async (user: User) => {
    setSelectedUser(user);
    try {
      // Fetch user's subscriptions
      const response = await fetch(`/api/admin/user-subscriptions?userId=${user.id}`, {
        credentials: 'include'
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to fetch user subscriptions:', response.status, errorText);
        throw new Error(`Failed to fetch user subscriptions: ${response.status}`);
      }
      
      const data = await response.json();
      setUserSubscriptions(data.subscriptions || []);
    } catch (error) {
      console.error('Error fetching user subscriptions:', error);
      toast.error('Failed to fetch user subscriptions');
    }
  };

  const handleAssignSubscription = async () => {
    if (!selectedUser) {
      toast.error('Please select a user first');
      return;
    }

    try {
      setLoading(true);
      
      const response = await fetch('/api/admin/assign-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          userId: selectedUser.id,
          tierName: selectedTier,
          endDate: endDate || null,
          notes: notes || null
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Failed to assign subscription:', response.status, errorData);
        throw new Error(errorData.error || 'Failed to assign subscription');
      }

      const data = await response.json();
      toast.success(data.message || 'Subscription assigned successfully');
      setSelectedTier('bronze');
      setEndDate('');
      setNotes('');
      await handleUserSelect(selectedUser); // Refresh subscriptions
    } catch (error) {
      console.error('Error assigning subscription:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to assign subscription');
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivateSubscription = async (subscriptionId: string) => {
    if (!confirm('Are you sure you want to deactivate this subscription?')) {
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/admin/subscriptions/${subscriptionId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          isActive: false
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to deactivate subscription');
      }

      toast.success('Subscription deactivated successfully');
      if (selectedUser) {
        await handleUserSelect(selectedUser); // Refresh subscriptions
      }
    } catch (error) {
      console.error('Error deactivating subscription:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to deactivate subscription');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!admin) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>
            Subscription Management
          </h1>
          <p style={{ color: '#9ca3af' }}>Please log in to access this page.</p>
        </div>
      </div>
    );
  }

  if (!isAllowed) {
  return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>
            Subscription Management
          </h1>
          <p style={{ color: '#9ca3af' }}>Access denied. Owner Admin, Super Admin, or Finance Admin role required.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>
          Subscription Management
        </h1>
        <p style={{ color: '#9ca3af', marginBottom: '2rem' }}>
          Manage user subscriptions and assign premium tiers.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        {/* User Search and Selection */}
          <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>
              👤 User Search
            </h2>
            
            <div style={{ marginBottom: '1rem' }}>
              <input
                type="text"
                placeholder="Search by username or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  backgroundColor: '#1f2937',
                  border: '1px solid #4b5563',
                  borderRadius: '0.375rem',
                  color: 'white',
                  fontSize: '0.875rem'
                }}
              />
            </div>

            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
              {loading ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>
                  Loading users...
                </div>
              ) : filteredUsers.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>
                  No users found
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  {filteredUsers.map((user) => (
                  <div
                    key={user.id}
                    onClick={() => handleUserSelect(user)}
                      style={{
                        padding: '0.75rem',
                        backgroundColor: selectedUser?.id === user.id ? '#3b82f6' : '#1f2937',
                        border: '1px solid #4b5563',
                        borderRadius: '0.375rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <div style={{ fontWeight: '500', color: 'white' }}>{user.username}</div>
                      <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{user.email}</div>
                      <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                        Level: {user.userLevel} • Joined: {new Date(user.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                  </div>
              )}
            </div>
          </div>

        {/* Subscription Assignment */}
          <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>
              💳 Assign Subscription
            </h2>

            {selectedUser ? (
              <div>
                <div style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: '#1f2937', borderRadius: '0.375rem' }}>
                  <div style={{ fontWeight: '500', color: 'white' }}>Selected User: {selectedUser.username}</div>
                  <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>{selectedUser.email}</div>
                  <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Current Level: {selectedUser.userLevel}</div>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'white', fontSize: '0.875rem' }}>
                    Subscription Tier
                  </label>
                  <select
                    value={selectedTier}
                    onChange={(e) => setSelectedTier(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      backgroundColor: '#1f2937',
                      border: '1px solid #4b5563',
                      borderRadius: '0.375rem',
                      color: 'white',
                      fontSize: '0.875rem'
                    }}
                  >
                    <option value="bronze">Bronze (Free)</option>
                    <option value="silver">Silver ($9.99/month)</option>
                    <option value="gold">Gold ($19.99/month)</option>
                    <option value="platinum">Platinum ($29.99/month)</option>
                  </select>
                  </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'white', fontSize: '0.875rem' }}>
                    End Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      backgroundColor: '#1f2937',
                      border: '1px solid #4b5563',
                      borderRadius: '0.375rem',
                      color: 'white',
                      fontSize: '0.875rem'
                    }}
                  />
                  </div>

                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'white', fontSize: '0.875rem' }}>
                    Notes (Optional)
                  </label>
                  <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add any notes about this subscription..."
                      rows={3}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      backgroundColor: '#1f2937',
                      border: '1px solid #4b5563',
                      borderRadius: '0.375rem',
                      color: 'white',
                      fontSize: '0.875rem',
                      resize: 'vertical'
                    }}
                  />
                  </div>

                <button
                    onClick={handleAssignSubscription}
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    backgroundColor: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    opacity: loading ? 0.6 : 1
                  }}
                >
                  {loading ? 'Assigning...' : 'Assign Subscription'}
                </button>
                </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>
                <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>👆</span>
                <p>Select a user to assign a subscription</p>
              </div>
            )}
          </div>
      </div>

        {/* Current Subscriptions */}
      {selectedUser && (
          <div style={{ marginTop: '2rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>
              Current Subscriptions for {selectedUser.username}
            </h2>
            
            {userSubscriptions.length === 0 ? (
              <div style={{ backgroundColor: '#374151', padding: '2rem', borderRadius: '0.5rem', textAlign: 'center', color: '#9ca3af' }}>
                <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>📋</span>
                <p>No subscriptions found</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {userSubscriptions.map((subscription) => (
                  <div key={subscription.id} style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                      <div>
                        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: 'white', marginBottom: '0.5rem' }}>
                          {subscription.tierName.charAt(0).toUpperCase() + subscription.tierName.slice(1)} Tier
                        </h3>
                        <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>
                          {subscription.amount > 0 ? `$${subscription.amount}/${subscription.currency}` : 'Free'}
                        </p>
                      </div>
                      <span style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: '9999px',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        backgroundColor: subscription.isActive ? '#10b981' : '#6b7280',
                        color: 'white'
                      }}>
                        {subscription.isActive ? 'Active' : 'Inactive'}
                          </span>
                      </div>
                    <div style={{ marginBottom: '1rem' }}>
                      <p style={{ color: '#9ca3af', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                        <strong>Start Date:</strong> {new Date(subscription.startDate).toLocaleDateString()}
                      </p>
                      <p style={{ color: '#9ca3af', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                        <strong>End Date:</strong> {new Date(subscription.endDate).toLocaleDateString()}
                      </p>
                      <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>
                        <strong>Type:</strong> {subscription.isAdminGranted ? 'Admin Granted' : 'User Purchased'}
                      </p>
                    </div>
                    {subscription.isActive && (
                      <button
                        onClick={() => handleDeactivateSubscription(subscription.id)}
                        disabled={loading}
                        style={{
                          backgroundColor: '#ef4444',
                          color: 'white',
                          padding: '0.5rem 1rem',
                          borderRadius: '0.375rem',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '0.875rem',
                          opacity: loading ? 0.6 : 1
                        }}
                      >
                        {loading ? 'Deactivating...' : 'Deactivate'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
