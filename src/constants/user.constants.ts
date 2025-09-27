// Roles (keep values lowercase to match your existing data)
export const USER_ROLES = {
  ADMIN: 'admin',
  TRANSCRIBER: 'transcriber',
  REVIEWER: 'reviewer',
  JUDGE: 'judge',
  CLERK: 'clerk',
  LAWYER: 'lawyer',
} as const;

export type UserRole = typeof USER_ROLES[keyof typeof USER_ROLES];

export const DEFAULT_USER_ROLE: UserRole = USER_ROLES.TRANSCRIBER;

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Admin',
  transcriber: 'Transcriber',
  reviewer: 'Reviewer',
  judge: 'Judge',
  clerk: 'Clerk',
  lawyer: 'Lawyer',
};

export const USER_PERMISSIONS: Record<UserRole, string[]> = {
  admin: ['*'],
  transcriber: ['audio:upload', 'transcript:edit'],
  reviewer: ['transcript:review'],
  judge: ['case:view', 'transcript:view'],
  clerk: ['session:create', 'case:view', 'transcript:view'],
  lawyer: ['case:view', 'transcript:view'],
};
