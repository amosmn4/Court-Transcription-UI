export type UserRole = 'admin' | 'transcriber' | 'reviewer' | 'judge' | 'clerk' | 'lawyer';

export type User = {
  id: number;
  email: string;
  role: UserRole;
  name?: string;
  created_at: string;
};
