// src/types/auth.types.ts
import type { User } from './user.types';

export type LoginCredentials = {
  email: string;
  password: string;
};

export type LoginResponse = {
  access_token: string;
  token_type: 'bearer' | 'Bearer';
  user: User;
};
