// src/hooks/usePolling.ts
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { sessionKeys } from './useSessions';
import { transcriptKeys } from './useTranscripts';

// Polling hook for processing status updates (alternative to WebSocket)
export const usePolling = (enabled: boolean = true, interval: number = 30000) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) return;

    const pollInterval = setInterval(() => {
      // Refetch processing transcripts
      queryClient.invalidateQueries({ 
        queryKey: transcriptKeys.lists() 
      });
      
      // Refetch stats
      queryClient.invalidateQueries({ 
        queryKey: transcriptKeys.stats() 
      });
      queryClient.invalidateQueries({ 
        queryKey: sessionKeys.stats() 
      });
    }, interval);

    return () => clearInterval(pollInterval);
  }, [queryClient, enabled, interval]);
};