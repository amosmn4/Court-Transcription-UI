export const APP_CONFIG = {
  NAME: 'Court Transcription System',
  VERSION: '1.0.0',
  API_BASE_URL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000',
  API_TIMEOUT: parseInt(process.env.REACT_APP_API_TIMEOUT || '10000'),
} as const;
