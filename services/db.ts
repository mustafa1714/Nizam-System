
import { 
  collection, addDoc, updateDoc, deleteDoc, doc, getDoc, setDoc,
  query, where, onSnapshot, FirestoreError, getDocs, orderBy, limit 
} from 'firebase/firestore';
import { db } from '../firebase';
import { Client, Project, Task, UserProfile, AuditLog, FirebaseConfig } from '../types';

// Helper to get collection reference
const getColl = (name: string) => collection(db, name);

// Helper for error handling
const handleError = (error: FirestoreError, context: string) => {
  if (error.code === 'permission-denied') {
    console.warn(`PERMISSION DENIED in ${context}: Check Firestore Rules.`);
  } else {
    console.error(`Firestore Error in ${context}:`, error);
  }
};

/* 
  SECURITY RULES (Copy to Firestore Console):
  
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      
      // Helper: Check if user is Admin
      // SAFER VERSION: Checks if doc exists first to avoid evaluation errors
      function isAdmin() {
        return request.auth != null && 
          exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
          get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
      }
      
      // Helper: Check if user is Owner
      function isOwner(userId) {
        return request.auth != null && request.auth.uid == userId;
      }

      // --- Users Collection ---
      match /users/{userId} {
        // Allow get (single doc) if owner or admin
        allow get: if isOwner(userId) || isAdmin();
        
        // Allow list (queries) ONLY if admin OR if the query is limited to 1 (for uniqueness/empty checks)
        // This works for unauthenticated users too (needed for first-run check)
        allow list: if isAdmin() || (request.query.limit <= 1);
        
        // Allow create if owner (Registration)
        allow create: if isOwner(userId);
        
        // Allow update if owner (but prevent changing role/active status) OR admin
        allow update: if (isOwner(userId) && !request.resource.data.diff(resource.data).affectedKeys().hasAny(['role', 'isActive'])) 
                      || isAdmin();
        
        // Only admin can delete users
        allow delete: if isAdmin();
      }
      
      // --- App Collections (Clients, Projects, Tasks) ---
      match /clients/{docId} {
        allow read, write: if isOwner(resource.data.userId) || (request.method == 'create' && isOwner(request.resource.data.userId)) || isAdmin();
      }
      match /projects/{docId} {
        allow read, write: if isOwner(resource.data.userId) || (request.method == 'create' && isOwner(request.resource.data.userId)) || isAdmin();
      }
      match /tasks/{docId} {
        allow read, write: if isOwner(resource.data.userId) || (request.method == 'create' && isOwner(request.resource.data.userId)) || isAdmin();
      }

      // --- System Collections ---
      match /audit_logs/{docId} {
        allow read: if isAdmin();
        allow create: if request.auth != null; // Allow logging actions
      }
      
      match /system_config/{docId} {
        allow read, write: if isAdmin();
      }
    }
  }
*/

// --- AUDIT LOGS ---
export const logAudit = async (action: string, details: string, performedBy: string) => {
  try {
    await addDoc(getColl('audit_logs'), {
      action,
      details,
      performedBy,
      timestamp: Date.now()
    });
  } catch (e) {
    console.warn("Failed to write audit log (permissions?)", e);
  }
};

export const subscribeAuditLogs = (callback: (data: AuditLog[]) => void) => {
  const q = query(getColl('audit_logs'), orderBy('timestamp', 'desc'), limit(100));
  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AuditLog));
    callback(data);
  }, (err) => handleError(err, 'subscribeAuditLogs'));
};

// --- USER PROFILES & AUTH HELPERS ---

export const checkIfUsersEmpty = async (): Promise<boolean> => {
  try {
    const coll = getColl('users');
    // Important: Use limit(1) to satisfy the "allow list if limit <= 1" rule
    const snapshot = await getDocs(query(coll, limit(1)));
    return snapshot.empty;
  } catch (error: any) {
    if (error.code === 'permission-denied') {
      console.warn("Permission denied checking for empty DB. Skipping auto-seed check.");
      // Fail safe: Assume NOT empty to avoid trying to overwrite things blindly
      return false;
    }
    console.error("Error checking if users empty:", error);
    return false;
  }
};

export const checkUsernameAvailability = async (username: string): Promise<boolean> => {
  try {
    const normalizedUsername = username.toLowerCase().trim();
    // Important: Use limit(1) to satisfy the "allow list if limit <= 1" rule
    const q = query(getColl('users'), where('username', '==', normalizedUsername), limit(1));
    const snapshot = await getDocs(q);
    return snapshot.empty;
  } catch (error: any) {
    if (error.code === 'permission-denied') {
      console.warn("Username check permission denied.");
      return true; // Fail safe: Let them try to register, Firebase Auth will catch email dupes at least
    }
    console.error("Error checking username:", error);
    return false;
  }
};

