'use client';

import { useState, useEffect } from 'react';
import { FiSave, FiDollarSign } from 'react-icons/fi';

interface AdPricing {
  currency: string;
  cpm: {
    homepage: number;
    search: number;
    testimonials: number;
  };
}

export default function AdPricingPage() {
  const [pricing, setPricing] = useState<AdPricing>({
    currency: 'USD',
    cpm: { homepage: 5, search: 4, testimonials: 3 }
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchPricing();
  }, []);

  const fetchPricing = async () => {
    try {
      const response = await fetch('/api/admin/platform/ad-pricing');
      if (response.ok) {
        const data = await response.json();
        setPricing(data);
      }
    } catch (error) {
      console.error('Failed to fetch pricing:', error);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    
    try {
      const response = await fetch('/api/admin/platform/ad-pricing', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pricing)
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Ad pricing updated successfully!' });
      } else {
        setMessage({ type: 'error', text: 'Failed to update ad pricing' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update ad pricing' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
          <FiDollarSign size={24} />
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>Ad Pricing Management</h1>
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

        <div style={{
          backgroundColor: '#374151',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          border: '1px solid #4b5563'
        }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>
            CPM Pricing (Cost Per 1000 Impressions)
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#d1d5db' }}>Currency</label>
              <select
                value={pricing.currency}
                onChange={(e) => setPricing(prev => ({ ...prev, currency: e.target.value }))}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  backgroundColor: '#1f2937',
                  border: '1px solid #4b5563',
                  borderRadius: '0.5rem',
                  color: 'white'
                }}
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="CAD">CAD</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#d1d5db' }}>Homepage CPM</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={pricing.cpm.homepage}
                onChange={(e) => setPricing(prev => ({ 
                  ...prev, 
                  cpm: { ...prev.cpm, homepage: parseFloat(e.target.value) || 0 }
                }))}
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
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#d1d5db' }}>Search Page CPM</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={pricing.cpm.search}
                onChange={(e) => setPricing(prev => ({ 
                  ...prev, 
                  cpm: { ...prev.cpm, search: parseFloat(e.target.value) || 0 }
                }))}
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
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#d1d5db' }}>Testimonials CPM</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={pricing.cpm.testimonials}
                onChange={(e) => setPricing(prev => ({ 
                  ...prev, 
                  cpm: { ...prev.cpm, testimonials: parseFloat(e.target.value) || 0 }
                }))}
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

          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#1f2937', 
            borderRadius: '0.5rem', 
            border: '1px solid #4b5563',
            marginBottom: '1.5rem'
          }}>
            <h4 style={{ color: 'white', marginBottom: '0.5rem' }}>Pricing Strategy</h4>
            <p style={{ color: '#d1d5db', fontSize: '0.875rem', lineHeight: '1.5' }}>
              Homepage typically has the highest value due to maximum visibility. 
              Search page has targeted traffic. Testimonials page has engaged users reading reviews.
              Adjust pricing based on demand and inventory availability.
            </p>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              backgroundColor: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: saving ? 'not-allowed' : 'pointer',
              opacity: saving ? 0.6 : 1,
              fontWeight: '500'
            }}
          >
            <FiSave size={16} />
            {saving ? 'Saving...' : 'Save Pricing'}
          </button>
        </div>
      </div>
    </div>
  );
}
