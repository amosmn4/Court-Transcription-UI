// src/hooks/useRealTimeUpdates.ts
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { transcriptKeys } from './useTranscripts';
import { sessionKeys } from './useSessions';

// WebSocket hook for real-time updates
export const useRealTimeUpdates = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    // Only connect in production or when explicitly enabled
    if (process.env.NODE_ENV !== 'production' && !process.env.REACT_APP_ENABLE_WEBSOCKET) {
      return;
    }

    const wsUrl = process.env.REACT_APP_WS_URL || 'ws://localhost:8000/ws';
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log('WebSocket connected');
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        
        switch (data.type) {
          case 'transcript_status_update':
            // Invalidate transcript queries when status changes
            queryClient.invalidateQueries({ 
              queryKey: transcriptKeys.detail(data.transcript_id) 
            });
            queryClient.invalidateQueries({ 
              queryKey: transcriptKeys.lists() 
            });
            break;
            
          case 'session_update':
            // Invalidate session queries when session is updated
            queryClient.invalidateQueries({ 
              queryKey: sessionKeys.detail(data.session_id) 
            });
            queryClient.invalidateQueries({ 
              queryKey: sessionKeys.lists() 
            });
            break;
            
          case 'new_transcript':
            // Invalidate lists when new transcript is created
            queryClient.invalidateQueries({ 
              queryKey: transcriptKeys.lists() 
            });
            queryClient.invalidateQueries({ 
              queryKey: transcriptKeys.stats() 
            });
            break;
            
          default:
            console.log('Unknown WebSocket message type:', data.type);
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      // Attempt to reconnect after 5 seconds
      setTimeout(() => {
        console.log('Attempting to reconnect WebSocket...');
        // This would need to be implemented with a proper reconnection strategy
      }, 5000);
    };

    return () => {
      ws.close();
    };
  }, [queryClient]);
};

