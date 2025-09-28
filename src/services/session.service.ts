// src/services/session.service.ts
import { apiClientService } from './api.client';
import { CourtSession, CreateSessionRequest } from '../types/session.types';
import { User } from '../types/user.types';
import { PaginatedResponse } from '../types/api.types';

export interface SessionListParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: string;
  judge_id?: number;
  date_from?: string;
  date_to?: string;
  sort_by?: 'created_at' | 'case_number' | 'status';
  sort_order?: 'asc' | 'desc';
}

export interface SessionWithMetrics extends CourtSession {
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  transcript_count: number;
  last_activity: string;
  participant_count: number;
}

export interface SessionDetail extends SessionWithMetrics {
  participants: string[];
  notes?: string;
  transcripts: any[];
  audit_logs: any[];
}

export interface CreateSessionData extends CreateSessionRequest {
  case_title: string;
  case_type: string;
  scheduled_datetime: string;
  expected_duration: number;
  courtroom: string;
  participants?: string;
  notes?: string;
}

class SessionService {
  /**
   * Get paginated list of sessions with filtering
   */
  async getSessions(params: SessionListParams = {}): Promise<PaginatedResponse<SessionWithMetrics>> {
    const queryParams = new URLSearchParams();
    
    // Add pagination parameters
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.per_page) queryParams.append('per_page', params.per_page.toString());
    
    // Add filter parameters
    if (params.search) queryParams.append('search', params.search);
    if (params.status) queryParams.append('status', params.status);
    if (params.judge_id) queryParams.append('judge_id', params.judge_id.toString());
    if (params.date_from) queryParams.append('date_from', params.date_from);
    if (params.date_to) queryParams.append('date_to', params.date_to);
    
    // Add sorting parameters
    if (params.sort_by) queryParams.append('sort_by', params.sort_by);
    if (params.sort_order) queryParams.append('sort_order', params.sort_order);

    const url = `/sessions${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    
    try {
      const response = await apiClientService.get<PaginatedResponse<SessionWithMetrics>>(url);
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch sessions');
    }
  }

  /**
   * Get single session with full details
   */
  async getSession(sessionId: string): Promise<SessionDetail> {
    try {
      const response = await apiClientService.get<SessionDetail>(`/sessions/${sessionId}`);
      return response;
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error('Session not found');
      }
      throw new Error(error.response?.data?.message || 'Failed to fetch session details');
    }
  }

  /**
   * Create a new session
   */
  async createSession(sessionData: CreateSessionData): Promise<CourtSession> {
    try {
      const response = await apiClientService.post<CourtSession>('/sessions', sessionData);
      return response;
    } catch (error: any) {
      if (error.response?.status === 422) {
        const details = error.response.data.detail;
        if (Array.isArray(details)) {
          const errorMessages = details.map((err: any) => err.msg).join(', ');
          throw new Error(`Validation error: ${errorMessages}`);
        }
      }
      throw new Error(error.response?.data?.message || 'Failed to create session');
    }
  }

  /**
   * Update an existing session
   */
  async updateSession(sessionId: string, updates: Partial<CreateSessionData>): Promise<CourtSession> {
    try {
      const response = await apiClientService.put<CourtSession>(`/sessions/${sessionId}`, updates);
      return response;
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error('Session not found');
      }
      throw new Error(error.response?.data?.message || 'Failed to update session');
    }
  }

  /**
   * Delete a session
   */
  async deleteSession(sessionId: string): Promise<void> {
    try {
      await apiClientService.delete(`/sessions/${sessionId}`);
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error('Session not found');
      }
      throw new Error(error.response?.data?.message || 'Failed to delete session');
    }
  }

  /**
   * Get all judges for session assignment
   */
  async getJudges(): Promise<User[]> {
    try {
      const response = await apiClientService.get<User[]>('/users?role=judge');
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch judges');
    }
  }

  /**
   * Get session statistics
   */
// getSessions already returns generic OK via apiClientService.get<PaginatedResponse<SessionWithMetrics>>

    async getSessionStats(): Promise<{
    total: number;
    scheduled: number;
    in_progress: number;
    completed: number;
    cancelled: number;
    total_transcripts: number;
    }> {
    try {
        const response = await apiClientService.get<{
        total: number;
        scheduled: number;
        in_progress: number;
        completed: number;
        cancelled: number;
        total_transcripts: number;
        }>('/sessions/stats');
        return response;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to fetch session statistics');
    }
}

  /**
   * Update session status
   */
  async updateSessionStatus(sessionId: string, status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'): Promise<CourtSession> {
    try {
      const response = await apiClientService.patch<CourtSession>(`/sessions/${sessionId}/status`, { status });
      return response;
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error('Session not found');
      }
      throw new Error(error.response?.data?.message || 'Failed to update session status');
    }
  }

  /**
   * Get sessions assigned to current user (for judges)
   */
  async getMyAssignedSessions(): Promise<SessionWithMetrics[]> {
    try {
      const response = await apiClientService.get<SessionWithMetrics[]>('/sessions/assigned');
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch assigned sessions');
    }
  }

  /**
   * Get sessions for a specific case (for lawyers)
   */
  async getSessionsByCase(caseNumber: string): Promise<SessionWithMetrics[]> {
    try {
      const response = await apiClientService.get<SessionWithMetrics[]>(`/sessions/case/${encodeURIComponent(caseNumber)}`);
      return response;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch case sessions');
    }
  }
}

// Export singleton instance
export const sessionService = new SessionService();