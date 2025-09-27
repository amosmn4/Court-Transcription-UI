// src/pages/dashboard/JudgeDashboard.tsx
import React from 'react';
import { 
  ClipboardDocumentListIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/common/Card';
import { formatDate } from '../../utils/format.utils';

const JudgeDashboard: React.FC = () => {
  const { user } = useAuth();

  // Mock data for demonstration
  const stats = [
    {
      name: 'Assigned Sessions',
      value: '12',
      icon: ClipboardDocumentListIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      name: 'Pending Transcripts',
      value: '3',
      icon: ClockIcon,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
    },
    {
      name: 'Verified Transcripts',
      value: '8',
      icon: CheckCircleIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      name: 'Total Transcripts',
      value: '45',
      icon: DocumentTextIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
  ];

  const recentSessions = [
    {
      id: 'HC/2024/001',
      caseNumber: 'HC/2024/001',
      date: '2024-01-15T10:00:00Z',
      status: 'completed',
      transcriptStatus: 'verified',
    },
    {
      id: 'HC/2024/002',
      caseNumber: 'HC/2024/002',
      date: '2024-01-14T14:30:00Z',
      status: 'completed',
      transcriptStatus: 'pending',
    },
    {
      id: 'CRIM/2024/015',
      caseNumber: 'CRIM/2024/015',
      date: '2024-01-13T09:00:00Z',
      status: 'completed',
      transcriptStatus: 'verified',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4">
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome, Your Honor
          </h1>
          <p className="text-gray-600">
            Today is {formatDate(new Date().toISOString(), 'EEEE, MMMM do, yyyy')}
          </p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.name} className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className={`p-3 rounded-md ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">
                  {stat.name}
                </p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stat.value}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Recent Sessions and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Sessions */}
        <Card title="Recent Sessions" className="col-span-1">
          <div className="space-y-4">
            {recentSessions.map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <div>
                  <h3 className="font-medium text-gray-900">
                    Case {session.caseNumber}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {formatDate(session.date, 'PPP')}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    session.transcriptStatus === 'verified'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {session.transcriptStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <button className="text-sm text-court-blue hover:text-blue-700 font-medium">
              View all sessions →
            </button>
          </div>
        </Card>

        {/* Quick Actions */}
        <Card title="Quick Actions" className="col-span-1">
          <div className="space-y-3">
            <button className="w-full flex items-center justify-between p-4 text-left border border-gray-200 rounded-lg hover:bg-gray-50">
              <div className="flex items-center">
                <DocumentTextIcon className="h-5 w-5 text-gray-400 mr-3" />
                <span className="text-gray-900">Review Pending Transcripts</span>
              </div>
              <span className="text-sm text-gray-500">3 pending</span>
            </button>
            
            <button className="w-full flex items-center justify-between p-4 text-left border border-gray-200 rounded-lg hover:bg-gray-50">
              <div className="flex items-center">
                <ClipboardDocumentListIcon className="h-5 w-5 text-gray-400 mr-3" />
                <span className="text-gray-900">View Today's Schedule</span>
              </div>
              <span className="text-sm text-gray-500">2 sessions</span>
            </button>
            
            <button className="w-full flex items-center justify-between p-4 text-left border border-gray-200 rounded-lg hover:bg-gray-50">
              <div className="flex items-center">
                <CheckCircleIcon className="h-5 w-5 text-gray-400 mr-3" />
                <span className="text-gray-900">Verify Transcripts</span>
              </div>
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default JudgeDashboard;