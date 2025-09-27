// src/components/layout/Header.tsx
import React from 'react';
import { 
  Bars3Icon,
  BellIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import { USER_ROLE_LABELS } from '../../constants/user.constants';
import { formatDate } from '../../utils/format.utils';

interface HeaderProps {
  onMenuClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { user, logout } = useAuth();

  return (
    <div className="relative z-10 flex-shrink-0 flex h-16 bg-white border-b border-gray-200">
      {/* Mobile menu button */}
      <button
        type="button"
        className="px-4 border-r border-gray-200 text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-court-blue md:hidden"
        onClick={onMenuClick}
      >
        <Bars3Icon className="h-6 w-6" />
      </button>

      {/* Header content */}
      <div className="flex-1 px-4 flex justify-between sm:px-6 md:px-8">
        {/* Left side - Current time and date */}
        <div className="flex items-center">
          <div className="hidden md:block">
            <p className="text-sm text-gray-500">
              {formatDate(new Date().toISOString(), 'EEEE, MMMM do, yyyy')}
            </p>
          </div>
        </div>

        {/* Right side - User info and actions */}
        <div className="ml-4 flex items-center md:ml-6 space-x-4">
          {/* Notifications */}
          <button
            type="button"
            className="bg-white p-1 rounded-full text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-court-blue"
          >
            <BellIcon className="h-6 w-6" />
          </button>

          {/* User info */}
          {user && (
            <div className="relative">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <UserCircleIcon className="h-8 w-8 text-gray-400" />
                </div>
                <div className="hidden md:block">
                  <div className="text-sm font-medium text-gray-900">
                    {user.email}
                  </div>
                  <div className="text-xs text-gray-500">
                    {USER_ROLE_LABELS[user.role as keyof typeof USER_ROLE_LABELS] ?? user.role}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Logout button */}
          <button
            onClick={logout}
            className="text-sm text-gray-500 hover:text-gray-700 font-medium"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
};
