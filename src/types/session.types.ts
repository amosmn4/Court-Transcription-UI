import { User } from './user.types';
import { Transcript } from './transcript.types';
import { AuditLog } from './audit.types';

export interface CourtSession {
  session_id: string;
  case_number: string;
  judge_id: number;
  created_at: string;
  // Relationships
  judge?: User;
  transcripts?: Transcript[];
  logs?: AuditLog[];
}

export interface CreateSessionRequest {
  case_number: string;
  judge_id: number;
}

export type SessionStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
