// src/hooks/useTranscripts.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { transcriptService, TranscriptListParams, UploadProgress } from '../services/transcript.service';

// Query Keys
export const transcriptKeys = {
  all: ['transcripts'] as const,
  lists: () => [...transcriptKeys.all, 'list'] as const,
  list: (params: TranscriptListParams) => [...transcriptKeys.lists(), params] as const,
  details: () => [...transcriptKeys.all, 'detail'] as const,
  detail: (id: number) => [...transcriptKeys.details(), id] as const,
  stats: () => [...transcriptKeys.all, 'stats'] as const,
  audioUrl: (id: number) => [...transcriptKeys.all, 'audio', id] as const,
  sessionTranscripts: (sessionId: string) => [...transcriptKeys.all, 'session', sessionId] as const,
};

export const useTranscripts = (params: TranscriptListParams = {}) => {
  return useQuery({
    queryKey: transcriptKeys.list(params),
    queryFn: () => transcriptService.getTranscripts(params),
    placeholderData: (data: any) => data,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useTranscript = (transcriptId: number) => {
  return useQuery({
    queryKey: transcriptKeys.detail(transcriptId),
    queryFn: () => transcriptService.getTranscript(transcriptId),
    enabled: !!transcriptId && transcriptId > 0,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useTranscriptStats = () => {
  return useQuery({
    queryKey: transcriptKeys.stats(),
    queryFn: () => transcriptService.getTranscriptStats(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const useAudioUrl = (transcriptId: number) => {
  return useQuery({
    queryKey: transcriptKeys.audioUrl(transcriptId),
    queryFn: () => transcriptService.getAudioUrl(transcriptId),
    enabled: !!transcriptId && transcriptId > 0,
    staleTime: 30 * 60 * 1000, // 30 minutes (before URL expires)
    gcTime: 35 * 60 * 1000, // 35 minutes
  });
};

export const useSessionTranscripts = (sessionId: string) => {
  return useQuery({
    queryKey: transcriptKeys.sessionTranscripts(sessionId),
    queryFn: () => transcriptService.getSessionTranscripts(sessionId),
    enabled: !!sessionId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useUploadAudio = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ 
      sessionId, 
      file, 
      onProgress 
    }: { 
      sessionId: string; 
      file: File; 
      onProgress?: (progress: UploadProgress) => void 
    }) => transcriptService.uploadAudio(sessionId, file, onProgress),
    onSuccess: (data, variables) => {
      // Invalidate transcript lists
      queryClient.invalidateQueries({ queryKey: transcriptKeys.lists() });
      queryClient.invalidateQueries({ queryKey: transcriptKeys.stats() });
      // Invalidate session transcripts
      queryClient.invalidateQueries({ queryKey: transcriptKeys.sessionTranscripts(variables.sessionId) });
    },
    onError: (error) => {
      console.error('Upload audio error:', error);
    },
  });
};

export const useUpdateSegment = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ transcriptId, segmentId, text }: { transcriptId: number; segmentId: number; text: string }) =>
      transcriptService.updateSegment(transcriptId, segmentId, text),
    onSuccess: (data, variables) => {
      // Update the transcript cache
      queryClient.invalidateQueries({ queryKey: transcriptKeys.detail(variables.transcriptId) });
    },
    onError: (error) => {
      console.error('Update segment error:', error);
    },
  });
};

export const useVerifyTranscript = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ transcriptId, notes }: { transcriptId: number; notes?: string }) =>
      transcriptService.verifyTranscript(transcriptId, notes),
    onSuccess: (data, variables) => {
      // Update the transcript cache
      queryClient.setQueryData(transcriptKeys.detail(variables.transcriptId), data);
      // Invalidate lists to refresh status
      queryClient.invalidateQueries({ queryKey: transcriptKeys.lists() });
      queryClient.invalidateQueries({ queryKey: transcriptKeys.stats() });
    },
    onError: (error) => {
      console.error('Verify transcript error:', error);
    },
  });
};

export const useDownloadTranscript = () => {
  return useMutation({
    mutationFn: ({ transcriptId, format }: { transcriptId: number; format?: 'txt' | 'pdf' | 'docx' }) =>
      transcriptService.downloadTranscript(transcriptId, format),
    onSuccess: (blob, variables) => {
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `transcript-${variables.transcriptId}.${variables.format || 'txt'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    },
    onError: (error) => {
      console.error('Download transcript error:', error);
    },
  });
};

export const useSearchTranscripts = () => {
  return useMutation({
    mutationFn: ({ query, filters }: { 
      query: string; 
      filters?: {
        session_id?: string;
        date_from?: string;
        date_to?: string;
        judge_id?: number;
      }
    }) => transcriptService.searchTranscripts(query, filters),
    onError: (error) => {
      console.error('Search transcripts error:', error);
    },
  });
};

