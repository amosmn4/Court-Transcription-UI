// src/pages/dashboard/ClerkDashboard.tsx
import React from 'react';
import { 
  PlusIcon,
  MicrophoneIcon,
  DocumentTextIcon,
  ClockIcon,
  ClipboardDocumentListIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/common/Card';
import { formatDate } from '../../utils/format.utils';

const ClerkDashboard: React.FC = () => {
  const { user } = useAuth();

  const stats = [
    {
      name: 'Active Sessions',
      value: '8',
      icon: ClipboardDocumentListIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      name: 'Audio Files Uploaded',
      value: '15',
      icon: MicrophoneIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      name: 'Processing',
      value: '2',
      icon: ClockIcon,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
    },
    {
      name: 'Completed Today',
      value: '6',
      icon: DocumentTextIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
  ];

  const todaysSessions = [
    {
      id: '1',
      caseNumber: 'HC/2024/003',
      time: '09:00 AM',
      judge: 'Hon. Justice Smith',
      status: 'scheduled',
    },
    {
      id: '2',
      caseNumber: 'CRIM/2024/016',
      time: '11:30 AM',
      judge: 'Hon. Justice Johnson',
      status: 'in_progress',
    },
    {
      id: '3',
      caseNumber: 'HC/2024/004',
      time: '02:00 PM',
      judge: 'Hon. Justice Smith',
      status: 'scheduled',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4">
          <h1 className="text-2xl font-bold text-gray-900">
            Court Clerk Dashboard
          </h1>
          <p className="text-gray-600">
            Manage court sessions and transcription process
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

      {/* Main Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <Card title="Quick Actions" className="lg:col-span-1">
          <div className="space-y-3">
            <button className="w-full flex items-center p-4 text-left bg-court-blue text-white rounded-lg hover:bg-blue-700">
              <PlusIcon className="h-5 w-5 mr-3" />
              <span>Create New Session</span>
            </button>
            
            <button className="w-full flex items-center p-4 text-left border border-gray-200 rounded-lg hover:bg-gray-50">
              <MicrophoneIcon className="h-5 w-5 text-gray-400 mr-3" />
              <span className="text-gray-900">Upload Audio File</span>
            </button>
            
            <button className="w-full flex items-center p-4 text-left border border-gray-200 rounded-lg hover:bg-gray-50">
              <DocumentTextIcon className="h-5 w-5 text-gray-400 mr-3" />
              <span className="text-gray-900">View All Transcripts</span>
            </button>
          </div>
        </Card>

        {/* Today's Sessions */}
        <Card title="Today's Sessions" className="lg:col-span-2">
          <div className="space-y-4">
            {todaysSessions.map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-gray-900">
                      Case {session.caseNumber}
                    </h3>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      session.status === 'in_progress'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {session.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center text-sm text-gray-500">
                    <span>{session.time}</span>
                    <span className="mx-2">•</span>
                    <span>{session.judge}</span>
                  </div>
                </div>
                <button className="ml-4 text-court-blue hover:text-blue-700 text-sm font-medium">
                  Manage
                </button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ClerkDashboard;