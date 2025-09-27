import React from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import LoginForm from '../../components/auth/LoginForm';
import { ROUTES } from '../../constants/routes.constants';
import { APP_CONFIG } from '../../constants/app.constants';
import { Alert } from '../../components/common/Alert';

const LoginPage: React.FC = () => {
  const { isAuthenticated, isLoading, login, error, clearError } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) return <Navigate to={ROUTES.DASHBOARD} replace />;

  const handleSubmit = async ({ email, password }: { email: string; password: string }) => {
    clearError();
    await login({ email, password }); // AuthContext -> sets state
    navigate(ROUTES.DASHBOARD, { replace: true });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="mx-auto h-12 w-auto flex items-center justify-center">
          <div className="text-3xl font-bold text-court-blue">⚖️</div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          {APP_CONFIG.NAME}
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Sign in to access court transcription system
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {error && <Alert type="error" message={error} className="mb-4" />}
          <LoginForm onSubmit={handleSubmit} loading={isLoading} />

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              Authorized personnel only. All activities are logged and monitored.
            </p>
            <p className="text-xs text-gray-400 text-center mt-2">Version {APP_CONFIG.VERSION}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
