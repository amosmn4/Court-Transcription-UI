// src/services/transcript.service.ts
import { apiClientService } from './api.client';
import { Transcript, TranscriptSegment } from '../types/transcript.types';
import { CourtSession } from '../types/session.types';
import { PaginatedResponse } from '../types/api.types';

export interface TranscriptListParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: 'processing' | 'completed' | 'verified' | 'failed';
  session_id?: string;
  judge_id?: number;
  date_from?: string;
  date_to?: string;
  sort_by?: 'created_at' | 'confidence_score' | 'duration';
  sort_order?: 'asc' | 'desc';
}

export interface TranscriptWithSession extends Transcript {
  session?: CourtSession;
  status: 'processing' | 'completed' | 'verified' | 'failed';
}

export interface TranscriptDetail extends TranscriptWithSession {
  audio_url?: string;
  download_url?: string;
  verification_status: {
    is_verified: boolean;
    verified_by?: string;
    verified_at?: string;
    verification_notes?: string;
  };
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface UploadResponse {
  transcript_id: number;
  filename: string;
  status: 'processing' | 'completed' | 'failed';
  message?: string;
}

class TranscriptService {
  /**
   * Get paginated list of transcripts with filtering
   */
  async getTranscripts(
    params: TranscriptListParams = {}
  ): Promise<PaginatedResponse<TranscriptWithSession>> {
    const queryParams = new URLSearchParams();

    // Pagination
    if (typeof params.page === 'number') queryParams.append('page', String(params.page));
    if (typeof params.per_page === 'number') queryParams.append('per_page', String(params.per_page));

    // Filters
    if (params.search) queryParams.append('search', params.search);
    if (params.status) queryParams.append('status', params.status);
    if (params.session_id) queryParams.append('session_id', params.session_id);
    if (typeof params.judge_id === 'number') queryParams.append('judge_id', String(params.judge_id));
    if (params.date_from) queryParams.append('date_from', params.date_from);
    if (params.date_to) queryParams.append('date_to', params.date_to);

    // Sorting
    if (params.sort_by) queryParams.append('sort_by', params.sort_by);
    if (params.sort_order) queryParams.append('sort_order', params.sort_order);

    const url = `/transcripts${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

    try {
      return await apiClientService.get<PaginatedResponse<TranscriptWithSession>>(url);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch transcripts');
    }
  }

  /**
   * Get single transcript with full details
   */
  async getTranscript(transcriptId: number): Promise<TranscriptDetail> {
    try {
      return await apiClientService.get<TranscriptDetail>(`/transcripts/${transcriptId}`);
    } catch (error: any) {
      if (error.response?.status === 404) throw new Error('Transcript not found');
      throw new Error(error.response?.data?.message || 'Failed to fetch transcript details');
    }
  }

  /**
   * Upload audio file for transcription
   * NOTE: backend route uses /transcriptions/upload (matches your FastAPI router prefix)
   */
  async uploadAudio(
    sessionId: string,
    file: File,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadResponse> {
    try {
      const res = await apiClientService.uploadFile<UploadResponse>(
        '/transcriptions/upload',
        file,
        (percentage: number) => {
          if (onProgress) {
            onProgress({
              loaded: (file.size * percentage) / 100,
              total: file.size,
              percentage,
            });
          }
        },
        { session_id: sessionId }
      );
      return res;
    } catch (error: any) {
      if (error.response?.status === 413) {
        throw new Error('File size too large. Please upload a smaller file.');
      }
      if (error.response?.status === 415) {
        throw new Error('Unsupported file type. Please upload MP3, WAV, M4A, or MP4 files.');
      }
      throw new Error(error.response?.data?.message || 'Failed to upload audio file');
    }
  }

  /**
   * Get signed URL for audio playback
   */
  async getAudioUrl(
    transcriptId: number
  ): Promise<{ audio_url: string; expires_in: number }> {
    try {
      return await apiClientService.get<{ audio_url: string; expires_in: number }>(
        `/transcripts/${transcriptId}/audio`
      );
    } catch (error: any) {
      if (error.response?.status === 404) throw new Error('Audio file not found');
      throw new Error(error.response?.data?.message || 'Failed to get audio URL');
    }
  }

  /**
   * Update transcript segment (for editing)
   */
  async updateSegment(
    transcriptId: number,
    segmentId: number,
    newText: string
  ): Promise<TranscriptSegment> {
    try {
      return await apiClientService.put<TranscriptSegment>(
        `/transcripts/${transcriptId}/segments/${segmentId}`,
        { text: newText }
      );
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error('Transcript or segment not found');
      }
      if (error.response?.status === 403) {
        throw new Error('You do not have permission to edit this transcript');
      }
      throw new Error(error.response?.data?.message || 'Failed to update segment');
    }
  }

  /**
   * Verify transcript (judge action)
   */
  async verifyTranscript(
    transcriptId: number,
    notes?: string
  ): Promise<TranscriptDetail> {
    try {
      return await apiClientService.post<TranscriptDetail>(
        `/transcripts/${transcriptId}/verify`,
        { verification_notes: notes }
      );
    } catch (error: any) {
      if (error.response?.status === 404) throw new Error('Transcript not found');
      if (error.response?.status === 403)
        throw new Error('You do not have permission to verify this transcript');
      if (error.response?.status === 409) throw new Error('Transcript is already verified');
      throw new Error(error.response?.data?.message || 'Failed to verify transcript');
    }
  }

  /**
   * Unverify transcript (judge action)
   */
  async unverifyTranscript(
    transcriptId: number,
    reason?: string
  ): Promise<TranscriptDetail> {
    try {
      return await apiClientService.post<TranscriptDetail>(
        `/transcripts/${transcriptId}/unverify`,
        { reason }
      );
    } catch (error: any) {
      if (error.response?.status === 404) throw new Error('Transcript not found');
      if (error.response?.status === 403)
        throw new Error('You do not have permission to unverify this transcript');
      throw new Error(error.response?.data?.message || 'Failed to unverify transcript');
    }
  }

  /**
   * Download transcript in various formats
   */
  async downloadTranscript(
    transcriptId: number,
    format: 'txt' | 'pdf' | 'docx' = 'txt'
  ): Promise<Blob> {
    try {
      // `get<T>` accepts an optional config; cast responseType for TS
      return await apiClientService.get<Blob>(
        `/transcripts/${transcriptId}/download?format=${format}`,
        { responseType: 'blob' as any }
      );
    } catch (error: any) {
      if (error.response?.status === 404) throw new Error('Transcript not found');
      if (error.response?.status === 403)
        throw new Error('You do not have permission to download this transcript');
      throw new Error(error.response?.data?.message || 'Failed to download transcript');
    }
  }

  /**
   * Get transcript processing status
   */
  async getProcessingStatus(
    transcriptId: number
  ): Promise<{
    status: 'processing' | 'completed' | 'failed';
    progress?: number;
    error_message?: string;
    estimated_completion?: string;
  }> {
    try {
      return await apiClientService.get<{
        status: 'processing' | 'completed' | 'failed';
        progress?: number;
        error_message?: string;
        estimated_completion?: string;
      }>(`/transcripts/${transcriptId}/status`);
    } catch (error: any) {
      if (error.response?.status === 404) throw new Error('Transcript not found');
      throw new Error(error.response?.data?.message || 'Failed to get processing status');
    }
  }

  /**
   * Get transcript statistics
   */
  async getTranscriptStats(): Promise<{
    total: number;
    processing: number;
    completed: number;
    verified: number;
    failed: number;
    total_duration: number;
    average_confidence: number;
  }> {
    try {
      return await apiClientService.get<{
        total: number;
        processing: number;
        completed: number;
        verified: number;
        failed: number;
        total_duration: number;
        average_confidence: number;
      }>('/transcripts/stats');
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch transcript statistics');
    }
  }

  /**
   * Search within transcript content
   */
  async searchTranscripts(
    query: string,
    filters?: {
      session_id?: string;
      date_from?: string;
      date_to?: string;
      judge_id?: number;
    }
  ): Promise<{
    results: Array<{
      transcript_id: number;
      session_id: string;
      case_number: string;
      matches: Array<{
        segment_id: number;
        text: string;
        start_time: number;
        highlighted_text: string;
      }>;
    }>;
    total_matches: number;
  }> {
    try {
      const queryParams = new URLSearchParams({ q: query });

      if (filters?.session_id) queryParams.append('session_id', filters.session_id);
      if (filters?.date_from) queryParams.append('date_from', filters.date_from);
      if (filters?.date_to) queryParams.append('date_to', filters.date_to);
      if (typeof filters?.judge_id === 'number') {
        queryParams.append('judge_id', String(filters.judge_id));
      }

      return await apiClientService.get<{
        results: Array<{
          transcript_id: number;
          session_id: string;
          case_number: string;
          matches: Array<{
            segment_id: number;
            text: string;
            start_time: number;
            highlighted_text: string;
          }>;
        }>;
        total_matches: number;
      }>(`/transcripts/search?${queryParams.toString()}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to search transcripts');
    }
  }

  /**
   * Get transcripts for a specific session
   */
  async getSessionTranscripts(sessionId: string): Promise<TranscriptWithSession[]> {
    try {
      return await apiClientService.get<TranscriptWithSession[]>(
        `/sessions/${sessionId}/transcripts`
      );
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to fetch session transcripts');
    }
  }

  /**
   * Retry failed transcription
   */
  async retryTranscription(transcriptId: number): Promise<UploadResponse> {
    try {
      return await apiClientService.post<UploadResponse>(
        `/transcripts/${transcriptId}/retry`,
        {}
      );
    } catch (error: any) {
      if (error.response?.status === 404) throw new Error('Transcript not found');
      if (error.response?.status === 409)
        throw new Error('Transcript is not in a failed state');
      throw new Error(error.response?.data?.message || 'Failed to retry transcription');
    }
  }
}

export const transcriptService = new TranscriptService();
