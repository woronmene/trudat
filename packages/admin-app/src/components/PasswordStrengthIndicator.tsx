'use client';

import { useState, useEffect } from 'react';
import { validatePassword, getPasswordStrength } from '@/lib/password-validation';

interface PasswordStrengthIndicatorProps {
  password: string;
  showDetails?: boolean;
}

export function PasswordStrengthIndicator({ password, showDetails = true }: PasswordStrengthIndicatorProps) {
  const [validation, setValidation] = useState(validatePassword(password));
  const [strength, setStrength] = useState(getPasswordStrength(0));

  useEffect(() => {
    const result = validatePassword(password);
    setValidation(result);
    setStrength(getPasswordStrength(result.score));
  }, [password]);

  if (!password) {
    return null;
  }

  return (
    <div className="mt-2 space-y-2">
      {/* Strength Bar */}
      <div className="flex items-center space-x-2">
        <div className="flex-1 bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${
              strength.score < 30 ? 'bg-red-500' :
              strength.score < 50 ? 'bg-orange-500' :
              strength.score < 70 ? 'bg-yellow-500' :
              strength.score < 90 ? 'bg-blue-500' : 'bg-green-500'
            }`}
            style={{ width: `${strength.score}%` }}
          />
        </div>
        <span className={`text-sm font-medium ${strength.color}`}>
          {strength.label}
        </span>
        <span className="text-sm text-gray-500">
          {strength.score}/100
        </span>
      </div>

      {/* Requirements Checklist */}
      {showDetails && (
        <div className="space-y-1">
          <div className="text-sm font-medium text-gray-700">Password Requirements:</div>
          <div className="space-y-1 text-sm">
            <div className={`flex items-center space-x-2 ${
              password.length >= 12 ? 'text-green-600' : 'text-red-600'
            }`}>
              <span>{password.length >= 12 ? '✓' : '✗'}</span>
              <span>At least 12 characters</span>
            </div>
            <div className={`flex items-center space-x-2 ${
              /[A-Z]/.test(password) ? 'text-green-600' : 'text-red-600'
            }`}>
              <span>{/[A-Z]/.test(password) ? '✓' : '✗'}</span>
              <span>Uppercase letter</span>
            </div>
            <div className={`flex items-center space-x-2 ${
              /[a-z]/.test(password) ? 'text-green-600' : 'text-red-600'
            }`}>
              <span>{/[a-z]/.test(password) ? '✓' : '✗'}</span>
              <span>Lowercase letter</span>
            </div>
            <div className={`flex items-center space-x-2 ${
              /\d/.test(password) ? 'text-green-600' : 'text-red-600'
            }`}>
              <span>{/\d/.test(password) ? '✓' : '✗'}</span>
              <span>Number</span>
            </div>
            <div className={`flex items-center space-x-2 ${
              /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password) ? 'text-green-600' : 'text-red-600'
            }`}>
              <span>{/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password) ? '✓' : '✗'}</span>
              <span>Special character</span>
            </div>
          </div>
        </div>
      )}

      {/* Error Messages */}
      {validation.errors.length > 0 && (
        <div className="mt-2">
          <div className="text-sm font-medium text-red-600 mb-1">Issues:</div>
          <ul className="text-sm text-red-600 space-y-1">
            {validation.errors.map((error, index) => (
              <li key={index} className="flex items-start space-x-1">
                <span>•</span>
                <span>{error}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Suggestions */}
      {validation.suggestions.length > 0 && (
        <div className="mt-2">
          <div className="text-sm font-medium text-blue-600 mb-1">Suggestions:</div>
          <ul className="text-sm text-blue-600 space-y-1">
            {validation.suggestions.map((suggestion, index) => (
              <li key={index} className="flex items-start space-x-1">
                <span>•</span>
                <span>{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
