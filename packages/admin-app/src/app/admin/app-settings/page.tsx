'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

interface AppSettings {
  taglineOptions: string[];
  currentTagline: string;
  subtitleOptions: string[];
  currentSubtitle: string;
  taglineOptionsData: Array<{
    id: string;
    english: string;
    translations: Record<string, string>;
  }>;
  subtitleOptionsData: Array<{
    id: string;
    english: string;
    translations: Record<string, string>;
  }>;
}

export default function AppSettingsPage() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'tagline' | 'subtitle'>('tagline');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/admin/app-settings`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        const errorData = await response.json();
        console.error('API Error:', errorData);
        throw new Error(errorData.error || `Failed to fetch settings (${response.status})`);
      }
      const data = await response.json();
      setSettings(data);
    } catch (error) {
      console.error('Error fetching settings:', error);
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleTaglineChange = async (newTagline: string) => {
    if (!settings) return;
    
    setSaving(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/admin/app-settings`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ currentTagline: newTagline }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('API Error:', errorData);
        throw new Error(errorData.error || `Failed to update settings (${response.status})`);
      }
      
      const updatedSettings = await response.json();
      setSettings(updatedSettings);
      toast.success('Tagline updated successfully');
    } catch (error) {
      console.error('Error updating settings:', error);
      toast.error('Failed to update tagline');
    } finally {
      setSaving(false);
    }
  };

  const handleSubtitleChange = async (newSubtitle: string) => {
    if (!settings) return;
    
    setSaving(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/admin/app-settings`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ currentSubtitle: newSubtitle }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('API Error:', errorData);
        throw new Error(errorData.error || `Failed to update settings (${response.status})`);
      }
      
      const updatedSettings = await response.json();
      setSettings(updatedSettings);
      toast.success('Subtitle updated successfully');
    } catch (error) {
      console.error('Error updating settings:', error);
      toast.error('Failed to update subtitle');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '3rem', height: '3rem', border: '2px solid #4b5563', borderTop: '2px solid #3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem', color: 'white' }}>App Settings</h1>
      
      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem', backgroundColor: '#374151', padding: '0.25rem', borderRadius: '0.5rem' }}>
        <button
          onClick={() => setActiveTab('tagline')}
          style={{
            flex: 1,
            padding: '0.5rem 1rem',
            borderRadius: '0.375rem',
            fontWeight: '500',
            backgroundColor: activeTab === 'tagline' ? '#1f2937' : 'transparent',
            color: activeTab === 'tagline' ? 'white' : '#9ca3af',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          Taglines
        </button>
        <button
          onClick={() => setActiveTab('subtitle')}
          style={{
            flex: 1,
            padding: '0.5rem 1rem',
            borderRadius: '0.375rem',
            fontWeight: '500',
            backgroundColor: activeTab === 'subtitle' ? '#1f2937' : 'transparent',
            color: activeTab === 'subtitle' ? 'white' : '#9ca3af',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          Subtitles
        </button>
      </div>

      {/* Tagline Settings */}
      {activeTab === 'tagline' && (
        <div style={{ backgroundColor: '#374151', borderRadius: '0.5rem', padding: '1.5rem', border: '1px solid #4b5563' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>Tagline Settings</h2>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <p style={{ color: '#9ca3af', marginBottom: '0.5rem' }}>Current Tagline:</p>
            <p style={{ fontSize: '1.5rem', fontWeight: '500', color: 'white' }}>{settings?.currentTagline}</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p style={{ color: '#9ca3af' }}>Available Taglines:</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
              {settings?.taglineOptions.map((tagline, index) => (
                <button
                  key={index}
                  onClick={() => handleTaglineChange(tagline)}
                  disabled={saving || tagline === settings.currentTagline}
                  style={{
                    padding: '1rem',
                    borderRadius: '0.5rem',
                    border: tagline === settings.currentTagline ? '2px solid #3b82f6' : '1px solid #4b5563',
                    backgroundColor: tagline === settings.currentTagline ? '#1e40af' : '#374151',
                    color: tagline === settings.currentTagline ? 'white' : '#d1d5db',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    opacity: saving ? 0.5 : 1,
                    transition: 'all 0.2s ease',
                    textAlign: 'left',
                    width: '100%'
                  }}
                >
                  {tagline}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Subtitle Settings */}
      {activeTab === 'subtitle' && (
        <div style={{ backgroundColor: '#374151', borderRadius: '0.5rem', padding: '1.5rem', border: '1px solid #4b5563' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>Subtitle Settings</h2>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <p style={{ color: '#9ca3af', marginBottom: '0.5rem' }}>Current Subtitle:</p>
            <p style={{ fontSize: '1.5rem', fontWeight: '500', color: 'white' }}>{settings?.currentSubtitle}</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p style={{ color: '#9ca3af' }}>Available Subtitles:</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
              {settings?.subtitleOptions.map((subtitle, index) => (
                <button
                  key={index}
                  onClick={() => handleSubtitleChange(subtitle)}
                  disabled={saving || subtitle === settings.currentSubtitle}
                  style={{
                    padding: '1rem',
                    borderRadius: '0.5rem',
                    border: subtitle === settings.currentSubtitle ? '2px solid #3b82f6' : '1px solid #4b5563',
                    backgroundColor: subtitle === settings.currentSubtitle ? '#1e40af' : '#374151',
                    color: subtitle === settings.currentSubtitle ? 'white' : '#d1d5db',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    opacity: saving ? 0.5 : 1,
                    transition: 'all 0.2s ease',
                    textAlign: 'left',
                    width: '100%'
                  }}
                >
                  {subtitle}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Translation Preview */}
      {settings && (
        <div style={{ marginTop: '2rem', backgroundColor: '#374151', borderRadius: '0.5rem', padding: '1.5rem', border: '1px solid #4b5563' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>Translation Preview</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
            {['English', 'Spanish', 'French', 'German', 'Chinese', 'Italian', 'Portuguese', 'Russian', 'Japanese', 'Korean', 'Arabic', 'Hindi', 'Hebrew', 'Pidgin', 'Swahili'].map((lang) => {
              const currentTaglineData = settings.taglineOptionsData.find(option => option.english === settings.currentTagline);
              const currentSubtitleData = settings.subtitleOptionsData.find(option => option.english === settings.currentSubtitle);
              
              const tagline = currentTaglineData?.translations[lang] || settings.currentTagline;
              const subtitle = currentSubtitleData?.translations[lang] || settings.currentSubtitle;
              
              return (
                <div key={lang} style={{ padding: '0.75rem', border: '1px solid #4b5563', borderRadius: '0.5rem', backgroundColor: '#1f2937' }}>
                  <h4 style={{ fontWeight: '500', fontSize: '0.875rem', color: '#9ca3af', marginBottom: '0.5rem' }}>{lang}</h4>
                  <p style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.25rem', color: 'white' }}>{tagline}</p>
                  <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>{subtitle}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
} 
