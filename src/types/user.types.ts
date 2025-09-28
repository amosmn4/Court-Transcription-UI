export type UserRole = 'admin' | 'transcriber' | 'reviewer' | 'judge' | 'clerk' | 'lawyer';

export type User = {
  id: number;
  email: string;
  role: UserRole;
  name?: string;
  created_at: string;
};

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  user: User;
  token_type?: string; // Optional, in case the backend doesn't always return it
}
