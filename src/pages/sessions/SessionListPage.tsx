// src/pages/sessions/SessionListPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  CalendarIcon,
  DocumentTextIcon,
  EyeIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Card } from '../../components/common/Card';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import { CourtSession } from '../../types/session.types';
import { User } from '../../types/user.types';
import { formatDate } from '../../utils/format.utils';
import { hasPermission } from '../../utils/auth.utils';
import { ROUTES, buildRoute } from '../../constants/routes.constants';
import { SESSION_STATUS_COLORS } from '../../constants/session.constants';
import { clsx } from 'clsx';

interface SessionWithMetrics extends CourtSession {
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  transcriptCount: number;
  lastActivity: string;
  participants: number;
}

const SessionListPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [sessions, setSessions] = useState<SessionWithMetrics[]>([]);
  const [filteredSessions, setFilteredSessions] = useState<SessionWithMetrics[]>([]);
  const [judges, setJudges] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [judgeFilter, setJudgeFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'case' | 'status' | 'activity'>('date');

  useEffect(() => {
    loadSessions();
    loadJudges();
  }, []);

  useEffect(() => {
    let filtered = [...sessions];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (session) =>
          session.case_number.toLowerCase().includes(q) ||
          session.session_id.toLowerCase().includes(q) ||
          session.judge?.email.toLowerCase().includes(q)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((session) => session.status === statusFilter);
    }

    if (judgeFilter !== 'all') {
      filtered = filtered.filter((session) => session.judge_id.toString() === judgeFilter);
    }

    if (dateRange !== 'all') {
      const now = new Date();
      const cutoffDate = new Date();
      switch (dateRange) {
        case 'today':
          cutoffDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          cutoffDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          cutoffDate.setMonth(now.getMonth() - 1);
          break;
      }
      filtered = filtered.filter((session) => new Date(session.created_at) >= cutoffDate);
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'case':
          return a.case_number.localeCompare(b.case_number);
        case 'status':
          return a.status.localeCompare(b.status);
        case 'activity':
          return new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime();
        case 'date':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    setFilteredSessions(filtered);
  }, [sessions, searchQuery, statusFilter, judgeFilter, dateRange, sortBy]);

  const loadSessions = async () => {
    setIsLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      const mockSessions: SessionWithMetrics[] = [
        {
          session_id: 'SES-2024-001',
          case_number: 'HC/2024/001',
          judge_id: 1,
          created_at: '2024-01-15T10:00:00Z',
          judge: { id: 1, name: 'Hon. Smith', email: 'judge.smith@court.ke', role: 'judge', created_at: '2024-01-01T00:00:00Z' },
          status: 'completed',
          transcriptCount: 2,
          lastActivity: '2024-01-15T12:30:00Z',
          participants: 4,
        },
        {
          session_id: 'SES-2024-002',
          case_number: 'HC/2024/002',
          judge_id: 2,
          created_at: '2024-01-14T14:30:00Z',
          judge: { id: 2, name: 'Hon. Johnson', email: 'judge.johnson@court.ke', role: 'judge', created_at: '2024-01-01T00:00:00Z' },
          status: 'in_progress',
          transcriptCount: 1,
          lastActivity: '2024-01-14T16:45:00Z',
          participants: 3,
        },
        {
          session_id: 'SES-2024-003',
          case_number: 'CRIM/2024/015',
          judge_id: 1,
          created_at: '2024-01-13T11:00:00Z',
          judge: { id: 1, name: 'Hon. Smith', email: 'judge.smith@court.ke', role: 'judge', created_at: '2024-01-01T00:00:00Z' },
          status: 'scheduled',
          transcriptCount: 0,
          lastActivity: '2024-01-13T11:00:00Z',
          participants: 2,
        },
        {
          session_id: 'SES-2024-004',
          case_number: 'HC/2024/003',
          judge_id: 2,
          created_at: '2024-01-12T09:00:00Z',
          judge: { id: 2, name: 'Hon. Johnson', email: 'judge.johnson@court.ke', role: 'judge', created_at: '2024-01-01T00:00:00Z' },
          status: 'completed',
          transcriptCount: 3,
          lastActivity: '2024-01-12T11:45:00Z',
          participants: 5,
        },
      ];
      setSessions(mockSessions);
    } catch (err) {
      console.error('Failed to load sessions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadJudges = async () => {
    try {
      const mockJudges: User[] = [
        { id: 1, name: 'Hon. Smith', email: 'judge.smith@court.ke', role: 'judge', created_at: '2024-01-01T00:00:00Z' },
        { id: 2, name: 'Hon. Johnson', email: 'judge.johnson@court.ke', role: 'judge', created_at: '2024-01-01T00:00:00Z' },
      ];
      setJudges(mockJudges);
    } catch (err) {
      console.error('Failed to load judges:', err);
    }
  };

  const stats = sessions.reduce(
    (acc, session) => {
      acc[session.status] = (acc[session.status] || 0) + 1;
      acc.total += 1;
      acc.totalTranscripts += session.transcriptCount;
      return acc;
    },
    { scheduled: 0, in_progress: 0, completed: 0, cancelled: 0, total: 0, totalTranscripts: 0 }
  );

  const canCreateSession = user && hasPermission(user.role, 'create_sessions');

  if (isLoading) {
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
            <div className="text-2xl font-bold text-court-blue">{stats.total}</div>
            <div className="text-sm text-gray-600">Total Sessions</div>
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{stats.totalTranscripts}</div>
            <div className="text-sm text-gray-600">Transcripts</div>
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
            <div className="text-sm text-gray-600">Completed</div>
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{stats.in_progress}</div>
            <div className="text-sm text-gray-600">In Progress</div>
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.scheduled}</div>
            <div className="text-sm text-gray-600">Scheduled</div>
          </div>
        </Card>
        <Card padding="sm">
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{stats.cancelled}</div>
            <div className="text-sm text-gray-600">Cancelled</div>
          </div>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search by case number, session ID, or judge..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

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

          <div className="flex flex-col lg:flex-row gap-4">
            <div className="lg:w-64">
              <select
                value={judgeFilter}
                onChange={(e) => setJudgeFilter(e.target.value)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-court-blue focus:ring-court-blue"
              >
                <option value="all">All Judges</option>
                {judges.map((judge) => (
                  <option key={judge.id} value={judge.id.toString()}>
                    {judge.email}
                  </option>
                ))}
              </select>
            </div>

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

            <div className="lg:w-48">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-court-blue focus:ring-court-blue"
              >
                <option value="date">Sort by Date</option>
                <option value="case">Sort by Case</option>
                <option value="status">Sort by Status</option>
                <option value="activity">Sort by Activity</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Sessions List */}
      <Card
        title="Sessions"
        subtitle={`${filteredSessions.length} session${filteredSessions.length !== 1 ? 's' : ''} found`}
      >
        {filteredSessions.length === 0 ? (
          <div className="text-center py-12">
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
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSessions.map((session) => (
              <SessionItem
                key={session.session_id}
                session={session}
                onView={() =>
                  navigate(buildRoute(ROUTES.SESSION_DETAIL, { sessionId: session.session_id }))
                }
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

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
        return <ClockIcon className="h-5 w-5 text-yellow-500" />;
      case 'scheduled':
        return <CalendarIcon className="h-5 w-5 text-blue-500" />;
      case 'cancelled':
        return <ClockIcon className="h-5 w-5 text-red-500" />;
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
    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
      <div className="flex items-center space-x-4 flex-1">
        <div className="flex-shrink-0">{getStatusIcon(session.status)}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-3 mb-1">
            <h3 className="text-lg font-medium text-gray-900 truncate">Case {session.case_number}</h3>
            <span
              className={clsx(
                'inline-flex px-2 py-1 text-xs font-semibold rounded-full',
                SESSION_STATUS_COLORS[session.status as keyof typeof SESSION_STATUS_COLORS] ||
                  'bg-gray-100 text-gray-800'
              )}
            >
              {getStatusLabel(session.status)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 text-sm text-gray-600">
            <div>
              <span className="font-medium">Session:</span> {session.session_id}
            </div>
            <div>
              <span className="font-medium">Judge:</span> {session.judge?.email || 'N/A'}
            </div>
            <div>
              <span className="font-medium">Date:</span> {formatDate(session.created_at, 'PPP p')}
            </div>
            <div>
              <span className="font-medium">Participants:</span> {session.participants}
            </div>
          </div>
        </div>
      </div>
      <div className="ml-4 flex-shrink-0">
        <Button variant="ghost" onClick={onView} className="flex items-center">
        <EyeIcon className="w-4 h-4 mr-2" />
        View
        </Button>
      </div>
    </div>
  );
};

export default SessionListPage;
