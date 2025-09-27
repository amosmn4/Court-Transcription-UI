// src/pages/transcripts/TranscriptListPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  DocumentTextIcon,
  EyeIcon,
  ArrowDownTrayIcon,
  CheckBadgeIcon,
  ClockIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Card } from '../../components/common/Card';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import { Transcript } from '../../types/transcript.types';
import { CourtSession } from '../../types/session.types';
import { formatDate, formatDuration } from '../../utils/format.utils';
import { ROUTES, buildRoute } from '../../constants/routes.constants';
import { TRANSCRIPT_STATUS, TRANSCRIPT_STATUS_COLORS } from '../../constants/transcript.constants';
import { clsx } from 'clsx';

interface TranscriptWithSession extends Transcript {
  session?: CourtSession;
  status: 'processing' | 'completed' | 'verified' | 'failed';
}

const TranscriptListPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [transcripts, setTranscripts] = useState<TranscriptWithSession[]>([]);
  const [filteredTranscripts, setFilteredTranscripts] = useState<TranscriptWithSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'case' | 'status'>('date');

  // Load transcripts on component mount
  useEffect(() => {
    loadTranscripts();
  }, []);

  // Filter and sort transcripts when search/filters change
  useEffect(() => {
    let filtered = [...transcripts];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (transcript) =>
          transcript.session?.case_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
          transcript.session_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          transcript.session?.judge?.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((transcript) => transcript.status === statusFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'case':
          return (a.session?.case_number || '').localeCompare(b.session?.case_number || '');
        case 'status':
          return a.status.localeCompare(b.status);
        case 'date':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    setFilteredTranscripts(filtered);
  }, [transcripts, searchQuery, statusFilter, sortBy]);

  // Mock function to load transcripts (replace with real API call)
  const loadTranscripts = async () => {
    setIsLoading(true);
    
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock transcript data
      const mockTranscripts: TranscriptWithSession[] = [
        {
          id: 1,
          session_id: 'SES-2024-001',
          transcript_json: {
            segments: [],
            duration: 1847,
            language: 'English',
            confidence_score: 0.94,
          },
          audio_hash: 'sha256:abc123...',
          created_at: '2024-01-15T10:30:00Z',
          status: 'verified',
          session: {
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
          },
        },
        {
          id: 2,
          session_id: 'SES-2024-002',
          transcript_json: {
            segments: [],
            duration: 2156,
            language: 'English',
            confidence_score: 0.87,
          },
          audio_hash: 'sha256:def456...',
          created_at: '2024-01-14T14:45:00Z',
          status: 'completed',
          session: {
            session_id: 'SES-2024-002',
            case_number: 'HC/2024/002',
            judge_id: 2,
            created_at: '2024-01-14T14:30:00Z',
            judge: {
              id: 2,
              name: 'Hon. Johnson',
              email: 'judge.johnson@court.ke',
              role: 'judge',
              created_at: '2024-01-01T00:00:00Z',
            },
          },
        },
        {
          id: 3,
          session_id: 'SES-2024-003',
          transcript_json: {
            segments: [],
            duration: 3241,
            language: 'English',
            confidence_score: 0.91,
          },
          audio_hash: 'sha256:ghi789...',
          created_at: '2024-01-13T11:15:00Z',
          status: 'processing',
          session: {
            session_id: 'SES-2024-003',
            case_number: 'CRIM/2024/015',
            judge_id: 1,
            created_at: '2024-01-13T11:00:00Z',
            judge: {
              id: 1,
              name: 'Hon. Smith',
              email: 'judge.smith@court.ke',
              role: 'judge',
              created_at: '2024-01-01T00:00:00Z',
            },
          },
        },
        {
          id: 4,
          session_id: 'SES-2024-004',
          transcript_json: {
            segments: [],
            duration: 0,
            language: 'English',
            confidence_score: 0,
          },
          audio_hash: 'sha256:jkl012...',
          created_at: '2024-01-12T09:20:00Z',
          status: 'failed',
          session: {
            session_id: 'SES-2024-004',
            case_number: 'HC/2024/003',
            judge_id: 2,
            created_at: '2024-01-12T09:00:00Z',
            judge: {
              id: 2,
              name: 'Hon. Johnson',
              email: 'judge.johnson@court.ke',
              role: 'judge',
              created_at: '2024-01-01T00:00:00Z',
            },
          },
        },
      ];

      setTranscripts(mockTranscripts);
    } catch (error) {
      console.error('Failed to load transcripts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Get status statistics
  const getStatusStats = () => {
    const stats = transcripts.reduce(
      (acc, transcript) => {
        acc[transcript.status] = (acc[transcript.status] || 0) + 1;
        acc.total += 1;
        return acc;
      },
      { processing: 0, completed: 0, verified: 0, failed: 0, total: 0 }
    );
    return stats;
  };

  const stats = getStatusStats();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Court Transcripts</h1>
        </div>
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" text="Loading transcripts..." />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Court Transcripts</h1>
          <p className="text-gray-600">Review and manage court session transcripts</p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-court-blue">{stats.total}</div>
            <div className="text-sm text-gray-600">Total</div>
          </div>
        </Card>
        
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats.verified}</div>
            <div className="text-sm text-gray-600">Verified</div>
          </div>
        </Card>
        
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.completed}</div>
            <div className="text-sm text-gray-600">Completed</div>
          </div>
        </Card>
        
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{stats.processing}</div>
            <div className="text-sm text-gray-600">Processing</div>
          </div>
        </Card>
        
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
            <div className="text-sm text-gray-600">Failed</div>
          </div>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search by case number, session ID, or judge..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="lg:w-48">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-court-blue focus:ring-court-blue"
            >
              <option value="all">All Statuses</option>
              <option value="processing">Processing</option>
              <option value="completed">Completed</option>
              <option value="verified">Verified</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="lg:w-48">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-court-blue focus:ring-court-blue"
            >
              <option value="date">Sort by Date</option>
              <option value="case">Sort by Case</option>
              <option value="status">Sort by Status</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Transcripts List */}
      <Card title="Transcripts" subtitle={`${filteredTranscripts.length} transcript${filteredTranscripts.length !== 1 ? 's' : ''} found`}>
        {filteredTranscripts.length === 0 ? (
          <div className="text-center py-12">
            <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No transcripts found</h3>
            <p className="text-gray-600">
              {searchQuery || statusFilter !== 'all'
                ? 'Try adjusting your search or filter criteria.'
                : 'No transcripts are available at the moment.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTranscripts.map((transcript) => (
              <TranscriptItem
                key={transcript.id}
                transcript={transcript}
                onView={() => navigate(buildRoute(ROUTES.TRANSCRIPT_DETAIL, { transcriptId: transcript.id.toString() }))}
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

// Individual transcript item component
interface TranscriptItemProps {
  transcript: TranscriptWithSession;
  onView: () => void;
}

const TranscriptItem: React.FC<TranscriptItemProps> = ({ transcript, onView }) => {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckBadgeIcon className="h-5 w-5 text-green-500" />;
      case 'processing':
        return <ClockIcon className="h-5 w-5 text-yellow-500" />;
      case 'failed':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />;
      default:
        return <DocumentTextIcon className="h-5 w-5 text-blue-500" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'processing':
        return 'Processing';
      case 'completed':
        return 'Completed';
      case 'verified':
        return 'Verified';
      case 'failed':
        return 'Failed';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
      <div className="flex items-center space-x-4 flex-1">
        {/* Status Icon */}
        <div className="flex-shrink-0">
          {getStatusIcon(transcript.status)}
        </div>

        {/* Transcript Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-3 mb-1">
            <h3 className="text-lg font-medium text-gray-900 truncate">
              Case {transcript.session?.case_number}
            </h3>
            <span className={clsx(
              'inline-flex px-2 py-1 text-xs font-semibold rounded-full',
              TRANSCRIPT_STATUS_COLORS[transcript.status as keyof typeof TRANSCRIPT_STATUS_COLORS] || 'bg-gray-100 text-gray-800'
            )}>
              {getStatusLabel(transcript.status)}
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-gray-600">
            <div>
              <span className="font-medium">Session:</span> {transcript.session_id}
            </div>
            <div>
              <span className="font-medium">Judge:</span> {transcript.session?.judge?.email || 'Not specified'}
            </div>
            <div>
              <span className="font-medium">Created:</span> {formatDate(transcript.created_at, 'PPp')}
            </div>
          </div>

          {transcript.status !== 'failed' && transcript.status !== 'processing' && (
            <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
              <span>Duration: {formatDuration(transcript.transcript_json.duration)}</span>
              <span>Confidence: {Math.round(transcript.transcript_json.confidence_score * 100)}%</span>
              <span>Language: {transcript.transcript_json.language}</span>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center space-x-3">
        {transcript.status === 'processing' && (
          <div className="text-sm text-yellow-600 font-medium">Processing...</div>
        )}
        
        {transcript.status === 'failed' && (
          <div className="text-sm text-red-600 font-medium">Processing Failed</div>
        )}
        
        {(transcript.status === 'completed' || transcript.status === 'verified') && (
          <>
            <Button variant="secondary" size="sm" onClick={onView}>
              <EyeIcon className="h-4 w-4 mr-1" />
              View
            </Button>
            <Button variant="ghost" size="sm">
              <ArrowDownTrayIcon className="h-4 w-4 mr-1" />
              Download
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default TranscriptListPage;