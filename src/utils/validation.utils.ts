// src/utils/validation.utils.ts
import { AUDIO_CONFIG } from '../constants/audio.constants';

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
  return emailRegex.test(email);
};

/**
 * Validate case number format (Kenyan court format)
 */
export const isValidCaseNumber = (caseNumber: string): boolean => {
  // Format: CC/YYYY/NNNN (e.g., HC/2024/001, CRIM/2024/123)
  const caseRegex = /^[A-Z]{2,4}\/\d{4}\/\d+$/;
  return caseRegex.test(caseNumber.toUpperCase());
};

/**
 * Validate audio file
 */
export const validateAudioFile = (file: File): { isValid: boolean; error?: string } => {
  // Check file size
  if (file.size > AUDIO_CONFIG.maxFileSizeMB * 1024 * 1024) {
    return {
      isValid: false,
      error: `File size must be less than ${formatFileSize(AUDIO_CONFIG.maxFileSizeMB * 1024 * 1024)}`,
    };
  }
  
  // Check file type by extension
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (!ext || !AUDIO_CONFIG.extensions.includes(ext)) {
    return {
      isValid: false,
      error: 'Please select a valid audio file (MP3, WAV, or AAC)',
    };
  }
  
  return { isValid: true };
};

/**
 * Format file size in bytes to human-readable format
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Validate password strength
 */
export const validatePassword = (password: string): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  if (!/(?=.*[a-z])/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/(?=.*[A-Z])/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/(?=.*\d)/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};
