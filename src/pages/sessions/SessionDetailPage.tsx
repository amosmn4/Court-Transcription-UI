// src/pages/sessions/SessionDetailPage.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeftIcon,
  CalendarIcon,
  UserIcon,
  DocumentTextIcon,
  MicrophoneIcon,
  ClockIcon,
  CheckCircleIcon,
  PlusIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Alert } from '../../components/common/Alert';
import { useAuth } from '../../contexts/AuthContext';
import { CourtSession } from '../../types/session.types';
import { Transcript } from '../../types/transcript.types';
import { AuditLog } from '../../types/audit.types';
import { formatDate, formatDuration } from '../../utils/format.utils';
import { hasPermission } from '../../utils/auth.utils';
import { ROUTES, buildRoute } from '../../constants/routes.constants';
import { SESSION_STATUS_COLORS } from '../../constants/session.constants';
import { TRANSCRIPT_STATUS_COLORS } from '../../constants/transcript.constants';
import { clsx } from 'clsx';

interface SessionWithDetails extends CourtSession {
  transcripts: Transcript[];
  auditLogs: AuditLog[];
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  participants: string[];
  notes?: string;
}

const SessionDetailPage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [session, setSession] = useState<SessionWithDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'transcripts' | 'activity'>('overview');

  // Load session data
  useEffect(() => {
    if (sessionId) {
      loadSession(sessionId);
    }
  }, [sessionId]);

  // Mock function to load session (replace with real API call)
  const loadSession = async (id: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock session data with related information
      const mockSession: SessionWithDetails = {
        session_id: id,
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
        status: 'completed',
        participants: [
          'john.doe@lawyer.ke (Plaintiff Counsel)',
          'jane.smith@law.ke (Defendant Counsel)',
          'court.clerk@court.ke (Court Clerk)',
        ],
        notes: 'Contract dispute case. Both parties present with legal representation.',
        transcripts: [
          {
            id: 1,
            session_id: id,
            transcript_json: {
              segments: [],
              duration: 1847,
              language: 'English',
              confidence_score: 0.94,
            },
            audio_hash: 'sha256:abc123...',
            created_at: '2024-01-15T10:30:00Z',
          },
          {
            id: 2,
            session_id: id,
            transcript_json: {
              segments: [],
              duration: 2156,
              language: 'English',
              confidence_score: 0.91,
            },
            audio_hash: 'sha256:def456...',
            created_at: '2024-01-15T11:45:00Z',
          },
        ],
        auditLogs: [
          {
            id: 1,
            timestamp: '2024-01-15T10:00:00Z',
            session_id: id,
            participant_email: 'court.clerk@court.ke',
            action: 'session_created',
            details: { case_number: 'HC/2024/001' },
          },
          {
            id: 2,
            timestamp: '2024-01-15T10:30:00Z',
            session_id: id,
            participant_email: 'court.clerk@court.ke',
            action: 'audio_uploaded',
            details: { filename: 'session-recording-1.mp3' },
          },
          {
            id: 3,
            timestamp: '2024-01-15T10:35:00Z',
            session_id: id,
            participant_email: 'system@court.ke',
            action: 'transcript_generated',
            details: { transcript_id: 1, confidence: 0.94 },
          },
        ],
      };

      setSession(mockSession);
    } catch (err) {
      setError('Failed to load session details');
    } finally {
      setIsLoading(false);
    }
  };

  // Check permissions
  const canManageSession = user && hasPermission(user.role, 'create_sessions');
  const canUploadAudio = user && hasPermission(user.role, 'upload_audio');

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading session details..." />
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="space-y-6">
        <Button
          variant="ghost"
          onClick={() => navigate(ROUTES.SESSIONS)}
          className="flex items-center"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          Back to Sessions
        </Button>
        <Alert type="error" title="Error Loading Session" message={error || 'Session not found'} />
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    return SESSION_STATUS_COLORS[status as keyof typeof SESSION_STATUS_COLORS] || 'bg-gray-100 text-gray-800';
  };

  const getTranscriptStatusColor = (transcript: Transcript) => {
    const status = transcript.transcript_json.segments.length > 0 ? 'completed' : 'processing';
    return TRANSCRIPT_STATUS_COLORS[status as keyof typeof TRANSCRIPT_STATUS_COLORS] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            onClick={() => navigate(ROUTES.SESSIONS)}
            className="flex items-center"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Back to Sessions
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Court Session Details
            </h1>
            <p className="text-gray-600">
              Case {session.case_number} - {session.session_id}
            </p>
          </div>
        </div>
        <div className="flex space-x-3">
          {canUploadAudio && (
            <Button
              onClick={() => navigate('/upload')}
              className="flex items-center"
            >
              <MicrophoneIcon className="h-5 w-5 mr-2" />
              Upload Audio
            </Button>
          )}
        </div>
      </div>

      {/* Session Status and Key Info */}
      <Card>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="flex items-center space-x-3">
            <DocumentTextIcon className="h-8 w-8 text-court-blue" />
            <div>
              <p className="text-sm font-medium text-gray-900">Case Number</p>
              <p className="text-lg text-gray-700">{session.case_number}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <CalendarIcon className="h-8 w-8 text-court-blue" />
            <div>
              <p className="text-sm font-medium text-gray-900">Session Date</p>
              <p className="text-lg text-gray-700">{formatDate(session.created_at, 'PPP')}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <UserIcon className="h-8 w-8 text-court-blue" />
            <div>
              <p className="text-sm font-medium text-gray-900">Presiding Judge</p>
              <p className="text-lg text-gray-700">{session.judge?.email || 'Not assigned'}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <ClockIcon className="h-8 w-8 text-court-blue" />
            <div>
              <p className="text-sm font-medium text-gray-900">Status</p>
              <span className={clsx('inline-flex px-3 py-1 rounded-full text-sm font-medium', getStatusColor(session.status))}>
                {session.status.replace('_', ' ').toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Tabs Navigation */}
      <Card>
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={clsx(
              'py-2 px-1 border-b-2 font-medium text-sm transition-colors',
              activeTab === 'overview'
                ? 'border-court-blue text-court-blue'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            )}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('transcripts')}
            className={clsx(
              'py-2 px-1 border-b-2 font-medium text-sm transition-colors',
              activeTab === 'transcripts'
                ? 'border-court-blue text-court-blue'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            )}
          >
            Transcripts ({session.transcripts.length})
          </button>
          <button
            onClick={() => setActiveTab('activity')}
            className={clsx(
              'py-2 px-1 border-b-2 font-medium text-sm transition-colors',
              activeTab === 'activity'
                ? 'border-court-blue text-court-blue'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            )}
          >
            Activity ({session.auditLogs.length})
          </button>
        </nav>
      </Card>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Session Information */}
          <Card title="Session Information">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-900">Session ID</label>
                <p className="text-sm text-gray-600 font-mono">{session.session_id}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-900">Created</label>
                <p className="text-sm text-gray-600">{formatDate(session.created_at, 'PPPp')}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-900">Total Duration</label>
                <p className="text-sm text-gray-600">
                  {formatDuration(session.transcripts.reduce((total, t) => total + t.transcript_json.duration, 0))}
                </p>
              </div>
              {session.notes && (
                <div>
                  <label className="text-sm font-medium text-gray-900">Notes</label>
                  <p className="text-sm text-gray-600">{session.notes}</p>
                </div>
              )}
            </div>
          </Card>

          {/* Participants */}
          <Card title="Session Participants">
            <div className="space-y-3">
              {session.participants.map((participant, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <UserIcon className="h-5 w-5 text-gray-400" />
                  <span className="text-sm text-gray-900">{participant}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'transcripts' && (
        <Card title="Session Transcripts" subtitle={`${session.transcripts.length} transcript${session.transcripts.length !== 1 ? 's' : ''} available`}>
          {session.transcripts.length === 0 ? (
            <div className="text-center py-8">
              <MicrophoneIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No transcripts available</h3>
              <p className="text-gray-600 mb-4">Upload audio files to generate transcripts for this session.</p>
              {canUploadAudio && (
                <Button onClick={() => navigate('/upload')}>
                  <PlusIcon className="h-5 w-5 mr-2" />
                  Upload Audio
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {session.transcripts.map((transcript, index) => (
                <div
                  key={transcript.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center space-x-4">
                    <DocumentTextIcon className="h-8 w-8 text-court-blue" />
                    <div>
                      <h3 className="font-medium text-gray-900">
                        Transcript #{index + 1}
                      </h3>
                      <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                        <span>Duration: {formatDuration(transcript.transcript_json.duration)}</span>
                        <span>Confidence: {Math.round(transcript.transcript_json.confidence_score * 100)}%</span>
                        <span>Created: {formatDate(transcript.created_at, 'PPp')}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={clsx('inline-flex px-2 py-1 text-xs font-semibold rounded-full', getTranscriptStatusColor(transcript))}>
                      {transcript.transcript_json.segments.length > 0 ? 'Completed' : 'Processing'}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigate(buildRoute(ROUTES.TRANSCRIPT_DETAIL, { transcriptId: transcript.id.toString() }))}
                    >
                      <EyeIcon className="h-4 w-4 mr-1" />
                      View
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {activeTab === 'activity' && (
        <Card title="Session Activity" subtitle="Complete audit trail of all session activities">
          <div className="space-y-4">
            {session.auditLogs.map((log) => (
              <div key={log.id} className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-court-blue rounded-full flex items-center justify-center">
                  <CheckCircleIcon className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-900">
                      {log.action.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </h3>
                    <span className="text-xs text-gray-500">
                      {formatDate(log.timestamp, 'PPp')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    By: {log.participant_email}
                  </p>
                  {log.details && Object.keys(log.details).length > 0 && (
                    <div className="mt-2 text-xs text-gray-500">
                      {Object.entries(log.details).map(([key, value]) => (
                        <div key={key}>
                          {key}: {String(value)}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default SessionDetailPage;