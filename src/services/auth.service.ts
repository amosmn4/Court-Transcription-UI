// src/services/auth.service.ts
import { apiClientService } from './api.client';
import type { LoginCredentials, LoginResponse } from '../types/auth.types';
import type { User } from '../types/user.types';

class AuthService {
  /**
   * Login using OAuth2PasswordRequestForm-style form fields.
   * If the backend returns only a token, we follow up with /auth/me.
   */
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      const data = await apiClientService.postForm<any>('/auth/login', {
        username: credentials.email,
        password: credentials.password,
      });

      // Case 1: token + user in same payload
      if (data?.user && data?.access_token) {
        apiClientService.setAuthToken(data.access_token); // set for subsequent requests
        return {
          access_token: data.access_token,
          token_type: (data.token_type || 'bearer') as LoginResponse['token_type'],
          user: data.user as User,
        };
      }

      // Case 2: token only → fetch /auth/me
      if (data?.access_token) {
        apiClientService.setAuthToken(data.access_token);
        const me = await apiClientService.get<User>('/auth/me');
        return {
          access_token: data.access_token,
          token_type: (data.token_type || 'bearer') as LoginResponse['token_type'],
          user: me,
        };
      }

      throw new Error('Invalid response format from server');
    } catch (error: any) {
      if (error.response?.status === 401) throw new Error('Invalid email or password');
      if (error.response?.status === 422) {
        const details = error.response.data?.detail;
        if (Array.isArray(details)) {
          throw new Error(`Validation error: ${details.map((d: any) => d.msg).join(', ')}`);
        }
      }
      throw new Error(error.response?.data?.message || error.response?.data?.detail || 'Login failed');
    }
  }

  /** Fetch the current authenticated user */
  async getCurrentUser(): Promise<User> {
    try {
      return await apiClientService.get<User>('/auth/me');
    } catch (error: any) {
      if (error.response?.status === 401) throw new Error('Authentication required');
      throw new Error(error.response?.data?.message || error.response?.data?.detail || 'Failed to get user info');
    }
  }

  /** Logout (best-effort server call) and clear client token */
  async logout(): Promise<void> {
    try {
      await apiClientService.post('/auth/logout', {});
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      apiClientService.setAuthToken(undefined);
    }
  }

  /** Refresh token (if implemented) */
  async refreshToken(): Promise<string> {
    try {
      const data = await apiClientService.post<{ access_token: string }>('/auth/refresh', {});
      return data.access_token;
    } catch (error: any) {
      if (error.response?.status === 401) throw new Error('Session expired. Please log in again.');
      throw new Error(error.response?.data?.message || error.response?.data?.detail || 'Token refresh failed');
    }
  }

  /** Optional: register user */
  async register(userData: { email: string; password: string; role: 'judge' | 'clerk' | 'lawyer' }): Promise<User> {
    try {
      return await apiClientService.post<User>('/auth/register', userData);
    } catch (error: any) {
      if (error.response?.status === 409) throw new Error('User with this email already exists');
      if (error.response?.status === 422) {
        const details = error.response.data?.detail;
        if (Array.isArray(details)) {
          throw new Error(`Validation error: ${details.map((d: any) => d.msg).join(', ')}`);
        }
      }
      throw new Error(error.response?.data?.message || error.response?.data?.detail || 'Registration failed');
    }
  }

  /** Change password */
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      await apiClientService.post('/auth/change-password', {
        current_password: currentPassword,
        new_password: newPassword,
      });
    } catch (error: any) {
      if (error.response?.status === 401) throw new Error('Current password is incorrect');
      if (error.response?.status === 422) {
        const details = error.response.data?.detail;
        if (Array.isArray(details)) {
          throw new Error(`Validation error: ${details.map((d: any) => d.msg).join(', ')}`);
        }
      }
      throw new Error(error.response?.data?.message || error.response?.data?.detail || 'Failed to change password');
    }
  }

  /** Request password reset */
  async requestPasswordReset(email: string): Promise<void> {
    try {
      await apiClientService.post('/auth/password-reset-request', { email });
    } catch (error: any) {
      if (error.response?.status === 404) throw new Error('No account found with this email address');
      throw new Error(error.response?.data?.message || error.response?.data?.detail || 'Failed to request password reset');
    }
  }

  /** Reset password with token */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      await apiClientService.post('/auth/password-reset', { token, new_password: newPassword });
    } catch (error: any) {
      if (error.response?.status === 400) throw new Error('Invalid or expired reset token');
      throw new Error(error.response?.data?.message || error.response?.data?.detail || 'Failed to reset password');
    }
  }

  /** Verify email */
  async verifyEmail(token: string): Promise<void> {
    try {
      await apiClientService.post('/auth/verify-email', { token });
    } catch (error: any) {
      if (error.response?.status === 400) throw new Error('Invalid or expired verification token');
      throw new Error(error.response?.data?.message || error.response?.data?.detail || 'Failed to verify email');
    }
  }
}

export const authService = new AuthService();
