// src/pages/dashboard/LawyerDashboard.tsx
import React from 'react';
import {
  BriefcaseIcon,
  DocumentTextIcon,
  EyeIcon,
  ArrowDownTrayIcon, // <-- replace DownloadIcon with this
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/common/Card';
import { formatDate } from '../../utils/format.utils';

const LawyerDashboard: React.FC = () => {
  const { user } = useAuth();

  const stats = [
    {
      name: 'Active Cases',
      value: '6',
      icon: BriefcaseIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      name: 'Available Transcripts',
      value: '12',
      icon: DocumentTextIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      name: 'Pending Review',
      value: '3',
      icon: EyeIcon,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
    },
    {
      name: 'Downloaded',
      value: '8',
      icon: ArrowDownTrayIcon, // <-- use this
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
  ];

  const myCases = [
    {
      id: '1',
      caseNumber: 'HC/2024/001',
      title: 'Smith vs. Johnson',
      lastHearing: '2024-01-15T10:00:00Z',
      transcriptStatus: 'available',
      isVerified: true,
    },
    {
      id: '2',
      caseNumber: 'HC/2024/005',
      title: 'ABC Corp vs. XYZ Ltd',
      lastHearing: '2024-01-14T14:30:00Z',
      transcriptStatus: 'processing',
      isVerified: false,
    },
    {
      id: '3',
      caseNumber: 'CRIM/2024/018',
      title: 'State vs. Brown',
      lastHearing: '2024-01-12T09:00:00Z',
      transcriptStatus: 'available',
      isVerified: true,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Attorney Dashboard</h1>
          <p className="text-gray-600">Access your case transcripts and legal documents</p>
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
                <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* My Cases */}
      <Card title="My Cases" subtitle="Cases you're involved in">
        <div className="space-y-4">
          {myCases.map((case_) => (
            <div
              key={case_.id}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-gray-900">
                    {case_.caseNumber} - {case_.title}
                  </h3>
                  <div className="flex items-center space-x-2">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        case_.transcriptStatus === 'available'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {case_.transcriptStatus}
                    </span>
                    {case_.isVerified && (
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        Verified
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-1 text-sm text-gray-500">
                  Last hearing: {formatDate(case_.lastHearing, 'PPP')}
                </div>
              </div>
              <div className="ml-4 flex space-x-2">
                <button className="text-court-blue hover:text-blue-700 text-sm font-medium">
                  View
                </button>
                {case_.transcriptStatus === 'available' && (
                  <button className="text-gray-600 hover:text-gray-800 text-sm font-medium">
                    Download
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default LawyerDashboard;
