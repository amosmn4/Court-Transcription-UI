// src/pages/transcripts/TranscriptListPage.tsx
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  DocumentTextIcon,
  EyeIcon,
  ArrowDownTrayIcon,
  CheckBadgeIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  PlayIcon,
} from '@heroicons/react/24/outline';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Card } from '../../components/common/Card';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Alert } from '../../components/common/Alert';
import { useAuth } from '../../contexts/AuthContext';
import { useTranscripts, useTranscriptStats, useDownloadTranscript } from '../../hooks/useTranscripts';
import { usePolling } from '../../hooks/usePolling';
import { TranscriptWithSession } from '../../services/transcript.service';
import { formatDate, formatDuration } from '../../utils/format.utils';
import { ROUTES, buildRoute } from '../../constants/routes.constants';
import { TRANSCRIPT_STATUS_COLORS } from '../../constants/transcript.constants';
import { clsx } from 'clsx';

const TranscriptListPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // State for filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'created_at' | 'confidence_score' | 'duration'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);

  // Memoized query parameters
  const queryParams = useMemo(() => {
    const params: any = {
      page: currentPage,
      per_page: 20,
      sort_by: sortBy,
      sort_order: sortOrder,
    };

    if (searchQuery.trim()) params.search = searchQuery.trim();
    if (statusFilter !== 'all') params.status = statusFilter;

    return params;
  }, [searchQuery, statusFilter, sortBy, sortOrder, currentPage]);

  // API queries
  const {
    data: transcriptsData,
    isLoading: isLoadingTranscripts,
    error: transcriptsError,
    refetch: refetchTranscripts
  } = useTranscripts(queryParams);

  const {
    data: stats,
    isLoading: isLoadingStats,
    error: statsError
  } = useTranscriptStats();

  // Download mutation
  const downloadMutation = useDownloadTranscript();

  // Enable polling for real-time updates (especially for processing status)
  usePolling(true, 30000); // Poll every 30 seconds

  // Reset page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, sortBy, sortOrder]);

  // Handle pagination
  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  // Handle sort change
  const handleSortChange = (newSortBy: typeof sortBy) => {
    if (newSortBy === sortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('desc');
    }
  };

  // Handle download
  const handleDownload = async (transcriptId: number, format: 'txt' | 'pdf' | 'docx' = 'txt') => {
    try {
      await downloadMutation.mutateAsync({ transcriptId, format });
    } catch (error: any) {
      console.error('Download failed:', error);
    }
  };

  // Loading state
  if (isLoadingTranscripts && currentPage === 1) {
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

  // Error state
  if (transcriptsError && !transcriptsData) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Court Transcripts</h1>
        </div>
        <Alert 
          type="error" 
          title="Failed to Load Transcripts"
          message={transcriptsError.message}
        />
        <div className="text-center">
          <Button onClick={() => refetchTranscripts()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  const transcripts = transcriptsData?.items || [];
  const totalTranscripts = transcriptsData?.total || 0;
  const currentStats = stats || {
    total: 0,
    processing: 0,
    completed: 0,
    verified: 0,
    failed: 0,
    total_duration: 0,
    average_confidence: 0,
  };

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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4">
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-court-blue">
              {isLoadingStats ? '...' : currentStats.total}
            </div>
            <div className="text-sm text-gray-600">Total</div>
          </div>
        </Card>
        
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {isLoadingStats ? '...' : currentStats.verified}
            </div>
            <div className="text-sm text-gray-600">Verified</div>
          </div>
        </Card>
        
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {isLoadingStats ? '...' : currentStats.completed}
            </div>
            <div className="text-sm text-gray-600">Completed</div>
          </div>
        </Card>
        
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {isLoadingStats ? '...' : currentStats.processing}
            </div>
            <div className="text-sm text-gray-600">Processing</div>
          </div>
        </Card>
        
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {isLoadingStats ? '...' : currentStats.failed}
            </div>
            <div className="text-sm text-gray-600">Failed</div>
          </div>
        </Card>

        <Card padding="sm">
          <div className="text-center">
            <div className="text-xl font-bold text-purple-600">
              {isLoadingStats ? '...' : formatDuration(currentStats.total_duration)}
            </div>
            <div className="text-sm text-gray-600">Total Duration</div>
          </div>
        </Card>

        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-indigo-600">
              {isLoadingStats ? '...' : Math.round(currentStats.average_confidence * 100)}%
            </div>
            <div className="text-sm text-gray-600">Avg Confidence</div>
          </div>
        </Card>
      </div>

      {/* Error alert for stats */}
      {statsError && (
        <Alert 
          type="warning" 
          title="Statistics Unavailable"
          message="Unable to load transcript statistics"
        />
      )}

      {/* Filters and Search */}
      <Card>
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search by case number, session ID, or content..."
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

          {/* Sort Controls */}
          <div className="lg:w-48 flex space-x-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-court-blue focus:ring-court-blue"
            >
              <option value="created_at">Sort by Date</option>
              <option value="confidence_score">Sort by Confidence</option>
              <option value="duration">Sort by Duration</option>
            </select>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="px-3"
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Transcripts List */}
      <Card 
        title="Transcripts" 
        subtitle={`${totalTranscripts} transcript${totalTranscripts !== 1 ? 's' : ''} found`}
      >
        {/* Loading indicator for subsequent pages */}
        {isLoadingTranscripts && currentPage > 1 && (
          <div className="flex items-center justify-center py-4">
            <LoadingSpinner size="sm" text="Loading more transcripts..." />
          </div>
        )}

        {transcripts.length === 0 ? (
          <div className="text-center py-12">
            {isLoadingTranscripts ? (
              <LoadingSpinner size="md" text="Loading transcripts..." />
            ) : (
              <>
                <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No transcripts found</h3>
                <p className="text-gray-600">
                  {searchQuery || statusFilter !== 'all'
                    ? 'Try adjusting your search or filter criteria.'
                    : 'No transcripts are available at the moment.'}
                </p>
              </>
            )}
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {transcripts.map((transcript: TranscriptWithSession) => (
                <TranscriptItem
                  key={transcript.id}
                  transcript={transcript}
                  onView={() => navigate(buildRoute(ROUTES.TRANSCRIPT_DETAIL, { transcriptId: transcript.id.toString() }))}
                  onDownload={(format) => handleDownload(transcript.id, format)}
                  isDownloading={downloadMutation.isPending}
                />
              ))}
            </div>

            {/* Pagination */}
            {transcriptsData && transcriptsData.total_pages > 1 && (
              <div className="mt-6 flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing {((currentPage - 1) * 20) + 1} to {Math.min(currentPage * 20, totalTranscripts)} of {totalTranscripts} transcripts
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  
                  {/* Page numbers */}
                  {Array.from({ length: Math.min(5, transcriptsData.total_pages) }, (_, i) => {
                    const pageNum = currentPage <= 3 
                      ? i + 1 
                      : currentPage >= transcriptsData.total_pages - 2
                      ? transcriptsData.total_pages - 4 + i
                      : currentPage - 2 + i;
                    
                    if (pageNum < 1 || pageNum > transcriptsData.total_pages) return null;
                    
                    return (
                      <Button
                        key={pageNum}
                        variant={pageNum === currentPage ? "primary" : "secondary"}
                        size="sm"
                        onClick={() => handlePageChange(pageNum)}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                  
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === transcriptsData.total_pages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
};

// Individual transcript item component
interface TranscriptItemProps {
  transcript: TranscriptWithSession;
  onView: () => void;
  onDownload: (format: 'txt' | 'pdf' | 'docx') => void;
  isDownloading: boolean;
}

const TranscriptItem: React.FC<TranscriptItemProps> = ({ 
  transcript, 
  onView, 
  onDownload, 
  isDownloading 
}) => {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckBadgeIcon className="h-5 w-5 text-green-500" />;
      case 'processing':
        return <ClockIcon className="h-5 w-5 text-yellow-500 animate-spin" />;
      case 'failed':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />;
      case 'completed':
        return <DocumentTextIcon className="h-5 w-5 text-blue-500" />;
      default:
        return <DocumentTextIcon className="h-5 w-5 text-gray-500" />;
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
              Case {transcript.session?.case_number || 'Unknown'}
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

          {transcript.status === 'processing' && (
            <div className="mt-2 flex items-center space-x-2 text-sm text-yellow-600">
              <PlayIcon className="h-4 w-4 animate-pulse" />
              <span>Transcription in progress...</span>
            </div>
          )}

          {transcript.status === 'failed' && (
            <div className="mt-2 text-sm text-red-600">
              Transcription failed - please retry or contact support
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center space-x-3">
        {transcript.status === 'processing' && (
          <div className="text-sm text-yellow-600 font-medium flex items-center">
            <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse mr-2"></div>
            Processing...
          </div>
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
            
            <div className="relative">
              <Button 
                variant="ghost" 
                size="sm" 
                disabled={isDownloading}
                onClick={() => onDownload('txt')}
              >
                <ArrowDownTrayIcon className="h-4 w-4 mr-1" />
                {isDownloading ? 'Downloading...' : 'Download'}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TranscriptListPage;