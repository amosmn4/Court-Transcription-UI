// src/components/layout/Sidebar.tsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  HomeIcon,
  DocumentTextIcon,
  MicrophoneIcon,
  ClipboardDocumentListIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import { USER_ROLES, type UserRole } from '../../constants/user.constants';
import { ROUTES } from '../../constants/routes.constants';
import { APP_CONFIG } from '../../constants/app.constants';
import { clsx } from 'clsx';

type NavItem = {
  name: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  roles: UserRole[];
};

export const Sidebar: React.FC = () => {
  const { user } = useAuth();
  if (!user) return null;

  const baseItems: NavItem[] = [
    { name: 'Dashboard', href: ROUTES.DASHBOARD, icon: HomeIcon, roles: [USER_ROLES.JUDGE, USER_ROLES.CLERK, USER_ROLES.LAWYER, USER_ROLES.ADMIN] },
  ];

  const roleSpecificItems: NavItem[] = [
    // Judge
    { name: 'Sessions', href: ROUTES.SESSIONS, icon: ClipboardDocumentListIcon, roles: [USER_ROLES.JUDGE] },
    { name: 'Transcripts', href: ROUTES.TRANSCRIPTS, icon: DocumentTextIcon, roles: [USER_ROLES.JUDGE, USER_ROLES.LAWYER] },
    { name: 'Audit Log', href: ROUTES.AUDIT, icon: UserGroupIcon, roles: [USER_ROLES.JUDGE] },

    // Clerk
    { name: 'Manage Sessions', href: ROUTES.SESSIONS, icon: ClipboardDocumentListIcon, roles: [USER_ROLES.CLERK] },
    { name: 'Audio Upload', href: '/upload', icon: MicrophoneIcon, roles: [USER_ROLES.CLERK] },
    { name: 'Transcripts', href: ROUTES.TRANSCRIPTS, icon: DocumentTextIcon, roles: [USER_ROLES.CLERK] },

    // Lawyer
    { name: 'My Cases', href: ROUTES.SESSIONS, icon: ClipboardDocumentListIcon, roles: [USER_ROLES.LAWYER] },

    // Admin (example)
    { name: 'Audit Log', href: ROUTES.AUDIT, icon: UserGroupIcon, roles: [USER_ROLES.ADMIN] },
  ];

  const navigation: NavItem[] = [...baseItems, ...roleSpecificItems].filter((item) =>
    item.roles.includes(user.role)
  );

  return (
    <div className="hidden md:flex md:flex-shrink-0">
      <div className="flex w-64 flex-col">
        <div className="flex h-0 flex-1 flex-col bg-court-blue">
          {/* Brand */}
          <div className="flex flex-1 flex-col overflow-y-auto pt-5 pb-4">
            <div className="flex items-center px-4">
              <div className="text-white text-2xl">⚖️</div>
              <h1 className="ml-2 text-lg font-semibold text-white">{APP_CONFIG.NAME}</h1>
            </div>

            {/* Nav */}
            <nav className="mt-8 flex-1 space-y-1 px-2">
              {navigation.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={({ isActive }) =>
                    clsx(
                      'group flex items-center rounded-md px-2 py-2 text-sm font-medium',
                      isActive ? 'bg-court-gold text-white' : 'text-blue-100 hover:bg-blue-700'
                    )
                  }
                >
                  <item.icon className="mr-3 h-6 w-6 flex-shrink-0" aria-hidden="true" />
                  {item.name}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* User footer */}
          <div className="flex flex-shrink-0 items-center bg-blue-800 p-4">
            <div className="ml-1">
              <p className="text-base font-medium text-white">
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Panel
              </p>
              <p className="text-sm text-blue-200">{user.email}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
