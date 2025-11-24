'use client';

import { useState, useEffect } from 'react';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import Link from 'next/link';

export default function AdminSettings() {
  const { admin, loading: authLoading } = useAdminAuth();
  const isAllowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin';
  const [showStarRating, setShowStarRating] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    
    if (!admin) {
      setLoading(false);
      return;
    }
    
    if (!isAllowed) {
      setLoading(false);
      return;
    }

    const fetchSettings = async () => {
      try {
        const response = await fetch('/api/admin/settings', {
          credentials: 'include'
        });
        const data = await response.json();
        setShowStarRating(data.showStarRating);
      } catch (error) {
        console.error('Error fetching settings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, [authLoading, admin, isAllowed]);

  const handleToggleStarRating = async (checked: boolean) => {
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ showStarRating: checked }),
      });

      if (response.ok) {
        setShowStarRating(checked);
      }
    } catch (error) {
      console.error('Error updating settings:', error);
    }
  };

  if (authLoading || loading) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: '#9ca3af' }}>Loading...</div>
      </div>
    );
  }

  if (!admin) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Admin Settings</h1>
        <p style={{ color: '#9ca3af' }}>Please log in to access this page.</p>
      </div>
    );
  }

  if (!isAllowed) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>Forbidden</h1>
        <p style={{ color: '#9ca3af', marginTop: '0.5rem' }}>Only OwnerAdmin and SuperAdmin can access System Settings.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Admin Settings</h1>

      {/* Star Rating Toggle */}
      <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', padding: '1rem 0' }}>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '500', color: 'white', marginBottom: '0.25rem' }}>Star Rating Display</h3>
            <p style={{ fontSize: '0.875rem', color: '#9ca3af', marginBottom: '0.5rem' }}>
              Star Ratings adjust poll listing and highlights. Fallback uses basic scoring.
            </p>
            <div style={{ 
              padding: '0.5rem', 
              backgroundColor: '#1f2937', 
              borderRadius: '0.375rem', 
              border: '1px solid #374151',
              fontSize: '0.75rem',
              color: '#d1d5db'
            }}>
              <strong>Current Status:</strong> {showStarRating ? 'Enabled' : 'Disabled'} - 
              {showStarRating 
                ? ' Star ratings are visible on poll cards and affect sorting' 
                : ' Basic scoring is used instead of star ratings'
              }
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {/* Enhanced Radix Switch with better visibility */}
            <div style={{ 
              padding: '8px', 
              backgroundColor: showStarRating ? '#1f2937' : '#374151', 
              borderRadius: '9999px', 
              border: `2px solid ${showStarRating ? '#3b82f6' : '#6b7280'}`,
              transition: 'all 0.2s ease'
            }}>
              <input
                type="checkbox"
                checked={showStarRating}
                onChange={(e) => handleToggleStarRating(e.target.checked)}
                style={{
                  width: '20px',
                  height: '20px',
                  transform: 'scale(1.1)'
                }}
              />
            </div>
            {/* Accessible fallback checkbox with better styling */}
            <label style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem', 
              color: '#d1d5db', 
              fontSize: '0.875rem',
              cursor: 'pointer',
              padding: '0.25rem 0.5rem',
              borderRadius: '0.25rem',
              backgroundColor: '#4b5563',
              border: '1px solid #6b7280'
            }}>
              <input
                type="checkbox"
                checked={showStarRating}
                onChange={(e) => handleToggleStarRating(e.target.checked)}
                style={{ 
                  width: 18, 
                  height: 18,
                  accentColor: '#3b82f6',
                  cursor: 'pointer'
                }}
              />
              Fallback
            </label>
          </div>
        </div>
      </div>

      {/* Theme Settings */}
      <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '500', color: 'white', marginBottom: '0.25rem' }}>Theme Settings</h3>
            <p style={{ fontSize: '0.875rem', color: '#9ca3af', marginBottom: '0.5rem' }}>
              Admin panel theme configuration. Dark theme is optimized for admin workflows.
            </p>
            <div style={{ 
              padding: '0.5rem', 
              backgroundColor: '#1f2937', 
              borderRadius: '0.375rem', 
              border: '1px solid #374151',
              fontSize: '0.75rem',
              color: '#d1d5db'
            }}>
              <strong>Current Theme:</strong> Dark Mode (Default) - Optimized for admin panel with reduced eye strain and better focus
            </div>
          </div>
          <div style={{ 
            padding: '0.5rem 1rem', 
            backgroundColor: '#1f2937', 
            borderRadius: '0.375rem', 
            border: '1px solid #4b5563',
            color: '#22c55e',
            fontSize: '0.875rem',
            fontWeight: '500'
          }}>
            🌙 Dark Theme Active
          </div>
        </div>
      </div>

      {/* Languages management */}
      <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1rem' }}>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '500', color: 'white', marginBottom: '0.25rem' }}>Enabled Languages</h3>
            <p style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Manage which languages are available across the platform.</p>
          </div>
          <Link href="/admin/settings/languages" style={{ backgroundColor: '#2563eb', color: 'white', padding: '0.5rem 0.75rem', borderRadius: 6, textDecoration: 'none' }}>
            Open Languages
          </Link>
        </div>
      </div>
    </div>
  );
} 
