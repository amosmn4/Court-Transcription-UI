// src/types/api.types.ts
export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

export interface ApiError {
  message: string;
  status?: number;
  details?: unknown;
}

// ✅ add this:
export type PaginatedResponse<T> = {
  items: T[];
  total: number;         // total items across all pages
  page: number;          // current page (1-based)
  per_page: number;      // page size
  total_pages: number;   // total number of pages
};