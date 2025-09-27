// src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { ROUTES } from './constants/routes.constants';
import { USER_ROLES } from './constants/user.constants';
import { useAuth } from './contexts/AuthContext';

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

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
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
              
              {/* Default redirect */}
              <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
              
              {/* 404 Route */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </div>
        </Router>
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
      return <div>Invalid user role</div>;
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
      <Route index element={<div>Audit Log - Coming Soon</div>} />
      <Route path="session/:sessionId" element={<div>Session Audit - Coming Soon</div>} />
    </Routes>
  );
};

// 404 Not Found Page
const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
        <p className="text-gray-600 mb-4">Page not found</p>
        <a href="/" className="text-court-blue hover:text-blue-700">
          Return to Dashboard
        </a>
      </div>
    </div>
  );
};



export default App;