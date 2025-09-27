// src/pages/sessions/CreateSessionPage.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeftIcon,
  CalendarIcon,
  UserIcon,
  DocumentTextIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Card } from '../../components/common/Card';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Alert } from '../../components/common/Alert';
import { useAuth } from '../../contexts/AuthContext';
import { User } from '../../types/user.types';
import { CreateSessionRequest } from '../../types/session.types';
import { ROUTES } from '../../constants/routes.constants';
import { VALIDATION_RULES } from '../../constants/validation.constants';

// Enhanced form validation schema
const createSessionSchema = z.object({
  case_number: z
    .string()
    .min(1, VALIDATION_RULES.CASE_NUMBER.required)
    .regex(
      new RegExp(VALIDATION_RULES.CASE_NUMBER.pattern.value),
      VALIDATION_RULES.CASE_NUMBER.pattern.message
    ),
  judge_id: z.number().min(1, 'Please select a presiding judge'),
  case_title: z.string().min(1, 'Case title is required').max(200, 'Case title is too long'),
  case_type: z.string().min(1, 'Please select a case type'),
  scheduled_date: z.string().min(1, 'Please select a scheduled date'),
  scheduled_time: z.string().min(1, 'Please select a scheduled time'),
  expected_duration: z.number().min(15, 'Minimum duration is 15 minutes').max(480, 'Maximum duration is 8 hours'),
  courtroom: z.string().min(1, 'Please specify the courtroom'),
  participants: z.string().optional(),
  notes: z.string().optional(),
});

type CreateSessionFormData = z.infer<typeof createSessionSchema>;

const CASE_TYPES = [
  'Civil',
  'Criminal',
  'Family',
  'Commercial',
  'Employment',
  'Constitutional',
  'Appeal',
  'Other',
];

const COURTROOMS = [
  'Courtroom 1',
  'Courtroom 2',
  'Courtroom 3',
  'High Court 1',
  'High Court 2',
  'Magistrate Court A',
  'Magistrate Court B',
];

const CreateSessionPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [judges, setJudges] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingJudges, setIsLoadingJudges] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
  } = useForm<CreateSessionFormData>({
    resolver: zodResolver(createSessionSchema),
    defaultValues: {
      scheduled_date: new Date().toISOString().split('T')[0], // Today's date
      scheduled_time: '09:00',
      expected_duration: 60, // 1 hour default
      case_type: '',
      courtroom: '',
    },
  });

  // Load judges on component mount
  useEffect(() => {
    loadJudges();
  }, []);

  // Mock function to load judges (replace with real API call)
  const loadJudges = async () => {
    setIsLoadingJudges(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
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
        {
          id: 3,
          name: 'Hon. Williams',
          email: 'judge.williams@court.ke',
          role: 'judge',
          created_at: '2024-01-01T00:00:00Z',
        },
      ];
      
      setJudges(mockJudges);
    } catch (error) {
      console.error('Failed to load judges:', error);
      setError('Failed to load judges list');
    } finally {
      setIsLoadingJudges(false);
    }
  };

  // Handle form submission
  const handleCreateSession = async (data: CreateSessionFormData) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Combine date and time
      const scheduledDateTime = `${data.scheduled_date}T${data.scheduled_time}:00.000Z`;
      
      // Prepare session data
      const sessionData: CreateSessionRequest & {
        case_title: string;
        case_type: string;
        scheduled_datetime: string;
        expected_duration: number;
        courtroom: string;
        participants?: string;
        notes?: string;
      } = {
        case_number: data.case_number.toUpperCase(),
        judge_id: data.judge_id,
        case_title: data.case_title,
        case_type: data.case_type,
        scheduled_datetime: scheduledDateTime,
        expected_duration: data.expected_duration,
        courtroom: data.courtroom,
        participants: data.participants,
        notes: data.notes,
      };

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log('Session created:', sessionData);
      
      // Mock successful response
      const newSessionId = `SES-2024-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
      
      setSuccess(true);
      
      // Redirect to session detail after short delay
      setTimeout(() => {
        navigate(`/sessions/${newSessionId}`);
      }, 2000);
      
    } catch (err) {
      setError('Failed to create session. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Watch form values for dynamic feedback
  const watchedCaseNumber = watch('case_number');
  const watchedDuration = watch('expected_duration');

  // Format duration for display
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  if (success) {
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
        
        <div className="text-center py-12">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
            <DocumentTextIcon className="h-6 w-6 text-green-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Session Created Successfully!</h2>
          <p className="text-gray-600 mb-4">
            Your court session has been created and scheduled. Redirecting to session details...
          </p>
          <LoadingSpinner size="sm" />
        </div>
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
            onClick={() => navigate(ROUTES.SESSIONS)}
            className="flex items-center"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Back to Sessions
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Create New Session</h1>
            <p className="text-gray-600">Schedule a new court session with all required details</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(handleCreateSession)} className="space-y-6">
        {/* Error Alert */}
        {error && (
          <Alert
            type="error"
            title="Session Creation Failed"
            message={error}
            onClose={() => setError(null)}
          />
        )}

        {/* Case Information */}
        <Card title="Case Information" subtitle="Basic information about the case">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Case Number *"
              placeholder="HC/2024/001"
              {...register('case_number')}
              error={errors.case_number?.message}
              helpText="Format: CC/YYYY/NNNN (e.g., HC/2024/001)"
            />
            
            <Input
              label="Case Title *"
              placeholder="Smith vs. Johnson"
              {...register('case_title')}
              error={errors.case_title?.message}
              helpText="Brief descriptive title of the case"
            />
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Case Type *
              </label>
              <select
                {...register('case_type')}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-court-blue focus:ring-court-blue"
              >
                <option value="">Select case type</option>
                {CASE_TYPES.map(type => (
                  <option key={type} value={type.toLowerCase()}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.case_type && (
                <p className="mt-2 text-sm text-red-600">{errors.case_type.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Presiding Judge *
              </label>
              {isLoadingJudges ? (
                <div className="flex items-center justify-center py-2">
                  <LoadingSpinner size="sm" text="Loading judges..." />
                </div>
              ) : (
                <select
                  {...register('judge_id', { valueAsNumber: true })}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-court-blue focus:ring-court-blue"
                >
                  <option value="">Select presiding judge</option>
                  {judges.map(judge => (
                    <option key={judge.id} value={judge.id}>
                      {judge.email}
                    </option>
                  ))}
                </select>
              )}
              {errors.judge_id && (
                <p className="mt-2 text-sm text-red-600">{errors.judge_id.message}</p>
              )}
            </div>
          </div>
        </Card>

        {/* Schedule Information */}
        <Card title="Schedule Information" subtitle="When and where the session will take place">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Input
              label="Scheduled Date *"
              type="date"
              {...register('scheduled_date')}
              error={errors.scheduled_date?.message}
              min={new Date().toISOString().split('T')[0]}
            />
            
            <Input
              label="Scheduled Time *"
              type="time"
              {...register('scheduled_time')}
              error={errors.scheduled_time?.message}
            />
            
            <div>
              <Input
                label="Expected Duration (minutes) *"
                type="number"
                min="15"
                max="480"
                step="15"
                {...register('expected_duration', { valueAsNumber: true })}
                error={errors.expected_duration?.message}
              />
              {watchedDuration && (
                <p className="mt-1 text-xs text-gray-500">
                  Duration: {formatDuration(watchedDuration)}
                </p>
              )}
            </div>

            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Courtroom *
              </label>
              <select
                {...register('courtroom')}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-court-blue focus:ring-court-blue"
              >
                <option value="">Select courtroom</option>
                {COURTROOMS.map(room => (
                  <option key={room} value={room}>
                    {room}
                  </option>
                ))}
              </select>
              {errors.courtroom && (
                <p className="mt-2 text-sm text-red-600">{errors.courtroom.message}</p>
              )}
            </div>
          </div>
        </Card>

        {/* Additional Information */}
        <Card title="Additional Information" subtitle="Optional details and notes">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Participants
              </label>
              <textarea
                {...register('participants')}
                rows={3}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-court-blue focus:ring-court-blue"
                placeholder="List expected participants (lawyers, witnesses, etc.)"
              />
              <p className="mt-1 text-xs text-gray-500">
                Optional: List the names and roles of expected participants
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                {...register('notes')}
                rows={3}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-court-blue focus:ring-court-blue"
                placeholder="Any additional notes or special instructions..."
              />
              <p className="mt-1 text-xs text-gray-500">
                Optional: Any additional information about this session
              </p>
            </div>
          </div>
        </Card>

        {/* Preview */}
        {watchedCaseNumber && (
          <Card title="Session Preview">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-3">
                <InformationCircleIcon className="h-5 w-5 text-blue-500" />
                <span className="text-sm font-medium text-gray-900">Session Preview</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Case:</span> {watchedCaseNumber || 'Not specified'}
                </div>
                <div>
                  <span className="font-medium text-gray-700">Duration:</span>{' '}
                  {watchedDuration ? formatDuration(watchedDuration) : 'Not specified'}
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Form Actions */}
        <div className="flex justify-end space-x-4">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate(ROUTES.SESSIONS)}
            disabled={isSubmitting || isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={isSubmitting || isLoading}
            disabled={isSubmitting || isLoading}
          >
            {isSubmitting || isLoading ? 'Creating Session...' : 'Create Session'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateSessionPage;