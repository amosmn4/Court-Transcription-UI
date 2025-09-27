export const TRANSCRIPT_STATUS = {
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  VERIFIED: 'verified',
} as const;

export const TRANSCRIPT_STATUS_LABELS = {
  [TRANSCRIPT_STATUS.PROCESSING]: 'Processing',
  [TRANSCRIPT_STATUS.COMPLETED]: 'Completed',
  [TRANSCRIPT_STATUS.FAILED]: 'Failed',
  [TRANSCRIPT_STATUS.VERIFIED]: 'Verified',
} as const;

export const TRANSCRIPT_STATUS_COLORS = {
  [TRANSCRIPT_STATUS.PROCESSING]: 'bg-yellow-100 text-yellow-800',
  [TRANSCRIPT_STATUS.COMPLETED]: 'bg-blue-100 text-blue-800',
  [TRANSCRIPT_STATUS.FAILED]: 'bg-red-100 text-red-800',
  [TRANSCRIPT_STATUS.VERIFIED]: 'bg-green-100 text-green-800',
} as const;
