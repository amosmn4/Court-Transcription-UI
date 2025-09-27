// src/utils/auth.utils.ts
import { USER_ROLES } from '../constants/user.constants';

/** Union of your role values, derived from USER_ROLES */
export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

/** Simple permission map – tweak as needed */
const USER_PERMISSIONS: Record<UserRole, string[]> = {
  [USER_ROLES.JUDGE]: ['view_sessions', 'create_sessions', 'view_transcripts'],
  [USER_ROLES.CLERK]: ['view_sessions', 'view_transcripts'],
  [USER_ROLES.ADMIN]: ['view_sessions', 'create_sessions', 'view_transcripts', 'manage_users'],
  [USER_ROLES.TRANSCRIBER]: ['view_sessions', 'create_transcripts'],
  [USER_ROLES.REVIEWER]: ['view_transcripts', 'review_transcripts'],
  [USER_ROLES.LAWYER]: ['view_sessions', 'view_transcripts'],
  // add other roles here if you have them
};

export function hasPermission(userRole: UserRole, permission: string): boolean {
  const rolePermissions = USER_PERMISSIONS[userRole] || [];
  return rolePermissions.includes(permission);
}

// Auth token helpers (keep yours if already defined)
export const getAuthToken = (): string | null => localStorage.getItem('auth_token');
export const setAuthToken = (token: string): void => localStorage.setItem('auth_token', token);
export const removeAuthToken = (): void => localStorage.removeItem('auth_token');

// (optional) re-export roles so callers can import from one place
export { USER_ROLES };
