import React from "react";
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Detects if WhatsApp is installed on the device
 * @returns boolean indicating if WhatsApp is installed
 */
export function isWhatsAppInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  
  // Check if the device is mobile
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  if (!isMobile) return false;
  
  // Try to open WhatsApp URL scheme
  const whatsappUrl = 'whatsapp://send';
  const link = document.createElement('a');
  link.href = whatsappUrl;
  
  // If the link can be opened, WhatsApp is likely installed
  return link.protocol === 'whatsapp:';
}

/**
 * Determines if a user needs phone verification
 * @param user The user object
 * @param isPhoneChange Whether this is a phone number change
 * @returns boolean indicating if verification is needed
 */
export function needsPhoneVerification(user: any, isPhoneChange: boolean = false): boolean {
  // Always verify on phone number changes
  if (isPhoneChange) return true;
  
  // Verify if user doesn't exist or doesn't have a phone number
  if (!user || !user.phoneNumber) return true;
  
  // Verify on first login (no emailVerified date)
  if (!user.emailVerified) return true;
  
  return false;
}

export function generateVerificationCode(): string {
  // Generate a 6-digit code
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  return code;
}

export function getDefaultAvatarUrl(name: string): string {
  // Get the first letter of each word in the name
  const initials = name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  // Use DiceBear's API to generate a consistent avatar based on initials
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(initials)}&backgroundColor=4a90e2&textColor=ffffff`;
}

export function shuffle<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Makes usernames clickable in comment text
 * @param text - The comment text
 * @param onUsernameClick - Callback function when a username is clicked
 * @param enabled - Whether the feature is enabled
 * @returns Array of text and clickable username elements
 */
export function makeUsernamesClickable(
  text: string, 
  onUsernameClick: (username: string) => void,
  enabled: boolean = false
): (string | JSX.Element)[] {
  if (!enabled) {
    return [text];
  }

  // Regex to match usernames (alphanumeric characters, underscores, hyphens)
  const usernameRegex = /@(\w+)/g;
  const parts: (string | JSX.Element)[] = [];
  let lastIndex = 0;
  let match;

  while ((match = usernameRegex.exec(text)) !== null) {
    // Add text before the username
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    // Add clickable username
    const username = match[1];
    parts.push(
      <button
        key={`username-${match.index}`}
        onClick={() => onUsernameClick(username)}
        className="text-blue-400 hover:text-blue-300 underline cursor-pointer font-medium"
      >
        @{username}
      </button>
    );

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : [text];
} 
