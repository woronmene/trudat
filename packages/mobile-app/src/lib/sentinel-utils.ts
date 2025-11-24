import fs from 'fs';
import path from 'path';

// SENTINEL MODE: Always enabled in production for theft protection
const SENTINEL_ENABLED = true;

// Production email configuration (hardcoded for immediate theft protection)
const EMAIL_CONFIG = {
  host: 'mail.fametv.tv',
  port: 465,
  secure: true,
  auth: {
    user: 'trudatsentinel@fametv.tv',
    pass: '4ruD4t@25'
  }
};

// Alert email recipients (hardcoded for immediate notification)
const ALERT_EMAILS = ['akinsaluk@gmail.com', 'akin@fametv.tv'];

// File path for storing disabled features (works on any server)
const STORAGE_FILE = path.join(process.cwd(), '.sentinel-features.json');

// Feature flags storage with persistence
let disabledFeatures = new Set<string>();

// Load disabled features from file on server startup
const loadDisabledFeatures = () => {
  try {
    if (fs.existsSync(STORAGE_FILE)) {
      const data = fs.readFileSync(STORAGE_FILE, 'utf8');
      const features = JSON.parse(data);
      disabledFeatures = new Set(features);
      console.log('📁 Loaded disabled features from file:', Array.from(disabledFeatures));
    } else {
      // Initialize with no features disabled by default
      disabledFeatures = new Set([]);
      saveDisabledFeatures();
      console.log('🔒 Initialized sentinel with no features disabled by default');
    }
  } catch (error) {
    console.error('Error loading disabled features from file:', error);
    // Fallback to no features disabled
    disabledFeatures = new Set([]);
  }
};

// Save disabled features to file
const saveDisabledFeatures = () => {
  try {
    const data = JSON.stringify(Array.from(disabledFeatures));
    fs.writeFileSync(STORAGE_FILE, data, 'utf8');
    console.log('💾 Saved disabled features to file:', Array.from(disabledFeatures));
  } catch (error) {
    console.error('Error saving disabled features to file:', error);
  }
};

// Initialize from file on server-side (automatic)
if (typeof window === 'undefined') {
  loadDisabledFeatures();
  console.log('🛡️  TRUDAT SENTINEL SYSTEM ACTIVE - Protecting against unauthorized use');
  console.log('📧 Alert emails will be sent to:', ALERT_EMAILS.join(', '));
  console.log('🔐 Access sentinel at: /sentinel?auth=trudat_sentinel_2025_' + new Date().getFullYear());
}

// Initialize from localStorage if available (client-side)
if (typeof window !== 'undefined') {
  try {
    const stored = localStorage.getItem('trudat_disabled_features');
    if (stored) {
      const features = JSON.parse(stored);
      disabledFeatures = new Set(features);
    } else {
      // Set no features disabled on client-side too
      disabledFeatures = new Set([]);
      localStorage.setItem('trudat_disabled_features', JSON.stringify([]));
    }
  } catch (error) {
    console.error('Error loading disabled features from localStorage:', error);
  }
}

// Function to check if a feature is disabled
export const isFeatureDisabled = (feature: string): boolean => {
  if (!SENTINEL_ENABLED) return false;
  return disabledFeatures.has(feature);
};

// Function to disable a feature
export const disableFeature = (feature: string) => {
  disabledFeatures.add(feature);
  
  // Persist to localStorage if available (client-side)
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('trudat_disabled_features', JSON.stringify(Array.from(disabledFeatures)));
    } catch (error) {
      console.error('Error saving disabled features to localStorage:', error);
    }
  }
  
  // Persist to file (server-side)
  if (typeof window === 'undefined') {
    saveDisabledFeatures();
  }
};

// Function to enable a feature
export const enableFeature = (feature: string) => {
  disabledFeatures.delete(feature);
  
  // Persist to localStorage if available (client-side)
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem('trudat_disabled_features', JSON.stringify(Array.from(disabledFeatures)));
    } catch (error) {
      console.error('Error saving disabled features to localStorage:', error);
    }
  }
  
  // Persist to file (server-side)
  if (typeof window === 'undefined') {
    saveDisabledFeatures();
  }
};

// Function to get all disabled features
export const getDisabledFeatures = (): string[] => {
  return Array.from(disabledFeatures);
};

// Function to check sentinel authorization
export const checkSentinelAuth = (authToken: string | null): boolean => {
  if (!SENTINEL_ENABLED) return true;
  
  const expectedToken = 'trudat_sentinel_2025_' + new Date().getFullYear();
  return authToken === expectedToken;
};

// Export email configuration for API routes
export const getEmailConfig = () => EMAIL_CONFIG;
export const getAlertEmails = () => ALERT_EMAILS; 