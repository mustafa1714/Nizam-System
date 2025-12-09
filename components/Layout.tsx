import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { 
  LayoutDashboard, FolderKanban, Users, Calendar, 
  Timer, BarChart3, Settings, LogOut, Menu, X, ShieldAlert 
} from 'lucide-react';

export const Layout = ({ children }: { children?: React.ReactNode }) => {
  const { translations: t, logout, user, userProfile, language } = useApp();
  const location = useLocation();
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { path: '/', icon: <LayoutDashboard size={20} />, label: t.dashboard },
    { path: '/projects', icon: <FolderKanban size={20} />, label: t.projects },
    { path: '/clients', icon: <Users size={20} />, label: t.clients },
    { path: '/calendar', icon: <Calendar size={20} />, label: t.calendar },
    { path: '/pomodoro', icon: <Timer size={20} />, label: t.pomodoro },
    { path: '/analytics', icon: <BarChart3 size={20} />, label: t.analytics },
    { path: '/settings', icon: <Settings size={20} />, label: t.settings },
  ];

  if (userProfile?.role === 'admin') {
    navItems.push({ path: '/admin', icon: <ShieldAlert size={20} />, label: t.admin });
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 z-50">
        <span className="font-bold text-xl text-primary-600">Nizam</span>
        <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
          {isSidebarOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 ${language === 'ar' ? 'right-0' : 'left-0'} z-40 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:inset-auto
        ${isSidebarOpen ? 'translate-x-0' : (language === 'ar' ? 'translate-x-full' : '-translate-x-full')}
      `}>
        <div className="flex flex-col h-full">
          <div className="h-16 flex items-center justify-center border-b border-gray-200 dark:border-gray-700">
            <h1 className="text-2xl font-bold text-primary-600">Nizam</h1>
          </div>
          
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-1 px-2">
              {navItems.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      location.pathname === item.path 
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-medium' 
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3 mb-4 px-2">
              <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-800 flex items-center justify-center text-primary-600 dark:text-primary-200 font-bold uppercase">
                {userProfile?.username?.charAt(0) || user?.email?.charAt(0)}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-medium truncate">{userProfile?.displayName || user?.email}</p>
                <p className="text-xs text-gray-500 capitalize">{userProfile?.role || 'User'}</p>
              </div>
            </div>
            <button 
              onClick={logout}
              className="flex w-full items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            >
              <LogOut size={20} />
              <span>{t.logout}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pt-16 md:pt-0">
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          {!user?.emailVerified && userProfile?.role !== 'admin' && (
            <div className="mb-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-4 rounded-lg flex items-center gap-3 text-yellow-800 dark:text-yellow-200">
              <ShieldAlert className="flex-shrink-0" />
              <span>{t.verifyEmail}</span>
            </div>
          )}
          {children}
        </div>
      </main>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};