export const checkEmailAvailability = async (email: string): Promise<boolean> => {
  try {
    const normalizedEmail = email.toLowerCase().trim();
    // Important: Use limit(1) to satisfy the "allow list if limit <= 1" rule
    const q = query(getColl('users'), where('email', '==', normalizedEmail), limit(1));
    const snapshot = await getDocs(q);
    return snapshot.empty;
  } catch (error: any) {
    if (error.code === 'permission-denied') {
      console.warn("Email check permission denied.");
      return true;
    }
    console.error("Error checking email:", error);
    return false;
  }
};

export const createUserProfile = async (uid: string, data: Omit<UserProfile, 'uid' | 'lastLogin' | 'createdAt'>) => {
  await setDoc(doc(db, 'users', uid), {
    ...data,
    uid,
    lastLogin: new Date().toISOString(),
    createdAt: Date.now()
  });
  // Best effort audit log
  logAudit('REGISTER_USER', `New user registered: ${data.email}`, uid).catch(() => {});
};

export const updateUserLastLogin = async (uid: string) => {
  try {
    const ref = doc(db, 'users', uid);
    await updateDoc(ref, { lastLogin: new Date().toISOString() });
  } catch (e) {
    // Ignore update errors for last login (e.g. if rules prevent update)
  }
};

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) return snap.data() as UserProfile;
    return null;
  } catch (e) {
    console.warn("Error fetching profile", e);
    return null;
  }
};

// --- ADMIN ONLY FUNCTIONS ---

export const subscribeAllUsers = (callback: (data: UserProfile[]) => void) => {
  const q = query(getColl('users'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map(doc => doc.data() as UserProfile);
    callback(data);
  }, (error) => handleError(error, 'subscribeAllUsers'));
};

export const toggleUserStatus = async (adminUid: string, targetUid: string, isActive: boolean) => {
  await updateDoc(doc(db, 'users', targetUid), { isActive });
  await logAudit('TOGGLE_USER_STATUS', `User ${targetUid} set to ${isActive ? 'Active' : 'Inactive'}`, adminUid);
};

export const saveSystemConfig = async (adminUid: string, config: FirebaseConfig) => {
  await setDoc(doc(db, 'system_config', 'firebase_config'), config);
  await logAudit('UPDATE_CONFIG', 'Firebase configuration updated', adminUid);
};

export const getSystemConfig = async (): Promise<FirebaseConfig | null> => {
  try {
    const snap = await getDoc(doc(db, 'system_config', 'firebase_config'));
    if (snap.exists()) return snap.data() as FirebaseConfig;
  } catch (e) {
    // Silent fail
  }
  return null;
};

// --- CLIENTS ---
export const subscribeClients = (userId: string, callback: (data: Client[]) => void) => {
  const q = query(getColl('clients'), where('userId', '==', userId));
  return onSnapshot(q, 
    (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Client));
      callback(data);
    }, 
    (error) => handleError(error, 'subscribeClients')
  );
};

export const addClient = async (client: Omit<Client, 'id' | 'createdAt'>) => {
  return addDoc(getColl('clients'), { ...client, createdAt: Date.now() });
};

export const updateClient = async (id: string, data: Partial<Client>) => {
  return updateDoc(doc(db, 'clients', id), data);
};

export const deleteClient = async (id: string) => deleteDoc(doc(db, 'clients', id));

// --- PROJECTS ---
export const subscribeProjects = (userId: string, callback: (data: Project[]) => void) => {
  const q = query(getColl('projects'), where('userId', '==', userId));
  return onSnapshot(q, 
    (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
      callback(data);
    },
    (error) => handleError(error, 'subscribeProjects')
  );
};

export const addProject = async (project: Omit<Project, 'id'>) => {
  return addDoc(getColl('projects'), project);
};

export const updateProject = async (id: string, data: Partial<Project>) => {
  return updateDoc(doc(db, 'projects', id), data);
};

export const deleteProject = async (id: string) => deleteDoc(doc(db, 'projects', id));

// --- TASKS ---
export const subscribeTasks = (userId: string, callback: (data: Task[]) => void) => {
  const q = query(getColl('tasks'), where('userId', '==', userId));
  return onSnapshot(q, 
    (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
      callback(data);
    },
    (error) => handleError(error, 'subscribeTasks')
  );
};

export const addTask = async (task: Omit<Task, 'id'>) => {
  return addDoc(getColl('tasks'), task);
};

export const updateTask = async (id: string, data: Partial<Task>) => {
  return updateDoc(doc(db, 'tasks', id), data);
};

export const deleteTask = async (id: string) => deleteDoc(doc(db, 'tasks', id));
