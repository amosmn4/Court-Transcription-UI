import { USER_ROLES, type UserRole } from '../constants/user.constants';
import type { User } from '../types/user.types';

export type LoginCredentials = { email: string; password: string };

export type LoginResponse = {
  access_token: string;
  token_type: 'Bearer';
  user: {
    id: number;          // ✅ number to match backend + FE types
    email: string;
    role: UserRole;
    created_at: string;
    name?: string;
  };
};

// Mock login for testing
export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        access_token: 'mock-token',
        token_type: 'Bearer',
        user: {
          id: 1,
          email: credentials.email,
          role: USER_ROLES.JUDGE,
          created_at: new Date().toISOString(),
          name: 'Hon. Smith',
        },
      });
    }, 400);
  });
}

export async function getCurrentUser(): Promise<User> {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        id: 1,
        email: 'judge.smith@court.ke',
        role: USER_ROLES.JUDGE,
        created_at: '2024-01-01T00:00:00Z',
        name: 'Hon. Smith',
      });
    }, 200);
  });
}

const authService = { login, getCurrentUser };
export default authService;
