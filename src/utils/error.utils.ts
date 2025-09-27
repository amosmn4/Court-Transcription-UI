// src/utils/error.utils.ts
import type { ApiError } from '../types/api.types';

/**
 * Extract error message from different error types
 */
export const getErrorMessage = (error: any): string => {
  if (typeof error === 'string') {
    return error;
  }
  
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  
  if (error?.message) {
    return error.message;
  }
  
  return 'An unexpected error occurred';
};

/**
 * Create standardized API error
 */
export const createApiError = (message: string, status: number = 500): ApiError => {
  return {
    message,
    status,
  };
};

/**
 * Log error for debugging
 */
export const logError = (error: any, context?: string): void => {
  if (process.env.NODE_ENV === 'development') {
    console.error(`${context ? `[${context}] ` : ''}Error:`, error);
  }
};