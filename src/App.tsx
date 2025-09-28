// src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { useRealTimeUpdates } from './hooks/useRealTimeUpdates';
import { ROUTES } from './constants/routes.constants';
import { USER_ROLES } from './constants/user.constants';
// Import required hooks and utils
import { useAuth } from './contexts/AuthContext';
import { formatDate } from './utils/format.utils';


// Pages
import LoginPage from './pages/auth/LoginPage';
import JudgeDashboard from './pages/dashboard/JudgeDashboard';
import ClerkDashboard from './pages/dashboard/ClerkDashboard';
import LawyerDashboard from './pages/dashboard/LawyerDashboard';
import UploadPage from './pages/transcripts/UploadPage';
import TranscriptListPage from './pages/transcripts/TranscriptListPage';
import TranscriptDetailPage from './pages/transcripts/TranscriptDetailPage';
import SessionListPage from './pages/sessions/SessionListPage';
import SessionDetailPage from './pages/sessions/SessionDetailPage';
import CreateSessionPage from './pages/sessions/CreateSessionPage';

// Create a client for React Query with optimized settings
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error: any) => {
        // Don't retry on authentication errors
        if (error?.response?.status === 401) return false;
        // Don't retry on client errors (4xx)
        if (error?.response?.status >= 400 && error?.response?.status < 500) return false;
        // Retry up to 2 times for server errors
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
     // cacheTime: 10 * 60 * 1000, // 10 minutes
    },
    mutations: {
      retry: (failureCount, error: any) => {
        // Don't retry mutations on client errors
        if (error?.response?.status >= 400 && error?.response?.status < 500) return false;
        // Retry once for server errors
        return failureCount < 1;
      },
    },
  },
});

