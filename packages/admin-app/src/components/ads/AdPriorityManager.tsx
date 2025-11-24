'use client';

import React, { useState, useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

interface Ad {
  id: string;
  title: string;
  adType: 'platform' | 'paid';
  status: string;
  priority: number;
  paymentStatus?: string;
  createdAt: string;
  user?: {
    name: string;
    email: string;
  };
}

interface AdPriorityManagerProps {
  onClose: () => void;
}

export default function AdPriorityManager({ onClose }: AdPriorityManagerProps) {
  const { colors } = useTheme();
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [editingPriorities, setEditingPriorities] = useState<Record<string, number>>({});

  useEffect(() => {
    loadAds();
  }, []);

  const loadAds = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/ads/priority');
      const data = await response.json();
      
      if (data.success) {
        setAds(data.ads);
        // Initialize editing priorities with current values
        const initialPriorities: Record<string, number> = {};
        data.ads.forEach((ad: Ad) => {
          initialPriorities[ad.id] = ad.priority;
        });
        setEditingPriorities(initialPriorities);
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to load ads' });
      }
    } catch (error) {
      console.error('Error loading ads:', error);
      setMessage({ type: 'error', text: 'Failed to load ads' });
    } finally {
      setLoading(false);
    }
  };

  const handlePriorityChange = (adId: string, priority: number) => {
    setEditingPriorities(prev => ({
      ...prev,
      [adId]: priority
    }));
  };

  const savePriority = async (adId: string) => {
    try {
      setSaving(true);
      const response = await fetch('/api/admin/ads/priority', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          adId,
          priority: editingPriorities[adId]
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage({ type: 'success', text: data.message });
        // Update the ads list with new priority
        setAds(prev => prev.map(ad => 
          ad.id === adId ? { ...ad, priority: editingPriorities[adId] } : ad
        ));
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to update priority' });
      }
    } catch (error) {
      console.error('Error updating priority:', error);
      setMessage({ type: 'error', text: 'Failed to update priority' });
    } finally {
      setSaving(false);
    }
  };

  const saveAllPriorities = async () => {
    try {
      setSaving(true);
      const updates = Object.entries(editingPriorities).map(([adId, priority]) => ({
        adId,
        priority
      }));

      const response = await fetch('/api/admin/ads/priority', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ updates }),
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage({ type: 'success', text: data.message });
        // Update the ads list with new priorities
        setAds(prev => prev.map(ad => ({
          ...ad,
          priority: editingPriorities[ad.id] || ad.priority
        })));
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to update priorities' });
      }
    } catch (error) {
      console.error('Error updating priorities:', error);
      setMessage({ type: 'error', text: 'Failed to update priorities' });
    } finally {
      setSaving(false);
    }
  };

  const getAdTypeColor = (adType: string) => {
    return adType === 'platform' ? colors.brand.secondary : colors.brand.primary;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#10B981';
      case 'pending': return '#F59E0B';
      case 'draft': return '#6B7280';
      case 'paused': return '#EF4444';
      default: return colors.text.secondary;
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto" style={{ backgroundColor: colors.background.primary }}>
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 mx-auto" style={{ borderColor: colors.brand.primary }}></div>
            <p className="mt-2" style={{ color: colors.text.primary }}>Loading ads...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-6xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold" style={{ color: colors.text.primary }}>
            Ad Priority Management
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        {message && (
          <div className={`mb-4 p-3 rounded-md ${
            message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {message.text}
          </div>
        )}

        <div className="mb-4 p-4 rounded-lg" style={{ backgroundColor: colors.background.secondary }}>
          <h3 className="font-semibold mb-2" style={{ color: colors.text.primary }}>
            Priority Guidelines
          </h3>
          <ul className="text-sm space-y-1" style={{ color: colors.text.secondary }}>
            <li>• <strong>0-20:</strong> Low priority (rarely shown)</li>
            <li>• <strong>21-50:</strong> Medium priority (normal rotation)</li>
            <li>• <strong>51-80:</strong> High priority (frequent rotation)</li>
            <li>• <strong>81-100:</strong> Premium priority (maximum visibility)</li>
            <li>• <strong>Platform ads:</strong> Important for user experience, not just fallbacks</li>
          </ul>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr style={{ backgroundColor: colors.background.secondary }}>
                <th className="border p-3 text-left" style={{ borderColor: colors.ui.border, color: colors.text.primary }}>
                  Ad Title
                </th>
                <th className="border p-3 text-left" style={{ borderColor: colors.ui.border, color: colors.text.primary }}>
                  Type
                </th>
                <th className="border p-3 text-left" style={{ borderColor: colors.ui.border, color: colors.text.primary }}>
                  Status
                </th>
                <th className="border p-3 text-left" style={{ borderColor: colors.ui.border, color: colors.text.primary }}>
                  User
                </th>
                <th className="border p-3 text-left" style={{ borderColor: colors.ui.border, color: colors.text.primary }}>
                  Current Priority
                </th>
                <th className="border p-3 text-left" style={{ borderColor: colors.ui.border, color: colors.text.primary }}>
                  New Priority
                </th>
                <th className="border p-3 text-left" style={{ borderColor: colors.ui.border, color: colors.text.primary }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {ads.map((ad) => (
                <tr key={ad.id} className="hover:bg-opacity-50" style={{ backgroundColor: colors.background.primary }}>
                  <td className="border p-3" style={{ borderColor: colors.ui.border, color: colors.text.primary }}>
                    <div className="font-medium">{ad.title}</div>
                    <div className="text-xs" style={{ color: colors.text.secondary }}>
                      {new Date(ad.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="border p-3" style={{ borderColor: colors.ui.border }}>
                    <span 
                      className="px-2 py-1 rounded text-xs font-medium"
                      style={{ 
                        backgroundColor: getAdTypeColor(ad.adType) + '20',
                        color: getAdTypeColor(ad.adType)
                      }}
                    >
                      {ad.adType === 'platform' ? 'Platform' : 'Paid'}
                    </span>
                  </td>
                  <td className="border p-3" style={{ borderColor: colors.ui.border }}>
                    <span 
                      className="px-2 py-1 rounded text-xs font-medium"
                      style={{ 
                        backgroundColor: getStatusColor(ad.status) + '20',
                        color: getStatusColor(ad.status)
                      }}
                    >
                      {ad.status}
                    </span>
                    {ad.paymentStatus && (
                      <div className="text-xs mt-1" style={{ color: colors.text.secondary }}>
                        Payment: {ad.paymentStatus}
                      </div>
                    )}
                  </td>
                  <td className="border p-3" style={{ borderColor: colors.ui.border, color: colors.text.primary }}>
                    {ad.user ? (
                      <div>
                        <div className="font-medium">{ad.user.name}</div>
                        <div className="text-xs" style={{ color: colors.text.secondary }}>
                          {ad.user.email}
                        </div>
                      </div>
                    ) : (
                      <span style={{ color: colors.text.secondary }}>Platform</span>
                    )}
                  </td>
                  <td className="border p-3" style={{ borderColor: colors.ui.border, color: colors.text.primary }}>
                    <span className="font-medium">{ad.priority}</span>
                  </td>
                  <td className="border p-3" style={{ borderColor: colors.ui.border }}>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={editingPriorities[ad.id] || ad.priority}
                      onChange={(e) => handlePriorityChange(ad.id, parseInt(e.target.value) || 0)}
                      className="w-20 px-2 py-1 border rounded"
                      style={{ 
                        backgroundColor: colors.background.secondary,
                        color: colors.text.primary,
                        borderColor: colors.ui.border
                      }}
                    />
                  </td>
                  <td className="border p-3" style={{ borderColor: colors.ui.border }}>
                    <button
                      onClick={() => savePriority(ad.id)}
                      disabled={saving || editingPriorities[ad.id] === ad.priority}
                      className="px-3 py-1 text-sm rounded disabled:opacity-50"
                      style={{ 
                        backgroundColor: colors.brand.primary,
                        color: 'white'
                      }}
                    >
                      {saving ? 'Saving...' : 'Save'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-between items-center mt-6 pt-4 border-t" style={{ borderColor: colors.ui.border }}>
          <div className="text-sm" style={{ color: colors.text.secondary }}>
            {ads.length} ads total
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border rounded"
              style={{ 
                backgroundColor: colors.background.secondary,
                color: colors.text.primary,
                borderColor: colors.ui.border
              }}
            >
              Close
            </button>
            <button
              onClick={saveAllPriorities}
              disabled={saving}
              className="px-4 py-2 rounded text-white disabled:opacity-50"
              style={{ backgroundColor: colors.brand.primary }}
            >
              {saving ? 'Saving All...' : 'Save All Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
