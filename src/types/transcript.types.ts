import { CourtSession } from './session.types';

export interface Transcript {
  id: number;
  session_id: string;
  transcript_json: TranscriptData;
  audio_hash: string;
  created_at: string;
  // Relationships
  session?: CourtSession;
}

export interface TranscriptData {
  segments: TranscriptSegment[];
  duration: number;
  language: string;
  confidence_score: number;
}

export interface TranscriptSegment {
  id: number;
  start_time: number;    // seconds
  end_time: number;      // seconds
  text: string;
  speaker?: string;      // speaker identification
  confidence: number;    // 0-1 confidence score
}

export interface AudioUploadRequest {
  session_id: string;
  file: File;
}

export interface AudioUploadResponse {
  filename: string;
  status: 'processing' | 'completed' | 'failed';
  transcript_id?: number;
}

export type TranscriptStatus = 'processing' | 'completed' | 'failed' | 'verified';
