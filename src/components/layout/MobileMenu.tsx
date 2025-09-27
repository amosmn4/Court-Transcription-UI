// src/components/layout/MobileMenu.tsx
import React from 'react';
import { Dialog, Transition, DialogBackdrop } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { USER_ROLES, type UserRole } from '../../constants/user.constants';
import { ROUTES } from '../../constants/routes.constants';
import { APP_CONFIG } from '../../constants/app.constants';
import { clsx } from 'clsx';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

type NavItem = {
  name: string;
  href: string;
  roles: UserRole[];
};

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  if (!user) return null;

  const allItems: NavItem[] = [
    { name: 'Dashboard', href: ROUTES.DASHBOARD, roles: [USER_ROLES.JUDGE, USER_ROLES.CLERK, USER_ROLES.LAWYER, USER_ROLES.ADMIN] },
    { name: 'Sessions', href: ROUTES.SESSIONS, roles: [USER_ROLES.JUDGE, USER_ROLES.CLERK, USER_ROLES.LAWYER] },
    { name: 'Transcripts', href: ROUTES.TRANSCRIPTS, roles: [USER_ROLES.JUDGE, USER_ROLES.CLERK, USER_ROLES.LAWYER] },
    { name: 'Audit Log', href: ROUTES.AUDIT, roles: [USER_ROLES.JUDGE, USER_ROLES.CLERK, USER_ROLES.ADMIN] },
  ];

  const navigation = allItems.filter((item) => item.roles.includes(user.role));

  return (
    <Transition.Root show={isOpen} as={React.Fragment}>
      <Dialog as="div" className="md:hidden" onClose={onClose}>
        <div className="fixed inset-0 z-40 flex">
          {/* Backdrop */}
          <Transition.Child
            as={React.Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <DialogBackdrop className="fixed inset-0 bg-black/50" />
          </Transition.Child>

          {/* Panel */}
          <Transition.Child
            as={React.Fragment}
            enter="transition ease-in-out duration-300 transform"
            enterFrom="-translate-x-full"
            enterTo="translate-x-0"
            leave="transition ease-in-out duration-300 transform"
            leaveFrom="translate-x-0"
            leaveTo="-translate-x-full"
          >
            <div className="relative flex w-full max-w-xs flex-col bg-court-blue">
              {/* Close */}
              <div className="absolute right-0 top-0 -mr-12 pt-2">
                <button
                  type="button"
                  className="ml-1 flex h-10 w-10 items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                  onClick={onClose}
                >
                  <XMarkIcon className="h-6 w-6 text-white" />
                </button>
              </div>

              {/* Header */}
              <div className="flex items-center px-4 pt-5">
                <div className="text-white text-2xl">⚖️</div>
                <h1 className="ml-2 text-lg font-semibold text-white">{APP_CONFIG.NAME}</h1>
              </div>

              {/* Nav */}
              <div className="mt-8 h-0 flex-1 overflow-y-auto pb-6">
                <nav className="space-y-1 px-2">
                  {navigation.map((item) => (
                    <NavLink
                      key={item.name}
                      to={item.href}
                      onClick={onClose}
                      className={({ isActive }) =>
                        clsx(
                          'group flex items-center rounded-md px-2 py-2 text-base font-medium',
                          isActive ? 'bg-court-gold text-white' : 'text-blue-100 hover:bg-blue-700'
                        )
                      }
                    >
                      {item.name}
                    </NavLink>
                  ))}
                </nav>
              </div>
            </div>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition.Root>
  );
};
