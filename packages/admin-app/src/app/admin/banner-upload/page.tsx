"use client";
import { useState } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

export default function BannerUploadPage() {
  const { admin, loading: authLoading } = useAdminAuth();
  
  const allowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'ContentAdmin';
  
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>('Banners appear on: Web (Homepage, Search, Testimonials) and Mobile (Home, Search, Testimonials). Recommended size: 728 × 90 (same 728:90 aspect ratio). Max file size: 5MB.');
  
  if (authLoading) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: '#9ca3af' }}>Loading...</div>
      </div>
    );
  }

  if (!admin) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Access Denied</h1>
        <p style={{ color: '#9ca3af' }}>Please log in to access this page.</p>
      </div>
    );
  }

  if (!allowed) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>Forbidden</h1>
        <p style={{ color: '#9ca3af', marginTop: '0.5rem' }}>ContentAdmin, SuperAdmin, or OwnerAdmin required.</p>
      </div>
    );
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    setUploading(true);
    try {
      setErrorMsg(null);
      // Validate aspect ratio ~ 728:90 and size <= 5MB before simulating upload
      const REQUIRED_ASPECT = 728 / 90; // ~8.0889
      const TOLERANCE = 0.08; // ~±8% tolerance

      const fileArray = Array.from(files);
      const acceptedNames: string[] = [];

      for (const file of fileArray) {
        if (file.size > 5 * 1024 * 1024) {
          setErrorMsg('One or more files exceed the 5MB limit.');
          continue;
        }

        const isImage = file.type.startsWith('image/');
        if (!isImage) {
          setErrorMsg('Only image files are allowed.');
          continue;
        }

        const url = URL.createObjectURL(file);
        const img = new Image();
        const validated: boolean = await new Promise((resolve) => {
          img.onload = () => {
            const aspect = img.width / img.height;
            const withinTolerance = Math.abs(aspect - REQUIRED_ASPECT) / REQUIRED_ASPECT <= TOLERANCE;
            resolve(withinTolerance);
          };
          img.onerror = () => resolve(false);
          img.src = url;
        }) as boolean;
        URL.revokeObjectURL(url);

        if (!validated) {
          setErrorMsg('Banner must be 728×90 or the same 728:90 aspect ratio.');
          continue;
        }

        acceptedNames.push(file.name);
      }

      if (acceptedNames.length === 0) {
        setUploading(false);
        return;
      }

      // Simulate file upload - replace with actual upload logic or presign flow
      await new Promise(resolve => setTimeout(resolve, 1200));
      setUploadedFiles(prev => [...prev, ...acceptedNames]);
    } catch (error) {
      console.error('Upload failed:', error);
      setErrorMsg('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Banner Upload</h1>
      <div style={{ backgroundColor: '#374151', padding: '1rem', borderRadius: '0.5rem', border: '1px solid #4b5563', marginBottom: '1rem' }}>
        <p style={{ color: '#d1d5db', margin: 0 }}>
          {infoMsg}
        </p>
      </div>
      
      <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>Upload Banner Images</h2>
        <p style={{ color: '#9ca3af', marginBottom: '1.5rem' }}>
          Upload banner images for the platform. Supported formats: JPG, PNG, GIF, WEBP. Max size: 5MB per file. Required aspect ratio: 728:90.
        </p>
        
        <div style={{ 
          border: '2px dashed #6b7280', 
          borderRadius: '0.5rem', 
          padding: '2rem', 
          textAlign: 'center',
          backgroundColor: '#4b5563',
          marginBottom: '1rem'
        }}>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileUpload}
            disabled={uploading}
            style={{ display: 'none' }}
            id="banner-upload"
          />
          <label 
            htmlFor="banner-upload"
            style={{
              display: 'inline-block',
              padding: '0.75rem 1.5rem',
              backgroundColor: uploading ? '#6b7280' : '#3b82f6',
              color: 'white',
              borderRadius: '0.375rem',
              cursor: uploading ? 'not-allowed' : 'pointer',
              fontSize: '1rem',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
          >
            {uploading ? 'Uploading...' : 'Choose Banner Files'}
          </label>
          <p style={{ color: '#9ca3af', fontSize: '0.875rem', marginTop: '0.5rem' }}>
            Click to select multiple banner images
          </p>
          {errorMsg && (
            <p style={{ color: '#fda4af', fontSize: '0.875rem', marginTop: '0.5rem' }}>
              {errorMsg}
            </p>
          )}
        </div>
      </div>

      {uploadedFiles.length > 0 && (
        <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>Uploaded Files</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
            {uploadedFiles.map((filename, index) => (
              <div key={index} style={{ 
                backgroundColor: '#4b5563', 
                padding: '1rem', 
                borderRadius: '0.375rem',
                border: '1px solid #6b7280'
              }}>
                <div style={{ fontSize: '0.875rem', color: 'white', marginBottom: '0.5rem' }}>
                  {filename}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button style={{
                    padding: '0.25rem 0.5rem',
                    fontSize: '0.75rem',
                    backgroundColor: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.25rem',
                    cursor: 'pointer'
                  }}>
                    Preview
                  </button>
                  <button style={{
                    padding: '0.25rem 0.5rem',
                    fontSize: '0.75rem',
                    backgroundColor: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.25rem',
                    cursor: 'pointer'
                  }}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
