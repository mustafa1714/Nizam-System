
import React, { useState, useEffect } from 'react';
import { useApp } from '../contexts/AppContext';
import { UserProfile, AuditLog, FirebaseConfig } from '../types';
import { subscribeAllUsers, toggleUserStatus, subscribeAuditLogs, saveSystemConfig, getSystemConfig } from '../services/db';
import { Shield, User, Activity, Settings, Save, Search, AlertTriangle, Check, X } from 'lucide-react';

export const Admin = () => {
  const { userProfile, translations: t, user } = useApp();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [activeTab, setActiveTab] = useState<'users' | 'audit' | 'config'>('users');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Config State
  const [fbConfig, setFbConfig] = useState<FirebaseConfig>({
    apiKey: '', authDomain: '', projectId: '', storageBucket: '', messagingSenderId: '', appId: ''
  });

  useEffect(() => {
    if (!user || userProfile?.role !== 'admin') return;

    const unsubUsers = subscribeAllUsers(setUsers);
    const unsubLogs = subscribeAuditLogs(setLogs);

    getSystemConfig().then(cfg => {
      if (cfg) setFbConfig(cfg);
    });

    return () => { unsubUsers(); unsubLogs(); };
  }, [user, userProfile]);

  if (userProfile?.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <Shield size={64} className="text-gray-300 mb-4" />
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Access Denied</h1>
        <p className="text-gray-500">You do not have administrative privileges.</p>
      </div>
    );
  }

  const handleToggleStatus = async (targetUid: string, currentStatus: boolean) => {
    if (confirm(`Are you sure you want to ${currentStatus ? 'deactivate' : 'activate'} this user?`)) {
      await toggleUserStatus(user!.uid, targetUid, !currentStatus);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if(confirm("Warning: Changing these settings may break the application for all users. Continue?")) {
      await saveSystemConfig(user!.uid, fbConfig);
      alert("Configuration saved. Note: Requires application reload/redeployment to take effect in client source.");
    }
  };

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.displayName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Shield className="text-primary-600" />
          {t.admin}
        </h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-gray-200 dark:border-gray-700">
        <button onClick={() => setActiveTab('users')} className={`pb-2 px-4 font-medium transition-colors ${activeTab === 'users' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500'}`}>
          <div className="flex items-center gap-2"><User size={18} /> Users</div>
        </button>
        <button onClick={() => setActiveTab('audit')} className={`pb-2 px-4 font-medium transition-colors ${activeTab === 'audit' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500'}`}>
          <div className="flex items-center gap-2"><Activity size={18} /> Audit Log</div>
        </button>
        <button onClick={() => setActiveTab('config')} className={`pb-2 px-4 font-medium transition-colors ${activeTab === 'config' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500'}`}>
          <div className="flex items-center gap-2"><Settings size={18} /> System Config</div>
        </button>
      </div>

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search users by name, email, or username..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
            />
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    <th className="p-4">{t.name}</th>
                    <th className="p-4">{t.email}</th>
                    <th className="p-4">{t.phone}</th>
                    <th className="p-4">{t.position}</th>
                    <th className="p-4">{t.role}</th>
                    <th className="p-4">{t.lastLogin}</th>
                    <th className="p-4">{t.status}</th>
                    <th className="p-4 text-right">{t.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {filteredUsers.map(u => (
                    <tr key={u.uid} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <td className="p-4 font-medium">
                        <div>{u.displayName}</div>
                        <div className="text-xs text-gray-500">@{u.username}</div>
                      </td>
                      <td className="p-4">{u.email}</td>
                      <td className="p-4">{u.phone || '-'}</td>
                      <td className="p-4">{u.position || '-'}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${u.role === 'admin' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-300' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'}`}>
                          {u.role.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-4 text-gray-500">{new Date(u.lastLogin).toLocaleString()}</td>
                      <td className="p-4">
                        <span className={`flex items-center gap-1 text-xs font-bold ${u.isActive ? 'text-green-600' : 'text-red-500'}`}>
                          {u.isActive ? <Check size={14} /> : <X size={14} />}
                          {u.isActive ? t.active : t.inactive}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                         {u.role !== 'admin' && (
                           <button 
                            onClick={() => handleToggleStatus(u.uid, u.isActive)}
                            className={`px-3 py-1 rounded-lg text-xs font-bold text-white ${u.isActive ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'}`}
                           >
                             {u.isActive ? 'Deactivate' : 'Activate'}
                           </button>
                         )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* AUDIT TAB */}
      {activeTab === 'audit' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr>
                <th className="p-4">Timestamp</th>
                <th className="p-4">Action</th>
                <th className="p-4">Details</th>
                <th className="p-4">Performed By (ID)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {logs.map(log => (
                <tr key={log.id}>
                  <td className="p-4 text-gray-500">{new Date(log.timestamp).toLocaleString()}</td>
                  <td className="p-4 font-mono font-semibold text-primary-600">{log.action}</td>
                  <td className="p-4">{log.details}</td>
                  <td className="p-4 font-mono text-xs text-gray-500">{log.performedBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CONFIG TAB */}
      {activeTab === 'config' && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="mb-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-4 rounded-lg flex items-start gap-3">
             <AlertTriangle className="text-yellow-600 flex-shrink-0" />
             <div className="text-sm text-yellow-800 dark:text-yellow-200">
               <strong>Advanced Configuration:</strong> Updating these values here will store them in the database for reference or dynamic loading, but changing the currently active Firebase connection usually requires a code update and redeployment. Proceed with caution.
             </div>
          </div>
          
          <form onSubmit={handleSaveConfig} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Object.keys(fbConfig).map((key) => (
              <div key={key}>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </label>
                <input 
                  type="text" 
                  value={(fbConfig as any)[key]}
                  onChange={e => setFbConfig({...fbConfig, [key]: e.target.value})}
                  className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900"
                />
              </div>
            ))}
            <div className="md:col-span-2 flex justify-end">
              <button type="submit" className="bg-primary-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-primary-700">
                <Save size={18} /> Save Configuration
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
