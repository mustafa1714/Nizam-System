
import React from 'react';
import { HashRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useApp } from './contexts/AppContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Landing } from './pages/Landing';
import { Dashboard } from './pages/Dashboard';
import { Projects } from './pages/Projects';
import { Clients } from './pages/Clients';
import { Calendar } from './pages/Calendar';
import { Pomodoro } from './pages/Pomodoro';
import { Settings } from './pages/Settings';
import { Admin } from './pages/Admin';

const App = () => {
  const { user, loading } = useApp();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <HashRouter>
      <Routes>
        {/* Protected Routes */}
        {user ? (
          <Route element={<Layout><Outlet /></Layout>}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/pomodoro" element={<Pomodoro />} />
            <Route path="/analytics" element={<Dashboard />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/admin" element={<Admin />} />
            {/* Redirect any unknown route to dashboard if logged in */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        ) : (
          /* Public Routes */
          <>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            {/* Redirect any unknown route to landing if not logged in */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
      </Routes>
    </HashRouter>
  );
};

export default App;
