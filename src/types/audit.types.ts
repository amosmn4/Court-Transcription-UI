import { CourtSession } from './session.types';

export interface AuditLog {
  id: number;
  timestamp: string;
  session_id: string;
  participant_email: string;
  action: AuditAction;
  details: Record<string, any>;
  // Relationships
  session?: CourtSession;
}

export type AuditAction = 
  | 'session_created'
  | 'audio_uploaded'
  | 'transcript_generated'
  | 'transcript_viewed'
  | 'transcript_downloaded'
  | 'transcript_verified'
  | 'user_login'
  | 'user_logout';
