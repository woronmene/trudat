/**
 * Password Validation and Security
 * 
 * This file handles strong password requirements and validation
 * for admin accounts.
 */

export interface PasswordValidationResult {
  isValid: boolean;
  score: number; // 0-100
  errors: string[];
  suggestions: string[];
}

export interface PasswordStrength {
  score: number;
  label: string;
  color: string;
}

/**
 * Strong password requirements for admin accounts
 */
export const PASSWORD_REQUIREMENTS = {
  minLength: 12,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
  maxConsecutiveChars: 3,
  forbiddenPatterns: [
    /password/i,
    /admin/i,
    /trudat/i,
    /123456/i,
    /qwerty/i,
    /abc123/i,
  ],
};

/**
 * Validate password strength
 */
export function validatePassword(password: string): PasswordValidationResult {
  const errors: string[] = [];
  const suggestions: string[] = [];
  let score = 0;

  // Length check
  if (password.length < PASSWORD_REQUIREMENTS.minLength) {
    errors.push(`Password must be at least ${PASSWORD_REQUIREMENTS.minLength} characters long`);
  } else {
    score += 20;
  }

  // Character type checks
  if (PASSWORD_REQUIREMENTS.requireUppercase && !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  } else {
    score += 15;
  }

  if (PASSWORD_REQUIREMENTS.requireLowercase && !/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  } else {
    score += 15;
  }

  if (PASSWORD_REQUIREMENTS.requireNumbers && !/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  } else {
    score += 15;
  }

  if (PASSWORD_REQUIREMENTS.requireSpecialChars && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push('Password must contain at least one special character');
  } else {
    score += 15;
  }

  // Consecutive character check
  if (hasConsecutiveChars(password, PASSWORD_REQUIREMENTS.maxConsecutiveChars)) {
    errors.push(`Password cannot have more than ${PASSWORD_REQUIREMENTS.maxConsecutiveChars} consecutive identical characters`);
  } else {
    score += 10;
  }

  // Forbidden patterns check
  for (const pattern of PASSWORD_REQUIREMENTS.forbiddenPatterns) {
    if (pattern.test(password)) {
      errors.push('Password contains forbidden patterns');
      break;
    }
  }

  if (errors.length === 0) {
    score += 10;
  }

  // Additional scoring based on complexity
  if (password.length >= 16) score += 5;
  if (password.length >= 20) score += 5;
  if (/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/.test(password)) {
    score += 10;
  }

  // Generate suggestions
  if (password.length < 16) {
    suggestions.push('Use a longer password (16+ characters recommended)');
  }
  if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/.test(password)) {
    suggestions.push('Include a mix of uppercase, lowercase, numbers, and special characters');
  }
  if (!hasRandomPattern(password)) {
    suggestions.push('Avoid predictable patterns and common words');
  }

  return {
    isValid: errors.length === 0,
    score: Math.min(score, 100),
    errors,
    suggestions,
  };
}

/**
 * Check for consecutive identical characters
 */
function hasConsecutiveChars(password: string, maxConsecutive: number): boolean {
  let consecutiveCount = 1;
  for (let i = 1; i < password.length; i++) {
    if (password[i] === password[i - 1]) {
      consecutiveCount++;
      if (consecutiveCount > maxConsecutive) {
        return true;
      }
    } else {
      consecutiveCount = 1;
    }
  }
  return false;
}

/**
 * Check if password has random pattern (not predictable)
 */
function hasRandomPattern(password: string): boolean {
  // Check for keyboard patterns
  const keyboardPatterns = [
    'qwerty', 'asdfgh', 'zxcvbn',
    '123456', 'abcdef', '654321',
  ];
  
  const lowerPassword = password.toLowerCase();
  for (const pattern of keyboardPatterns) {
    if (lowerPassword.includes(pattern)) {
      return false;
    }
  }
  
  return true;
}

/**
 * Get password strength label and color
 */
export function getPasswordStrength(score: number): PasswordStrength {
  if (score < 30) {
    return { score, label: 'Very Weak', color: 'text-red-600' };
  } else if (score < 50) {
    return { score, label: 'Weak', color: 'text-orange-600' };
  } else if (score < 70) {
    return { score, label: 'Fair', color: 'text-yellow-600' };
  } else if (score < 90) {
    return { score, label: 'Good', color: 'text-blue-600' };
  } else {
    return { score, label: 'Strong', color: 'text-green-600' };
  }
}

/**
 * Generate a secure random password
 */
export function generateSecurePassword(length: number = 16): string {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const special = '!@#$%^&*()_+-=[]{}|;:,.<>?';
  
  const allChars = uppercase + lowercase + numbers + special;
  let password = '';
  
  // Ensure at least one character from each category
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += special[Math.floor(Math.random() * special.length)];
  
  // Fill the rest randomly
  for (let i = 4; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }
  
  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
}

/**
 * Check if password is strong enough for admin accounts
 */
export function isStrongPassword(password: string): boolean {
  const validation = validatePassword(password);
  return validation.isValid && validation.score >= 70;
}
