// src/hooks/useSessions.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sessionService, SessionListParams, CreateSessionData } from '../services/session.service';
import { getErrorMessage } from '../utils/error.utils';

// Query Keys
export const sessionKeys = {
  all: ['sessions'] as const,
  lists: () => [...sessionKeys.all, 'list'] as const,
  list: (params: SessionListParams) => [...sessionKeys.lists(), params] as const,
  details: () => [...sessionKeys.all, 'detail'] as const,
  detail: (id: string) => [...sessionKeys.details(), id] as const,
  stats: () => [...sessionKeys.all, 'stats'] as const,
  judges: () => ['judges'] as const,
  myAssigned: () => [...sessionKeys.all, 'assigned'] as const,
};

// Custom hooks for sessions
export const useSessions = (params: SessionListParams = {}) => {
  return useQuery({
    queryKey: sessionKeys.list(params),
    queryFn: () => sessionService.getSessions(params),
    placeholderData: (prev) => prev,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useSession = (sessionId: string) => {
  return useQuery({
    queryKey: sessionKeys.detail(sessionId),
    queryFn: () => sessionService.getSession(sessionId),
    enabled: !!sessionId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useSessionStats = () => {
  return useQuery({
    queryKey: sessionKeys.stats(),
    queryFn: () => sessionService.getSessionStats(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const useJudges = () => {
  return useQuery({
    queryKey: sessionKeys.judges(),
    queryFn: () => sessionService.getJudges(),
    staleTime: 30 * 60 * 1000, // 30 minutes
  });
};

export const useMyAssignedSessions = () => {
  return useQuery({
    queryKey: sessionKeys.myAssigned(),
    queryFn: () => sessionService.getMyAssignedSessions(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useCreateSession = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateSessionData) => sessionService.createSession(data),
    onSuccess: () => {
      // Invalidate and refetch sessions list
      queryClient.invalidateQueries({ queryKey: sessionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: sessionKeys.stats() });
    },
    onError: (error) => {
      console.error('Create session error:', error);
    },
  });
};

export const useUpdateSession = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ sessionId, data }: { sessionId: string; data: Partial<CreateSessionData> }) =>
      sessionService.updateSession(sessionId, data),
    onSuccess: (data, variables) => {
      // Update the session cache
      queryClient.setQueryData(sessionKeys.detail(variables.sessionId), data);
      // Invalidate lists to refresh
      queryClient.invalidateQueries({ queryKey: sessionKeys.lists() });
    },
    onError: (error) => {
      console.error('Update session error:', error);
    },
  });
};

export const useDeleteSession = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (sessionId: string) => sessionService.deleteSession(sessionId),
    onSuccess: (data, sessionId) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: sessionKeys.detail(sessionId) });
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: sessionKeys.lists() });
      queryClient.invalidateQueries({ queryKey: sessionKeys.stats() });
    },
    onError: (error) => {
      console.error('Delete session error:', error);
    },
  });
};

