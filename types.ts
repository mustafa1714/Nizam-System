
export interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  userId: string;
  createdAt: number;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  clientId: string; // Links to Client
  userId: string;
  startDate: string; // ISO String
  endDate: string; // ISO String
  status: 'active' | 'completed' | 'on-hold';
  color: string;
}

export interface Task {
  id: string;
  name: string;
  projectId: string; // Links to Project
  userId: string;
  startTime: string; // ISO String
  endTime: string; // ISO String
  isCompleted: boolean;
  isPomodoro: boolean;
}

export type Language = 'en' | 'ar';
export type Theme = 'light' | 'dark';
export type UserRole = 'admin' | 'user';

export interface UserProfile {
  uid: string;
  email: string;
  username: string;
  displayName: string;
  phone?: string;
  position?: string;
  role: UserRole;
  isActive: boolean;
  lastLogin: string; // ISO String
  createdAt: number;
}

export interface AuditLog {
  id: string;
  action: string; // e.g., 'LOGIN', 'CREATE_PROJECT', 'DEACTIVATE_USER'
  details: string;
  performedBy: string; // User ID or Email
  timestamp: number;
}

export interface AppSettings {
  language: Language;
  theme: Theme;
}

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}
