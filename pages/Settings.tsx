
import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { Moon, Sun, Languages, Lock, AlertCircle, CheckCircle, Loader2, Save } from 'lucide-react';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';

export const Settings = () => {
  const { theme, toggleTheme, language, toggleLanguage, translations: t, user, userProfile } = useApp();
  const isRtl = language === 'ar';

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [isPwdLoading, setIsPwdLoading] = useState(false);

  // Admin Config State
  const [fbConfig, setFbConfig] = useState<any>({}); // Placeholder if needed

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg('');
    setPwdError('');
    
    if (newPassword !== confirmPassword) {
      setPwdError(language === 'ar' ? 'كلمات المرور الجديدة غير متطابقة' : "New passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
        setPwdError(language === 'ar' ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' : "Password must be at least 6 characters");
        return;
    }

    setIsPwdLoading(true);

    try {
      if (!user || !user.email) throw new Error("User not authenticated");

      // Re-authenticate
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);

      // Update
      await updatePassword(user, newPassword);

      setPwdMsg(language === 'ar' ? 'تم تحديث كلمة المرور بنجاح' : "Password updated successfully");
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setPwdError(language === 'ar' ? 'كلمة المرور الحالية غير صحيحة' : "Current password is incorrect");
      } else if (err.code === 'auth/weak-password') {
        setPwdError(language === 'ar' ? 'كلمة المرور ضعيفة جداً' : "Password is too weak");
      } else if (err.code === 'auth/too-many-requests') {
        setPwdError(language === 'ar' ? 'محاولات كثيرة جداً. حاول لاحقاً.' : "Too many attempts. Try again later.");
      } else {
        setPwdError(language === 'ar' ? 'فشل تحديث كلمة المرور: ' + err.message : "Failed to update password: " + err.message);
      }
    } finally {
      setIsPwdLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-10">
      <h1 className="text-3xl font-bold">{t.settings}</h1>

      {/* Preferences Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-semibold mb-1">Preferences</h2>
          <p className="text-sm text-gray-500">Customize your experience</p>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Theme */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg">
                {theme === 'light' ? <Sun size={20} /> : <Moon size={20} />}
              </div>
              <div>
                <p className="font-medium">{t.theme}</p>
                <p className="text-sm text-gray-500">{theme === 'light' ? t.light : t.dark}</p>
              </div>
            </div>
            <button 
              onClick={toggleTheme}
              className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200 dark:bg-gray-600 transition-colors focus:outline-none"
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                theme === 'dark' 
                  ? (isRtl ? '-translate-x-6' : 'translate-x-6') 
                  : (isRtl ? '-translate-x-1' : 'translate-x-1')
              }`} />
            </button>
          </div>

          {/* Language */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-lg">
                <Languages size={20} />
              </div>
              <div>
                <p className="font-medium">{t.language}</p>
                <p className="text-sm text-gray-500">{language === 'en' ? t.english : t.arabic}</p>
              </div>
            </div>
            <button 
              onClick={toggleLanguage}
              className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm font-medium"
            >
              Switch to {language === 'en' ? 'Arabic' : 'English'}
            </button>
          </div>
        </div>
      </div>

      {/* Security Section (Change Password) */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-semibold mb-1 flex items-center gap-2">
            <Lock size={20} className="text-primary-600" />
            {language === 'ar' ? 'الأمان' : 'Security'}
          </h2>
          <p className="text-sm text-gray-500">
            {language === 'ar' ? 'تحديث كلمة المرور الخاصة بك' : 'Update your password'}
          </p>
        </div>
        
        <div className="p-6">
          {pwdError && (
            <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-200 p-3 rounded-lg mb-4 text-sm flex items-center gap-2">
              <AlertCircle size={16} /> {pwdError}
            </div>
          )}
          
          {pwdMsg && (
            <div className="bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-200 p-3 rounded-lg mb-4 text-sm flex items-center gap-2">
              <CheckCircle size={16} /> {pwdMsg}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">
                {language === 'ar' ? 'كلمة المرور الحالية' : 'Current Password'}
              </label>
              <input 
                type="password" 
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">
                {language === 'ar' ? 'كلمة المرور الجديدة' : 'New Password'}
              </label>
              <input 
                type="password" 
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 dark:text-white"
                minLength={6}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">
                {language === 'ar' ? 'تأكيد كلمة المرور الجديدة' : 'Confirm New Password'}
              </label>
              <input 
                type="password" 
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 dark:text-white"
              />
            </div>
            
            <button 
              type="submit" 
              disabled={isPwdLoading}
              className="bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg flex items-center gap-2"
            >
              {isPwdLoading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
              {language === 'ar' ? 'تحديث كلمة المرور' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>

      {userProfile?.role === 'admin' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="p-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
            <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Firebase Configuration</h2>
          </div>
          <div className="p-6">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Connected Project Details
            </p>
            <div className="bg-gray-100 dark:bg-gray-900 p-4 rounded-lg text-xs overflow-x-auto font-mono space-y-2">
              <div>
                <span className="text-gray-500 block">Project ID</span>
                <span className="text-gray-900 dark:text-gray-200">productivity-system-v2</span>
              </div>
              <div>
                <span className="text-gray-500 block">Auth Domain</span>
                <span className="text-gray-900 dark:text-gray-200">productivity-system-v2.firebaseapp.com</span>
              </div>
              <div>
                <span className="text-gray-500 block">App ID</span>
                <span className="text-gray-900 dark:text-gray-200">1:1596241320:web:40ce53ef58f0f93163199d</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
