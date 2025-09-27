export const VALIDATION_RULES = {
  EMAIL: {
    required: 'Email is required',
    pattern: {
      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
      message: 'Please enter a valid email address',
    },
  },
  PASSWORD: {
    required: 'Password is required',
    minLength: {
      value: 8,
      message: 'Password must be at least 8 characters long',
    },
  },
  CASE_NUMBER: {
    required: 'Case number is required',
    pattern: {
      value: /^[A-Z]{2,3}\/\d{4}\/\d+$/,
      message: 'Case number format: CC/YYYY/NNNN (e.g., HC/2024/001)',
    },
  },
  SESSION_ID: {
    required: 'Session ID is required',
  },
} as const;
