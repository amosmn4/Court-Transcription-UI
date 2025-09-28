// src/services/api.client.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

class ApiClientService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.REACT_APP_API_URL || '/api',
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // ===== Auth header helpers =====
  setAuthToken(token?: string) {
    if (token) {
      this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete this.client.defaults.headers.common['Authorization'];
    }
  }

  /** Read current Authorization header (if any) */
  getAuthHeader(): string | undefined {
    return this.client.defaults.headers.common['Authorization'] as string | undefined;
  }

  /** Set a raw Authorization header value (or clear it) */
  setAuthHeaderRaw(value?: string) {
    if (value) {
      this.client.defaults.headers.common['Authorization'] = value;
    } else {
      delete this.client.defaults.headers.common['Authorization'];
    }
  }

  // ===== Core HTTP helpers =====
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const res: AxiosResponse<T> = await this.client.get(url, config);
    return res.data;
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const res: AxiosResponse<T> = await this.client.post(url, data, config);
    return res.data;
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const res: AxiosResponse<T> = await this.client.put(url, data, config);
    return res.data;
  }

  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const res: AxiosResponse<T> = await this.client.patch(url, data, config);
    return res.data;
  }

  async delete(url: string, config?: AxiosRequestConfig): Promise<void> {
    await this.client.delete(url, config);
  }

  // ===== x-www-form-urlencoded (for /auth/login with OAuth2PasswordRequestForm) =====
  async postForm<T>(url: string, data: Record<string, string>): Promise<T> {
    const form = new URLSearchParams();
    Object.entries(data).forEach(([k, v]) => form.append(k, v));
    const res: AxiosResponse<T> = await this.client.post(url, form, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    return res.data;
  }

  // ===== File upload with progress =====
  async uploadFile<T>(
    url: string,
    file: File,
    onProgress?: (percentage: number) => void,
    extraFields?: Record<string, any>
  ): Promise<T> {
    const form = new FormData();
    form.append('file', file);
    if (extraFields) {
      Object.entries(extraFields).forEach(([k, v]) => form.append(k, String(v)));
    }

    const res: AxiosResponse<T> = await this.client.post(url, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (evt) => {
        if (evt.total && onProgress) {
          onProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      },
    });

    return res.data;
  }
}

export const apiClientService = new ApiClientService();
