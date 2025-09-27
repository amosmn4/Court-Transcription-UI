// src/pages/transcripts/TranscriptDetailPage.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeftIcon,
  ShieldCheckIcon,
  DocumentTextIcon,
  CalendarIcon,
  UserIcon,
} from '@heroicons/react/24/outline';
import { TranscriptViewer } from '../../components/transcripts/TranscriptViewer';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Alert } from '../../components/common/Alert';
import { useAuth } from '../../contexts/AuthContext';
import { Transcript, TranscriptData } from '../../types/transcript.types';
import { CourtSession } from '../../types/session.types';
import { formatDate } from '../../utils/format.utils';
import { hasPermission } from '../../utils/auth.utils';
import { ROUTES } from '../../constants/routes.constants';

const TranscriptDetailPage: React.FC = () => {
  const { transcriptId } = useParams<{ transcriptId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [transcript, setTranscript] = useState<Transcript | null>(null);
  const [session, setSession] = useState<CourtSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  // Load transcript data
  useEffect(() => {
    if (transcriptId) {
      loadTranscript(transcriptId);
    }
  }, [transcriptId]);

  // Mock function to load transcript (replace with real API call)
  const loadTranscript = async (id: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock transcript data
      const mockTranscriptData: TranscriptData = {
        segments: [
          {
            id: 1,
            start_time: 0,
            end_time: 5.2,
            text: "Your Honor, may it please the court. I appear for the plaintiff in this matter.",
            speaker: "Counsel for Plaintiff",
            confidence: 0.95,
          },
          {
            id: 2,
            start_time: 5.5,
            end_time: 8.8,
            text: "Thank you, counsel. Please proceed with your opening statement.",
            speaker: "Judge",
            confidence: 0.98,
          },
          {
            id: 3,
            start_time: 9.0,
            end_time: 15.3,
            text: "Thank you, Your Honor. Ladies and gentlemen of the jury, this case is about breach of contract and the damages that resulted from the defendant's failure to perform.",
            speaker: "Counsel for Plaintiff",
            confidence: 0.92,
          },
          {
            id: 4,
            start_time: 15.8,
            end_time: 20.1,
            text: "Objection, Your Honor. Counsel is stating conclusions not in evidence.",
            speaker: "Counsel for Defendant",
            confidence: 0.89,
          },
          {
            id: 5,
            start_time: 20.3,
            end_time: 22.5,
            text: "Overruled. Counsel may continue with the opening statement.",
            speaker: "Judge",
            confidence: 0.96,
          },
          {
            id: 6,
            start_time: 23.0,
            end_time: 28.7,
            text: "As I was saying, the evidence will show that on March 15th, 2023, the parties entered into a written agreement.",
            speaker: "Counsel for Plaintiff",
            confidence: 0.94,
          },
        ],
        duration: 1847, // ~30 minutes
        language: "English",
        confidence_score: 0.94,
      };

      const mockTranscript: Transcript = {
        id: parseInt(id),
        session_id: 'SES-2024-001',
        transcript_json: mockTranscriptData,
        audio_hash: 'sha256:abc123def456...',
        created_at: '2024-01-15T10:30:00Z',
      };

      const mockSession: CourtSession = {
        session_id: 'SES-2024-001',
        case_number: 'HC/2024/001',
        judge_id: 1,
        created_at: '2024-01-15T10:00:00Z',
        judge: {
          id: 1,
          name: 'Hon. Smith',
          email: 'judge.smith@court.ke',
          role: 'judge',
          created_at: '2024-01-01T00:00:00Z',
        },
      };

      setTranscript(mockTranscript);
      setSession(mockSession);
      
      // Mock audio URL (in real app, this would be fetched from backend)
      setAudioUrl('/api/audio/sample-court-audio.mp3');
      
    } catch (err) {
      setError('Failed to load transcript');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle transcript verification
  const handleVerify = async () => {
    if (!transcript || !user) return;

    setIsVerifying(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update transcript status (in real app, this would update the backend)
      alert('Transcript verified successfully!');
      
    } catch (err) {
      setError('Failed to verify transcript');
    } finally {
      setIsVerifying(false);
    }
  };

  // Handle transcript edit
  const handleEdit = async (segmentId: number, newText: string) => {
    if (!transcript) return;

    try {
      // Update the segment in the transcript
      const updatedSegments = transcript.transcript_json.segments.map(segment =>
        segment.id === segmentId ? { ...segment, text: newText } : segment
      );

      setTranscript({
        ...transcript,
        transcript_json: {
          ...transcript.transcript_json,
          segments: updatedSegments,
        },
      });

      // In real app, save to backend
      console.log('Segment updated:', { segmentId, newText });
      
    } catch (err) {
      setError('Failed to save edit');
    }
  };

  // Handle download
  const handleDownload = () => {
    if (!transcript || !session) return;

    // Generate downloadable transcript
    const transcriptText = transcript.transcript_json.segments
      .map(segment => `[${formatTime(segment.start_time)}] ${segment.speaker || 'Speaker'}: ${segment.text}`)
      .join('\n\n');

    const fullTranscript = `
COURT TRANSCRIPT
================

Case Number: ${session.case_number}
Session ID: ${session.session_id}
Date: ${formatDate(session.created_at, 'PPP')}
Judge: ${session.judge?.email || 'Not specified'}

Duration: ${formatTime(transcript.transcript_json.duration)}
Language: ${transcript.transcript_json.language}
Overall Confidence: ${Math.round(transcript.transcript_json.confidence_score * 100)}%

PROCEEDINGS
===========

${transcriptText}

---
This transcript was generated automatically and ${transcript ? 'has been verified' : 'requires verification'}.
Audio Hash: ${transcript.audio_hash}
Generated: ${formatDate(transcript.created_at, 'PPPp')}
    `;

    // Create and download file
    const blob = new Blob([fullTranscript], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcript-${session.case_number}-${formatDate(session.created_at, 'yyyy-MM-dd')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Format time helper
  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Check permissions
  const canEdit = user && hasPermission(user.role, 'verify_transcripts');
  const canVerify = user && hasPermission(user.role, 'verify_transcripts');

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading transcript..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Button
          variant="ghost"
          onClick={() => navigate(ROUTES.TRANSCRIPTS)}
          className="flex items-center"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Back to Transcripts
        </Button>
        <Alert type="error" title="Error Loading Transcript" message={error} />
      </div>
    );
  }

  if (!transcript || !session) {
    return (
      <div className="space-y-6">
        <Button
          variant="ghost"
          onClick={() => navigate(ROUTES.TRANSCRIPTS)}
          className="flex items-center"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Back to Transcripts
        </Button>
        <Alert type="error" title="Transcript Not Found" message="The requested transcript could not be found." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            onClick={() => navigate(ROUTES.TRANSCRIPTS)}
            className="flex items-center"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Back to Transcripts
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Court Transcript
            </h1>
            <p className="text-gray-600">
              Case {session.case_number} - Session {session.session_id}
            </p>
          </div>
        </div>
      </div>

      {/* Session Information */}
      <Card title="Session Information">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="flex items-center space-x-3">
            <DocumentTextIcon className="h-8 w-8 text-court-blue" />
            <div>
              <p className="text-sm font-medium text-gray-900">Case Number</p>
              <p className="text-sm text-gray-600">{session.case_number}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <CalendarIcon className="h-8 w-8 text-court-blue" />
            <div>
              <p className="text-sm font-medium text-gray-900">Session Date</p>
              <p className="text-sm text-gray-600">{formatDate(session.created_at, 'PPP')}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <UserIcon className="h-8 w-8 text-court-blue" />
            <div>
              <p className="text-sm font-medium text-gray-900">Presiding Judge</p>
              <p className="text-sm text-gray-600">{session.judge?.email || 'Not specified'}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <ShieldCheckIcon className="h-8 w-8 text-court-blue" />
            <div>
              <p className="text-sm font-medium text-gray-900">Verification Status</p>
              <p className="text-sm text-gray-600">
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                  Pending Review
                </span>
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Transcript Viewer */}
      <TranscriptViewer
        transcript={transcript.transcript_json}
        audioUrl={audioUrl ?? undefined} 
        isVerified={false}
        canEdit={canEdit ?? undefined}
        onVerify={canVerify ? handleVerify : undefined}
        onEdit={canEdit ? handleEdit : undefined}
        onDownload={handleDownload}
      />

      {/* Verification Actions */}
      {canVerify && (
        <Card title="Verification Actions">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-1">
                Transcript Verification
              </h3>
              <p className="text-sm text-gray-600">
                Review the transcript for accuracy and verify when complete.
              </p>
            </div>
            <Button
              onClick={handleVerify}
              loading={isVerifying}
              disabled={isVerifying}
            >
              <ShieldCheckIcon className="h-5 w-5 mr-2" />
              {isVerifying ? 'Verifying...' : 'Verify Transcript'}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default TranscriptDetailPage;