'use client';

import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiToggleLeft, FiToggleRight, FiSave, FiX, FiShield, FiShoppingCart, FiGlobe, FiUsers, FiSettings } from 'react-icons/fi';
// System feature flags that cannot be deleted
const SYSTEM_FEATURE_FLAGS = [
  'MARKETPLACE_ENABLED',
  'SUBSCRIPTION_SYSTEM', 
  'REAL_TIME_ANALYTICS',
  'HEAT_MAP_VISUALIZATION',
  'USER_BEHAVIOR_ANALYTICS',
  'TRANSLATION_CACHE_ENABLED',
  'TRANSLATION_QUALITY_SCORE',
  'BOT_DETECTION',
  'CONTENT_MODERATION',
];

function isSystemFeatureFlag(flagName: string): boolean {
  return SYSTEM_FEATURE_FLAGS.includes(flagName);
}

interface FeatureFlag {
  id: string;
  name: string;
  description?: string;
  isEnabled: boolean;
  rolloutPercentage?: number;
  targetUsers: string[];
  createdAt: string;
  updatedAt: string;
}

export default function FeatureFlagsPage() {
  const [featureFlags, setFeatureFlags] = useState<FeatureFlag[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingFlag, setEditingFlag] = useState<Partial<FeatureFlag>>({});
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newFlag, setNewFlag] = useState<Partial<FeatureFlag>>({
    name: '',
    description: '',
    isEnabled: false,
    rolloutPercentage: 100,
    targetUsers: []
  });
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [filter, setFilter] = useState<'all' | 'marketplace' | 'translation' | 'other'>('all');

  // Helper function to get feature category and icon
  const getFeatureInfo = (flagName: string) => {
    if (flagName.includes('MARKETPLACE')) {
      return { category: 'marketplace', icon: FiShoppingCart, color: 'text-blue-500', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' };
    } else if (flagName.includes('TRANSLATE') || flagName.includes('TRANSLATION')) {
      return { category: 'translation', icon: FiGlobe, color: 'text-green-500', bgColor: 'bg-green-50', borderColor: 'border-green-200' };
    } else {
      return { category: 'other', icon: FiSettings, color: 'text-gray-500', bgColor: 'bg-gray-50', borderColor: 'border-gray-200' };
    }
  };

  // Filter feature flags based on selected category
  const filteredFlags = featureFlags.filter(flag => {
    if (filter === 'all') return true;
    const { category } = getFeatureInfo(flag.name);
    return category === filter;
  });

  useEffect(() => {
    fetchFeatureFlags();
  }, []);

  const fetchFeatureFlags = async () => {
    try {
      const response = await fetch('/api/admin/platform/feature-flags');
      if (response.ok) {
        const data = await response.json();
        setFeatureFlags(data.featureFlags);
      } else {
        setMessage({ type: 'error', text: 'Failed to fetch feature flags' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to fetch feature flags' });
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id: string, currentStatus: boolean) => {
    setSaving(true);
    try {
      const response = await fetch(`/api/admin/platform/feature-flags/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isEnabled: !currentStatus })
      });

      if (response.ok) {
        setFeatureFlags(prev => prev.map(flag => 
          flag.id === id ? { ...flag, isEnabled: !currentStatus } : flag
        ));
        setMessage({ type: 'success', text: 'Feature flag updated successfully!' });
      } else {
        setMessage({ type: 'error', text: 'Failed to update feature flag' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update feature flag' });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (flag: FeatureFlag) => {
    setEditingId(flag.id);
    setEditingFlag({ ...flag });
  };

  const handleSaveEdit = async () => {
    if (!editingId) return;

    setSaving(true);
    try {
      const response = await fetch(`/api/admin/platform/feature-flags/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingFlag)
      });

      if (response.ok) {
        setFeatureFlags(prev => prev.map(flag => 
          flag.id === editingId ? { ...flag, ...editingFlag } : flag
        ));
        setEditingId(null);
        setEditingFlag({});
        setMessage({ type: 'success', text: 'Feature flag updated successfully!' });
      } else {
        setMessage({ type: 'error', text: 'Failed to update feature flag' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update feature flag' });
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingFlag({});
  };

  const handleCreate = async () => {
    if (!newFlag.name) {
      setMessage({ type: 'error', text: 'Feature flag name is required' });
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('/api/admin/platform/feature-flags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newFlag)
      });

      if (response.ok) {
        const createdFlag = await response.json();
        setFeatureFlags(prev => [createdFlag, ...prev]);
        setNewFlag({ name: '', description: '', isEnabled: false, rolloutPercentage: 100, targetUsers: [] });
        setShowCreateForm(false);
        setMessage({ type: 'success', text: 'Feature flag created successfully!' });
      } else {
        setMessage({ type: 'error', text: 'Failed to create feature flag' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to create feature flag' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    // Check if this is a system-critical feature flag that cannot be deleted
    const flag = featureFlags.find(f => f.id === id);
    
    if (flag && isSystemFeatureFlag(flag.name)) {
      setMessage({ type: 'error', text: 'System feature flags cannot be deleted. You can only enable/disable them.' });
      return;
    }

    if (!confirm('Are you sure you want to delete this feature flag?')) return;

    setSaving(true);
    try {
      const response = await fetch(`/api/admin/platform/feature-flags/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setFeatureFlags(prev => prev.filter(flag => flag.id !== id));
        setMessage({ type: 'success', text: 'Feature flag deleted successfully!' });
      } else {
        setMessage({ type: 'error', text: 'Failed to delete feature flag' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to delete feature flag' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <div style={{ textAlign: 'center', padding: '2rem' }}>Loading feature flags...</div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>Feature Flags</h1>
          <button
            onClick={() => setShowCreateForm(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1rem',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            <FiPlus size={16} />
            Create Feature Flag
          </button>
        </div>

        {message && (
          <div style={{
            marginBottom: '1rem',
            padding: '0.75rem',
            borderRadius: '0.5rem',
            backgroundColor: message.type === 'success' ? '#10b981' : '#ef4444',
            color: 'white'
          }}>
            {message.text}
          </div>
        )}

        {/* Feature Status Summary */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem'
        }}>
          {[
            { 
              key: 'marketplace', 
              title: 'Marketplace', 
              icon: FiShoppingCart, 
              color: '#3b82f6',
              description: 'Buy and sell polls'
            },
            { 
              key: 'translation', 
              title: 'Translations', 
              icon: FiGlobe, 
              color: '#10b981',
              description: 'Multi-language support'
            }
          ].map(({ key, title, icon: Icon, color, description }) => {
            const flags = featureFlags.filter(flag => {
              const { category } = getFeatureInfo(flag.name);
              return category === key;
            });
            const enabledCount = flags.filter(flag => flag.isEnabled).length;
            const totalCount = flags.length;
            const isFullyEnabled = enabledCount === totalCount && totalCount > 0;
            
            return (
              <div key={key} style={{
                backgroundColor: '#374151',
                padding: '1.5rem',
                borderRadius: '0.75rem',
                border: `2px solid ${isFullyEnabled ? '#10b981' : '#6b7280'}`,
                position: 'relative'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '3rem',
                    height: '3rem',
                    borderRadius: '0.75rem',
                    backgroundColor: isFullyEnabled ? '#10b981' : '#6b7280',
                    color: 'white'
                  }}>
                    <Icon size={20} />
                  </div>
                  <div>
                    <h3 style={{ 
                      fontSize: '1.125rem', 
                      fontWeight: '600', 
                      color: 'white',
                      margin: 0
                    }}>
                      {title}
                    </h3>
                    <p style={{ 
                      fontSize: '0.875rem', 
                      color: '#9ca3af',
                      margin: 0
                    }}>
                      {description}
                    </p>
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ 
                      fontSize: '1.5rem', 
                      fontWeight: '700', 
                      color: isFullyEnabled ? '#10b981' : '#6b7280'
                    }}>
                      {enabledCount}/{totalCount}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                      Features Enabled
                    </div>
                  </div>
                  
                  <div style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '1rem',
                    backgroundColor: isFullyEnabled ? '#10b981' : '#6b7280',
                    color: 'white',
                    fontSize: '0.75rem',
                    fontWeight: '600'
                  }}>
                    {isFullyEnabled ? 'FULLY ENABLED' : 'PARTIAL'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Create Form */}
        {showCreateForm && (
          <div style={{
            backgroundColor: '#374151',
            padding: '1.5rem',
            borderRadius: '0.75rem',
            marginBottom: '2rem',
            border: '1px solid #4b5563'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>
              Create New Feature Flag
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#d1d5db' }}>Name *</label>
                <input
                  type="text"
                  value={newFlag.name || ''}
                  onChange={(e) => setNewFlag(prev => ({ ...prev, name: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    backgroundColor: '#1f2937',
                    border: '1px solid #4b5563',
                    borderRadius: '0.5rem',
                    color: 'white'
                  }}
                  placeholder="feature_name"
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#d1d5db' }}>Rollout %</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={newFlag.rolloutPercentage || 100}
                  onChange={(e) => setNewFlag(prev => ({ ...prev, rolloutPercentage: parseInt(e.target.value) }))}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    backgroundColor: '#1f2937',
                    border: '1px solid #4b5563',
                    borderRadius: '0.5rem',
                    color: 'white'
                  }}
                />
              </div>
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#d1d5db' }}>Description</label>
              <textarea
                value={newFlag.description || ''}
                onChange={(e) => setNewFlag(prev => ({ ...prev, description: e.target.value }))}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  backgroundColor: '#1f2937',
                  border: '1px solid #4b5563',
                  borderRadius: '0.5rem',
                  color: 'white',
                  minHeight: '80px'
                }}
                placeholder="Describe what this feature flag controls..."
              />
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                onClick={handleCreate}
                disabled={saving}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1rem',
                  backgroundColor: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  opacity: saving ? 0.6 : 1
                }}
              >
                <FiSave size={16} />
                {saving ? 'Creating...' : 'Create'}
              </button>
              <button
                onClick={() => setShowCreateForm(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 1rem',
                  backgroundColor: '#6b7280',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer'
                }}
              >
                <FiX size={16} />
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div style={{
          backgroundColor: '#374151',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          marginBottom: '1.5rem',
          border: '1px solid #4b5563'
        }}>
          <h3 style={{ 
            fontSize: '1.125rem', 
            fontWeight: '600', 
            color: 'white',
            marginBottom: '1rem'
          }}>
            Quick Actions
          </h3>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            
            <button
              onClick={() => {
                const marketplaceFlags = featureFlags.filter(flag => flag.name.includes('MARKETPLACE'));
                const allEnabled = marketplaceFlags.every(flag => flag.isEnabled);
                marketplaceFlags.forEach(flag => {
                  if (allEnabled) {
                    handleToggle(flag.id, flag.isEnabled);
                  } else if (!flag.isEnabled) {
                    handleToggle(flag.id, flag.isEnabled);
                  }
                });
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1rem',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              <FiShoppingCart size={16} />
              Toggle All Marketplace Features
            </button>
            
            <button
              onClick={() => {
                const translationFlags = featureFlags.filter(flag => 
                  flag.name.includes('TRANSLATE') || flag.name.includes('TRANSLATION')
                );
                const allEnabled = translationFlags.every(flag => flag.isEnabled);
                translationFlags.forEach(flag => {
                  if (allEnabled) {
                    handleToggle(flag.id, flag.isEnabled);
                  } else if (!flag.isEnabled) {
                    handleToggle(flag.id, flag.isEnabled);
                  }
                });
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1rem',
                backgroundColor: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              <FiGlobe size={16} />
              Toggle All Translation Features
            </button>
          </div>
        </div>

        {/* Category Filter */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          marginBottom: '1.5rem',
          flexWrap: 'wrap'
        }}>
          {[
            { key: 'all', label: 'All Features', icon: FiSettings },
            { key: 'marketplace', label: 'Marketplace', icon: FiShoppingCart },
            { key: 'translation', label: 'Translations', icon: FiGlobe },
            { key: 'other', label: 'Other', icon: FiUsers }
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setFilter(key as any)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.5rem 1rem',
                backgroundColor: filter === key ? '#3b82f6' : '#374151',
                color: 'white',
                border: '1px solid #4b5563',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontWeight: '500',
                transition: 'all 0.2s'
              }}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        {/* Feature Flags Table */}
        <div style={{
          backgroundColor: '#374151',
          borderRadius: '0.75rem',
          overflow: 'hidden',
          border: '1px solid #4b5563'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr auto',
            gap: '1rem',
            padding: '1rem',
            backgroundColor: '#4b5563',
            fontWeight: '600',
            color: 'white'
          }}>
            <div>Feature</div>
            <div>Status</div>
            <div>Rollout</div>
            <div>Created</div>
            <div>Updated</div>
            <div>Actions</div>
          </div>

          {filteredFlags.map((flag) => {
            const { icon: Icon, color, bgColor, borderColor } = getFeatureInfo(flag.name);
            return (
              <div key={flag.id} style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr auto',
                gap: '1rem',
                padding: '1rem',
                borderBottom: '1px solid #4b5563',
                alignItems: 'center',
                backgroundColor: flag.isEnabled ? '#1f2937' : '#374151'
              }}>
                <div>
                  {editingId === flag.id ? (
                    <input
                      type="text"
                      value={editingFlag.name || ''}
                      onChange={(e) => setEditingFlag(prev => ({ ...prev, name: e.target.value }))}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        backgroundColor: '#1f2937',
                        border: '1px solid #4b5563',
                        borderRadius: '0.25rem',
                        color: 'white'
                      }}
                    />
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '2.5rem',
                        height: '2.5rem',
                        borderRadius: '0.5rem',
                        backgroundColor: flag.isEnabled ? '#10b981' : '#6b7280',
                        color: 'white'
                      }}>
                        <Icon size={16} />
                      </div>
                      <div>
                        <div style={{ 
                          fontWeight: '500', 
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}>
                          {flag.name}
                          {flag.isEnabled && (
                            <span style={{
                              padding: '0.125rem 0.5rem',
                              backgroundColor: '#10b981',
                              color: 'white',
                              borderRadius: '0.25rem',
                              fontSize: '0.75rem',
                              fontWeight: '600'
                            }}>
                              ACTIVE
                            </span>
                          )}
                        </div>
                        {flag.description && (
                          <div style={{ fontSize: '0.875rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                            {flag.description}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

              <div>
                {editingId === flag.id ? (
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={editingFlag.isEnabled || false}
                      onChange={(e) => setEditingFlag(prev => ({ ...prev, isEnabled: e.target.checked }))}
                    />
                    <span style={{ color: 'white' }}>Enabled</span>
                  </label>
                ) : (
                  <button
                    onClick={() => handleToggle(flag.id, flag.isEnabled)}
                    disabled={saving}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.5rem',
                      backgroundColor: flag.isEnabled ? '#10b981' : '#6b7280',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.25rem',
                      cursor: saving ? 'not-allowed' : 'pointer',
                      opacity: saving ? 0.6 : 1
                    }}
                  >
                    {flag.isEnabled ? <FiToggleRight size={16} /> : <FiToggleLeft size={16} />}
                    {flag.isEnabled ? 'Enabled' : 'Disabled'}
                  </button>
                )}
              </div>

              <div>
                {editingId === flag.id ? (
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editingFlag.rolloutPercentage || 100}
                    onChange={(e) => setEditingFlag(prev => ({ ...prev, rolloutPercentage: parseInt(e.target.value) }))}
                    style={{
                      width: '100%',
                      padding: '0.5rem',
                      backgroundColor: '#1f2937',
                      border: '1px solid #4b5563',
                      borderRadius: '0.25rem',
                      color: 'white'
                    }}
                  />
                ) : (
                  <span style={{ color: 'white' }}>{flag.rolloutPercentage || 100}%</span>
                )}
              </div>

              <div style={{ color: '#9ca3af', fontSize: '0.875rem' }}>
                {new Date(flag.createdAt).toLocaleDateString()}
              </div>

              <div style={{ color: '#9ca3af', fontSize: '0.875rem' }}>
                {new Date(flag.updatedAt).toLocaleDateString()}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {editingId === flag.id ? (
                  <>
                    <button
                      onClick={handleSaveEdit}
                      disabled={saving}
                      style={{
                        padding: '0.5rem',
                        backgroundColor: '#10b981',
                        color: 'white',
                        border: 'none',
                        borderRadius: '0.25rem',
                        cursor: saving ? 'not-allowed' : 'pointer',
                        opacity: saving ? 0.6 : 1
                      }}
                    >
                      <FiSave size={16} />
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      style={{
                        padding: '0.5rem',
                        backgroundColor: '#6b7280',
                        color: 'white',
                        border: 'none',
                        borderRadius: '0.25rem',
                        cursor: 'pointer'
                      }}
                    >
                      <FiX size={16} />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => handleEdit(flag)}
                      style={{
                        padding: '0.5rem',
                        backgroundColor: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '0.25rem',
                        cursor: 'pointer'
                      }}
                    >
                      <FiEdit2 size={16} />
                    </button>
                    {!isSystemFeatureFlag(flag.name) ? (
                      <button
                        onClick={() => handleDelete(flag.id)}
                        style={{
                          padding: '0.5rem',
                          backgroundColor: '#ef4444',
                          color: 'white',
                          border: 'none',
                          borderRadius: '0.25rem',
                          cursor: 'pointer'
                        }}
                      >
                        <FiTrash2 size={16} />
                      </button>
                    ) : (
                      <span
                        style={{
                          padding: '0.5rem',
                          backgroundColor: '#374151',
                          color: '#9ca3af',
                          border: '1px solid #4b5563',
                          borderRadius: '0.25rem',
                          cursor: 'not-allowed',
                          fontSize: '0.75rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.25rem'
                        }}
                        title="System feature flag cannot be deleted"
                      >
                        <FiShield size={16} />
                        System
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>
            );
          })}

          {featureFlags.length === 0 && (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#9ca3af' }}>
              No feature flags found. Create your first feature flag to get started.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
