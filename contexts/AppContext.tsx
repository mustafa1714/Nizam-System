
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { onAuthStateChanged, User, signOut as firebaseSignOut, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import { Language, Theme, UserProfile } from '../types';
import { getUserProfile, updateUserLastLogin, checkIfUsersEmpty, createUserProfile } from '../services/db';

interface AppContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  theme: Theme;
  language: Language;
  toggleTheme: () => void;
  toggleLanguage: () => void;
  logout: () => Promise<void>;
  translations: Record<string, string>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const dictionary = {
  en: {
    dashboard: "Dashboard",
    projects: "Projects",
    clients: "Clients",
    calendar: "Calendar",
    pomodoro: "Pomodoro",
    settings: "Settings",
    analytics: "Analytics",
    admin: "Admin Panel",
    login: "Login",
    logout: "Logout",
    welcome: "Welcome to Nizam",
    addProject: "Add Project",
    addClient: "Add Client",
    addTask: "Add Task",
    name: "Name",
    email: "Email",
    phone: "Phone",
    status: "Status",
    actions: "Actions",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    totalProjects: "Total Projects",
    activeTasks: "Active Tasks",
    completedTasks: "Completed Tasks",
    clientList: "Client List",
    projectList: "Project List",
    start: "Start",
    pause: "Pause",
    reset: "Reset",
    theme: "Theme",
    language: "Language",
    dark: "Dark",
    light: "Light",
    arabic: "Arabic",
    english: "English",
    startDate: "Start Date",
    endDate: "End Date",
    client: "Client",
    project: "Project",
    required: "Required",
    description: "Description",
    time: "Time",
    position: "Position",
    role: "Role",
    lastLogin: "Last Login",
    active: "Active",
    inactive: "Inactive",
    verifyEmail: "Please verify your email",
    accountInactive: "Your account is inactive. Contact Admin."
  },
  ar: {
    dashboard: "لوحة التحكم",
    projects: "المشاريع",
    clients: "العملاء",
    calendar: "التقويم",
    pomodoro: "بومودورو",
    settings: "الإعدادات",
    analytics: "التحليلات",
    admin: "لوحة المسؤول",
    login: "تسجيل الدخول",
    logout: "تسجيل الخروج",
    welcome: "مرحباً بك في نظام",
    addProject: "إضافة مشروع",
    addClient: "إضافة عميل",
    addTask: "إضافة مهمة",
    name: "الاسم",
    email: "البريد الإلكتروني",
    phone: "الهاتف",
    status: "الحالة",
    actions: "إجراءات",
    save: "حفظ",
    cancel: "إلغاء",
    delete: "حذف",
    totalProjects: "إجمالي المشاريع",
    activeTasks: "مهام نشطة",
    completedTasks: "مهام مكتملة",
    clientList: "قائمة العملاء",
    projectList: "قائمة المشاريع",
    start: "بدء",
    pause: "إيقاف",
    reset: "إعادة تعيين",
    theme: "السمة",
    language: "اللغة",
    dark: "داكن",
    light: "فاتح",
    arabic: "العربية",
    english: "الإنجليزية",
    startDate: "تاريخ البدء",
    endDate: "تاريخ الانتهاء",
    client: "العميل",
    project: "المشروع",
    required: "مطلوب",
    description: "الوصف",
    time: "الوقت",
    position: "المنصب",
    role: "الصلاحية",
    lastLogin: "آخر دخول",
    active: "نشط",
    inactive: "غير نشط",
    verifyEmail: "يرجى تأكيد بريدك الإلكتروني",
    accountInactive: "حسابك غير نشط. اتصل بالمسؤول."
  }
};

export const AppProvider = ({ children }: { children?: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<Theme>('light');
  const [language, setLanguage] = useState<Language>('en');

  // Automatic Admin Seeding
  useEffect(() => {
    const seedAdmin = async () => {
      try {
        const isEmpty = await checkIfUsersEmpty();
        if (isEmpty) {
          const email = 'admin@admin.admin';
          const password = 'admin123';
          const adminProfileData = {
            username: 'admin',
            email,
            displayName: 'System Administrator',
            role: 'admin' as const,
            isActive: true,
            position: 'Super Admin'
          };

          try {
             // Attempt to create new auth user
             const { user: newUser } = await createUserWithEmailAndPassword(auth, email, password);
             await createUserProfile(newUser.uid, adminProfileData);
             console.log("System Admin seeded successfully.");
          } catch(err: any) {
             if (err.code === 'auth/email-already-in-use') {
                // If Auth user exists but DB is empty, try logging in to seed DB
                try {
                  const { user: existingUser } = await signInWithEmailAndPassword(auth, email, password);
                  await createUserProfile(existingUser.uid, adminProfileData);
                  console.log("System Admin DB profile seeded for existing Auth user.");
                } catch (signInError) {
                  console.error("Admin exists in Auth but cannot sign in to seed DB (wrong password?)", signInError);
                }
             } else {
               console.error("Failed to seed admin user:", err);
             }
          }
        }
      } catch (e) {
        console.warn("Auto-seeding check skipped or failed (likely permission issues if not admin):", e);
      }
    };

    seedAdmin();
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        // Fetch extended profile
        try {
          const profile = await getUserProfile(u.uid);
          
          if (profile) {
            if (!profile.isActive) {
              await firebaseSignOut(auth);
              setUser(null);
              setUserProfile(null);
              alert(language === 'ar' ? 'حسابك معطل' : 'Your account is inactive');
              setLoading(false);
              return;
            }
            await updateUserLastLogin(u.uid);
            setUserProfile(profile);
            setUser(u);
          } else {
            // Handle case where auth exists but profile doc doesn't
            // This might happen if seeding failed halfway or manual auth creation
            console.warn('User authenticated but no profile found');
            setUser(u); 
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
          setUser(u);
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, [language]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
    root.setAttribute('lang', language);
  }, [language]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');
  const toggleLanguage = () => setLanguage(prev => prev === 'en' ? 'ar' : 'en');
  const logout = async () => {
    await firebaseSignOut(auth);
    setUser(null);
    setUserProfile(null);
  };

  const t = (key: string) => dictionary[language][key as keyof typeof dictionary['en']] || key;

  return (
    <AppContext.Provider value={{ 
      user, userProfile, loading, theme, language, 
      toggleTheme, toggleLanguage, logout, 
      translations: new Proxy({}, { get: (_, prop) => t(String(prop)) }) as any
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};