// App wrapper component to use real-time updates
const AppWithRealTime: React.FC = () => {
  useRealTimeUpdates();
  
  return (
    <div className="App">
      <Routes>
        {/* Public Routes */}
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        
        {/* Protected Routes */}
        <Route
          path={ROUTES.DASHBOARD}
          element={
            <ProtectedRoute>
              <AppLayout>
                <DashboardRouter />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        
        {/* Upload Route */}
        <Route
          path="/upload"
          element={
            <ProtectedRoute allowedRoles={[USER_ROLES.CLERK]}>
              <AppLayout>
                <UploadPage />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        
        {/* Sessions Routes */}
        <Route
          path="/sessions/*"
          element={
            <ProtectedRoute>
              <AppLayout>
                <SessionsRouter />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        
        {/* Transcripts Routes */}
        <Route
          path="/transcripts/*"
          element={
            <ProtectedRoute>
              <AppLayout>
                <TranscriptsRouter />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        
        {/* Audit Routes */}
        <Route
          path="/audit/*"
          element={
            <ProtectedRoute allowedRoles={[USER_ROLES.JUDGE, USER_ROLES.CLERK]}>
              <AppLayout>
                <AuditRouter />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        
        {/* Profile Route */}
        <Route
          path={ROUTES.PROFILE}
          element={
            <ProtectedRoute>
              <AppLayout>
                <ProfilePage />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        
        {/* Default redirect */}
        <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
        
        {/* 404 Route */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <AppWithRealTime />
        </Router>
        
        {/* React Query DevTools - only in development */}
        {process.env.NODE_ENV === 'development' && (
          <ReactQueryDevtools initialIsOpen={false} />
        )}
      </AuthProvider>
    </QueryClientProvider>
  );
}

// Dashboard Router Component
const DashboardRouter: React.FC = () => {
  const { user } = useAuth();
  
  if (!user) return null;
  
  // Route to appropriate dashboard based on user role
  switch (user.role) {
    case USER_ROLES.JUDGE:
      return <JudgeDashboard />;
    case USER_ROLES.CLERK:
      return <ClerkDashboard />;
    case USER_ROLES.LAWYER:
      return <LawyerDashboard />;
    default:
      return (
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Invalid User Role</h2>
          <p className="text-gray-600">Please contact support for assistance.</p>
        </div>
      );
  }
};

// Sessions Router Component
const SessionsRouter: React.FC = () => {
  return (
    <Routes>
      <Route index element={<SessionListPage />} />
      <Route path="new" element={
        <ProtectedRoute allowedRoles={[USER_ROLES.CLERK]}>
          <CreateSessionPage />
        </ProtectedRoute>
      } />
      <Route path=":sessionId" element={<SessionDetailPage />} />
    </Routes>
  );
};

// Transcripts Router Component  
const TranscriptsRouter: React.FC = () => {
  return (
    <Routes>
      <Route index element={<TranscriptListPage />} />
      <Route path=":transcriptId" element={<TranscriptDetailPage />} />
    </Routes>
  );
};

// Audit Router Component
const AuditRouter: React.FC = () => {
  return (
    <Routes>
      <Route index element={<AuditLogPage />} />
      <Route path="session/:sessionId" element={<SessionAuditPage />} />
    </Routes>
  );
};

// Profile Page Component
const ProfilePage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
        <p className="text-gray-600">Manage your account settings</p>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <p className="mt-1 text-sm text-gray-900">{user?.email}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Role</label>
            <p className="mt-1 text-sm text-gray-900 capitalize">{user?.role}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Account Created</label>
            <p className="mt-1 text-sm text-gray-900">
              {user?.created_at ? formatDate(user.created_at, 'PPP') : 'Unknown'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Audit Log Page Component
const AuditLogPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">System Audit Log</h1>
        <p className="text-gray-600">Complete system activity audit trail</p>
      </div>
      
      <div className="bg-white shadow rounded-lg p-6">
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Audit Log System</h3>
          <p className="text-gray-600 mb-4">
            The comprehensive audit logging system will be implemented in the next phase.
          </p>
          <p className="text-sm text-gray-500">
            This will include detailed tracking of all user actions, system events, and compliance reporting.
          </p>
        </div>
      </div>
    </div>
  );
};

// Session Audit Page Component
const SessionAuditPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Session Audit Trail</h1>
        <p className="text-gray-600">Detailed audit log for specific session</p>
      </div>
      
      <div className="bg-white shadow rounded-lg p-6">
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Session-Specific Audit</h3>
          <p className="text-gray-600 mb-4">
            Session-specific audit trails will be available in the next update.
          </p>
        </div>
      </div>
    </div>
  );
};

// 404 Not Found Page
const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="text-6xl font-bold text-court-blue mb-4">404</div>
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Page Not Found</h1>
        <p className="text-gray-600 mb-6">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="space-x-4">
          <button
            onClick={() => window.history.back()}
            className="text-court-blue hover:text-blue-700 font-medium"
          >
            ← Go Back
          </button>
          <a
            href={ROUTES.DASHBOARD}
            className="bg-court-blue text-white px-4 py-2 rounded-md hover:bg-blue-700 font-medium"
          >
            Return to Dashboard
          </a>
        </div>
      </div>
    </div>
  );
};

// Error Boundary Component
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Application error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center max-w-md">
            <div className="text-6xl mb-4">⚠️</div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">Something went wrong</h1>
            <p className="text-gray-600 mb-6">
              An unexpected error occurred. Please refresh the page or contact support if the problem persists.
            </p>
            <div className="space-x-4">
              <button
                onClick={() => window.location.reload()}
                className="bg-court-blue text-white px-4 py-2 rounded-md hover:bg-blue-700 font-medium"
              >
                Refresh Page
              </button>
              <a
                href={ROUTES.DASHBOARD}
                className="text-court-blue hover:text-blue-700 font-medium"
              >
                Return to Dashboard
              </a>
            </div>
            {process.env.NODE_ENV === 'development' && (
              <details className="mt-6 text-left">
                <summary className="cursor-pointer text-sm text-gray-500">Error Details</summary>
                <pre className="mt-2 text-xs text-gray-600 bg-gray-100 p-2 rounded overflow-auto">
                  {this.state.error?.stack}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}


export default App;