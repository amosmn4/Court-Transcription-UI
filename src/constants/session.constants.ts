export const SESSION_STATUS = {
  SCHEDULED: 'scheduled',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;

export const SESSION_STATUS_LABELS = {
  [SESSION_STATUS.SCHEDULED]: 'Scheduled',
  [SESSION_STATUS.IN_PROGRESS]: 'In Progress',
  [SESSION_STATUS.COMPLETED]: 'Completed',
  [SESSION_STATUS.CANCELLED]: 'Cancelled',
} as const;

export const SESSION_STATUS_COLORS = {
  [SESSION_STATUS.SCHEDULED]: 'bg-blue-100 text-blue-800',
  [SESSION_STATUS.IN_PROGRESS]: 'bg-yellow-100 text-yellow-800',
  [SESSION_STATUS.COMPLETED]: 'bg-green-100 text-green-800',
  [SESSION_STATUS.CANCELLED]: 'bg-red-100 text-red-800',
} as const;
