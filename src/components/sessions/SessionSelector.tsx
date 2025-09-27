// src/components/sessions/SessionSelector.tsx
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  CheckIcon,
} from '@heroicons/react/24/outline';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Card } from '../common/Card';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { CourtSession } from '../../types/session.types';
import { User } from '../../types/user.types';   // ✅ add this
import { formatDate } from '../../utils/format.utils';
import { VALIDATION_RULES } from '../../constants/validation.constants';
import { clsx } from 'clsx';


interface SessionSelectorProps {
  selectedSessionId?: string;
  onSessionSelect: (sessionId: string) => void;
  allowCreateNew?: boolean;
}

// Form validation schema for creating new session
const createSessionSchema = z.object({
  case_number: z
    .string()
    .min(1, VALIDATION_RULES.CASE_NUMBER.required)
    .regex(
      new RegExp(VALIDATION_RULES.CASE_NUMBER.pattern.value),
      VALIDATION_RULES.CASE_NUMBER.pattern.message
    ),
  judge_id: z.number().min(1, 'Please select a judge'),
});

type CreateSessionFormData = z.infer<typeof createSessionSchema>;

export const SessionSelector: React.FC<SessionSelectorProps> = ({
  selectedSessionId,
  onSessionSelect,
  allowCreateNew = true,
}) => {
  const [sessions, setSessions] = useState<CourtSession[]>([]);
  const [judges, setJudges] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Form for creating new session
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreateSessionFormData>({
    resolver: zodResolver(createSessionSchema),
  });

  // Load sessions and judges on component mount
  useEffect(() => {
    loadSessions();
    loadJudges();
  }, []);

  // Mock function to load sessions (replace with real API call)
  const loadSessions = async () => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data
      const mockSessions: CourtSession[] = [
        {
          session_id: 'SES-2024-001',
          case_number: 'HC/2024/001',
          judge_id: 1,
          created_at: '2024-01-15T08:00:00Z',
          judge: {
            id: 1,
            name: 'Hon. Smith',
            email: 'judge.smith@court.ke',
            role: 'judge',
            created_at: '2024-01-01T00:00:00Z',
          },
        },
        {
          session_id: 'SES-2024-002',
          case_number: 'HC/2024/002',
          judge_id: 2,
          created_at: '2024-01-14T09:30:00Z',
          judge: {
            id: 2,
            name: 'Hon. Johnson',
            email: 'judge.johnson@court.ke',
            role: 'judge',
            created_at: '2024-01-01T00:00:00Z',
          },
        },
        {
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
      ];
      
      setSessions(mockSessions);
    } catch (error) {
      console.error('Failed to load sessions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Mock function to load judges (replace with real API call)
  const loadJudges = async () => {
    try {
      // Mock data
      const mockJudges: User[] = [
        {
          id: 1,
          name: 'Hon. Smith',
          email: 'judge.smith@court.ke',
          role: 'judge',
          created_at: '2024-01-01T00:00:00Z',
        },
        {
          id: 2,
          name: 'Hon. Johnson',
          email: 'judge.johnson@court.ke',
          role: 'judge',
          created_at: '2024-01-01T00:00:00Z',
        },
      ];
      
      setJudges(mockJudges);
    } catch (error) {
      console.error('Failed to load judges:', error);
    }
  };

  // Filter sessions based on search term
  const filteredSessions = sessions.filter(session =>
    session.case_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    session.session_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    session.judge?.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle creating new session
  const handleCreateSession = async (data: CreateSessionFormData) => {
    setIsCreating(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Create new session object
      const newSession: CourtSession = {
        session_id: `SES-2024-${String(sessions.length + 1).padStart(3, '0')}`,
        case_number: data.case_number.toUpperCase(),
        judge_id: data.judge_id,
        created_at: new Date().toISOString(),
        judge: judges.find(j => j.id === data.judge_id),
      };
      
      // Add to sessions list
      setSessions(prev => [newSession, ...prev]);
      
      // Auto-select the new session
      onSessionSelect(newSession.session_id);
      
      // Reset form and close
      reset();
      setShowCreateForm(false);
    } catch (error) {
      console.error('Failed to create session:', error);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Card title="Select Court Session" subtitle="Choose a session to upload audio files">
      <div className="space-y-4">
        {/* Search and Create Button */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search by case number or session ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          
          {allowCreateNew && (
            <Button
              variant="secondary"
              onClick={() => setShowCreateForm(true)}
              className="flex items-center"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              New Session
            </Button>
          )}
        </div>

        {/* Create Session Form */}
        {showCreateForm && (
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Create New Session
            </h3>
            <form onSubmit={handleSubmit(handleCreateSession)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Case Number"
                  placeholder="HC/2024/001"
                  {...register('case_number')}
                  error={errors.case_number?.message}
                />
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Presiding Judge
                  </label>
                  <select
                    {...register('judge_id', { valueAsNumber: true })}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-court-blue focus:ring-court-blue"
                  >
                    <option value="">Select a judge</option>
                    {judges.map(judge => (
                      <option key={judge.id} value={judge.id}>
                        {judge.email}
                      </option>
                    ))}
                  </select>
                  {errors.judge_id && (
                    <p className="mt-2 text-sm text-red-600">
                      {errors.judge_id.message}
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex justify-end space-x-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setShowCreateForm(false);
                    reset();
                  }}
                  disabled={isCreating}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={isCreating}
                  disabled={isCreating}
                >
                  Create Session
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Sessions List */}
        <div className="space-y-2">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size="md" text="Loading sessions..." />
            </div>
          ) : filteredSessions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {searchTerm ? 'No sessions found matching your search.' : 'No sessions available.'}
            </div>
          ) : (
            filteredSessions.map((session) => (
              <SessionItem
                key={session.session_id}
                session={session}
                isSelected={selectedSessionId === session.session_id}
                onSelect={() => onSessionSelect(session.session_id)}
              />
            ))
          )}
        </div>
      </div>
    </Card>
  );
};

// Individual session item component
interface SessionItemProps {
  session: CourtSession;
  isSelected: boolean;
  onSelect: () => void;
}

const SessionItem: React.FC<SessionItemProps> = ({ session, isSelected, onSelect }) => {
  return (
    <div
      onClick={onSelect}
      className={clsx(
        'p-4 border-2 rounded-lg cursor-pointer transition-colors',
        isSelected
          ? 'border-court-blue bg-blue-50'
          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3">
            <h3 className="font-medium text-gray-900">
              Case {session.case_number}
            </h3>
            {isSelected && (
              <CheckIcon className="h-5 w-5 text-court-blue" />
            )}
          </div>
          <div className="mt-1 space-y-1">
            <p className="text-sm text-gray-600">
              Session ID: {session.session_id}
            </p>
            <p className="text-sm text-gray-600">
              Judge: {session.judge?.email || 'Not assigned'}
            </p>
            <p className="text-sm text-gray-500">
              Created: {formatDate(session.created_at, 'PPP')}
            </p>
          </div>
        </div>
        
        <div className="ml-4">
          <span className={clsx(
            'inline-flex px-2 py-1 text-xs font-semibold rounded-full',
            isSelected
              ? 'bg-court-blue text-white'
              : 'bg-gray-100 text-gray-800'
          )}>
            {isSelected ? 'Selected' : 'Available'}
          </span>
        </div>
      </div>
    </div>
  );
};