// src/pages/sessions/SessionListPage.tsx
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  CalendarIcon,
  UserIcon,
  DocumentTextIcon,
  EyeIcon,
  ClockIcon,
  ExclamationCircleIcon,
} from '@heroicons/react/24/outline';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Card } from '../../components/common/Card';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Alert } from '../../components/common/Alert';
import { useAuth } from '../../contexts/AuthContext';
import { useSessions, useSessionStats, useJudges } from '../../hooks/useSessions';
import { usePolling } from '../../hooks/usePolling';
import { SessionWithMetrics } from '../../services/session.service';
import { formatDate } from '../../utils/format.utils';
import { hasPermission } from '../../utils/auth.utils';
import { ROUTES, buildRoute } from '../../constants/routes.constants';
import { SESSION_STATUS_COLORS } from '../../constants/session.constants';
import { clsx } from 'clsx';

const SessionListPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // State for filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [judgeFilter, setJudgeFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'created_at' | 'case_number' | 'status'>('created_at');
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
    if (judgeFilter !== 'all') params.judge_id = parseInt(judgeFilter);

    // Handle date range
    if (dateRange !== 'all') {
      const now = new Date();
      let dateFrom: Date;
      
      switch (dateRange) {
        case 'today':
          dateFrom = new Date(now);
          dateFrom.setHours(0, 0, 0, 0);
          break;
        case 'week':
          dateFrom = new Date(now);
          dateFrom.setDate(now.getDate() - 7);
          break;
        case 'month':
          dateFrom = new Date(now);
          dateFrom.setMonth(now.getMonth() - 1);
          break;
        default:
          dateFrom = new Date(now);
      }
      
      params.date_from = dateFrom.toISOString().split('T')[0];
    }

    return params;
  }, [searchQuery, statusFilter, judgeFilter, dateRange, sortBy, sortOrder, currentPage]);

  // API queries
  const {
    data: sessionsData,
    isLoading: isLoadingSessions,
    error: sessionsError,
    refetch: refetchSessions
  } = useSessions(queryParams);

  const {
    data: stats,
    isLoading: isLoadingStats,
    error: statsError
  } = useSessionStats();

  const {
    data: judges,
    isLoading: isLoadingJudges
  } = useJudges();

  // Enable polling for real-time updates
  usePolling(true, 60000); // Poll every minute

  // Reset page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, judgeFilter, dateRange, sortBy, sortOrder]);

  // Check permissions
  const canCreateSession = user && hasPermission(user.role, 'create_sessions');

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

  // Loading state
  if (isLoadingSessions && currentPage === 1) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Court Sessions</h1>
        </div>
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" text="Loading sessions..." />
        </div>
      </div>
    );
  }

  // Error state
  if (sessionsError && !sessionsData) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Court Sessions</h1>
        </div>
        <Alert 
          type="error" 
          title="Failed to Load Sessions"
          message={sessionsError.message}
        />
        <div className="text-center">
          <Button onClick={() => refetchSessions()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  const sessions = sessionsData?.items || [];
  const totalSessions = sessionsData?.total || 0;
  const currentStats = stats || {
    total: 0,
    scheduled: 0,
    in_progress: 0,
    completed: 0,
    cancelled: 0,
    total_transcripts: 0,
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Court Sessions</h1>
          <p className="text-gray-600">Manage and track court session proceedings</p>
        </div>
        {canCreateSession && (
          <Button onClick={() => navigate('/sessions/new')} className="flex items-center">
            <PlusIcon className="h-5 w-5 mr-2" />
            New Session
          </Button>
        )}
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-court-blue">
              {isLoadingStats ? '...' : currentStats.total}
            </div>
            <div className="text-sm text-gray-600">Total Sessions</div>
          </div>
        </Card>
        
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {isLoadingStats ? '...' : currentStats.completed}
            </div>
            <div className="text-sm text-gray-600">Completed</div>
          </div>
        </Card>
        
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {isLoadingStats ? '...' : currentStats.in_progress}
            </div>
            <div className="text-sm text-gray-600">In Progress</div>
          </div>
        </Card>
        
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {isLoadingStats ? '...' : currentStats.scheduled}
            </div>
            <div className="text-sm text-gray-600">Scheduled</div>
          </div>
        </Card>
        
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {isLoadingStats ? '...' : currentStats.cancelled}
            </div>
            <div className="text-sm text-gray-600">Cancelled</div>
          </div>
        </Card>
        
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {isLoadingStats ? '...' : currentStats.total_transcripts}
            </div>
            <div className="text-sm text-gray-600">Transcripts</div>
          </div>
        </Card>
      </div>

      {/* Error alert for stats */}
      {statsError && (
        <Alert 
          type="warning" 
          title="Statistics Unavailable"
          message="Unable to load session statistics"
        />
      )}

      {/* Filters and Search */}
      <Card>
        <div className="space-y-4">
          {/* Top Row - Search and Primary Filters */}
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
                <option value="scheduled">Scheduled</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Bottom Row - Secondary Filters */}
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Judge Filter */}
            <div className="lg:w-64">
              {isLoadingJudges ? (
                <div className="flex items-center justify-center py-2">
                  <LoadingSpinner size="sm" />
                </div>
              ) : (
                <select
                  value={judgeFilter}
                  onChange={(e) => setJudgeFilter(e.target.value)}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-court-blue focus:ring-court-blue"
                >
                  <option value="all">All Judges</option>
                  {judges?.map(judge => (
                    <option key={judge.id} value={judge.id.toString()}>
                      {judge.email}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Date Range Filter */}
            <div className="lg:w-48">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-court-blue focus:ring-court-blue"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">Last Month</option>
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
                <option value="case_number">Sort by Case</option>
                <option value="status">Sort by Status</option>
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
        </div>
      </Card>

      {/* Sessions List */}
      <Card 
        title="Sessions" 
        subtitle={`${totalSessions} session${totalSessions !== 1 ? 's' : ''} found`}
      >
        {/* Loading indicator for subsequent pages */}
        {isLoadingSessions && currentPage > 1 && (
          <div className="flex items-center justify-center py-4">
            <LoadingSpinner size="sm" text="Loading more sessions..." />
          </div>
        )}

        {sessions.length === 0 ? (
          <div className="text-center py-12">
            {isLoadingSessions ? (
              <LoadingSpinner size="md" text="Loading sessions..." />
            ) : (
              <>
                <CalendarIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No sessions found</h3>
                <p className="text-gray-600 mb-4">
                  {searchQuery || statusFilter !== 'all' || judgeFilter !== 'all' || dateRange !== 'all'
                    ? 'Try adjusting your search or filter criteria.'
                    : 'No sessions are available at the moment.'}
                </p>
                {canCreateSession && (
                  <Button onClick={() => navigate('/sessions/new')}>
                    <PlusIcon className="h-5 w-5 mr-2" />
                    Create New Session
                  </Button>
                )}
              </>
            )}
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {sessions.map((session: SessionWithMetrics) => (
                <SessionItem
                  key={session.session_id}
                  session={session}
                  onView={() => navigate(buildRoute(ROUTES.SESSION_DETAIL, { sessionId: session.session_id }))}
                />
              ))}
            </div>

            {/* Pagination */}
            {sessionsData && sessionsData.total_pages > 1 && (
              <div className="mt-6 flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing {((currentPage - 1) * 20) + 1} to {Math.min(currentPage * 20, totalSessions)} of {totalSessions} sessions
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
                  {Array.from({ length: Math.min(5, sessionsData.total_pages) }, (_, i) => {
                    const pageNum = currentPage <= 3 
                      ? i + 1 
                      : currentPage >= sessionsData.total_pages - 2
                      ? sessionsData.total_pages - 4 + i
                      : currentPage - 2 + i;
                    
                    if (pageNum < 1 || pageNum > sessionsData.total_pages) return null;
                    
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
                    disabled={currentPage === sessionsData.total_pages}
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

// Individual session item component
interface SessionItemProps {
  session: SessionWithMetrics;
  onView: () => void;
}

const SessionItem: React.FC<SessionItemProps> = ({ session, onView }) => {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <DocumentTextIcon className="h-5 w-5 text-green-500" />;
      case 'in_progress':
        return <ClockIcon className="h-5 w-5 text-yellow-500 animate-pulse" />;
      case 'scheduled':
        return <CalendarIcon className="h-5 w-5 text-blue-500" />;
      case 'cancelled':
        return <ExclamationCircleIcon className="h-5 w-5 text-red-500" />;
      default:
        return <CalendarIcon className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'in_progress':
        return 'In Progress';
      case 'scheduled':
        return 'Scheduled';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
         onClick={onView}>
      <div className="flex items-center space-x-4 flex-1">
        {/* Status Icon */}
        <div className="flex-shrink-0">
          {getStatusIcon(session.status)}
        </div>

        {/* Session Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-3 mb-1">
            <h3 className="text-lg font-medium text-gray-900 truncate">
              Case {session.case_number}
            </h3>
            <span className={clsx(
              'inline-flex px-2 py-1 text-xs font-semibold rounded-full',
              SESSION_STATUS_COLORS[session.status as keyof typeof SESSION_STATUS_COLORS] || 'bg-gray-100 text-gray-800'
            )}>
              {getStatusLabel(session.status)}
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 text-sm text-gray-600">
            <div>
              <span className="font-medium">Session:</span> {session.session_id}
            </div>
            <div>
              <span className="font-medium">Judge:</span> {session.judge?.email || 'Not assigned'}
            </div>
            <div>
              <span className="font-medium">Created:</span> {formatDate(session.created_at, 'PPp')}
            </div>
            <div>
              <span className="font-medium">Last Activity:</span> {formatDate(session.last_activity, 'PPp')}
            </div>
          </div>

          <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
            <span>{session.transcript_count} transcript{session.transcript_count !== 1 ? 's' : ''}</span>
            <span>{session.participant_count} participant{session.participant_count !== 1 ? 's' : ''}</span>
            {session.status === 'in_progress' && (
              <span className="inline-flex items-center">
                <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse mr-1"></div>
                Live
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center space-x-3">
        <Button 
          variant="secondary" 
          size="sm" 
          onClick={(e) => {
            e.stopPropagation();
            onView();
          }}
        >
          <EyeIcon className="h-4 w-4 mr-1" />
          View Details
        </Button>
      </div>
    </div>
  );
};

export default SessionListPage;