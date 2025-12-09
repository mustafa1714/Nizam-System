
import React, { useState, useEffect, useCallback } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';
import { useApp } from '../contexts/AppContext';
import { checkUsernameAvailability, checkEmailAvailability, createUserProfile, checkIfUsersEmpty } from '../services/db';
import { AlertCircle, CheckCircle, Loader2, XCircle, ArrowLeft } from 'lucide-react';
import { PhoneInput } from '../components/PhoneInput';

export const Login = () => {
  const [viewState, setViewState] = useState<'login' | 'register' | 'forgot'>('login');
  
  // Login/Register Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Register Extra Fields
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [position, setPosition] = useState('');
  
  // Validation States
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const [passwordStrength, setPasswordStrength] = useState(0); // 0-4
  
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { translations: t } = useApp();

  // Debounce helper
  const debounce = (func: Function, wait: number) => {
    let timeout: any;
    return (...args: any[]) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  };

  // Check Username Availability
  const checkUsername = useCallback(debounce(async (val: string) => {
    if (val.length < 3) {
      setUsernameStatus('idle');
      return;
    }
    setUsernameStatus('checking');
    try {
      const isAvailable = await checkUsernameAvailability(val);
      setUsernameStatus(isAvailable ? 'available' : 'taken');
    } catch (e) {
      console.error(e);
      setUsernameStatus('idle');
    }
  }, 500), []);

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.toLowerCase().replace(/\s/g, '');
    setUsername(val);
    if (viewState === 'register') checkUsername(val);
  };

  // Check Email Availability (Only for Register)
  const checkEmail = useCallback(debounce(async (val: string) => {
    if (!val || !val.includes('@')) {
      setEmailStatus('idle');
      return;
    }
    setEmailStatus('checking');
    try {
      const isAvailable = await checkEmailAvailability(val);
      setEmailStatus(isAvailable ? 'available' : 'taken');
    } catch (e) {
      console.error(e);
      setEmailStatus('idle');
    }
  }, 500), []);

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    if (viewState === 'register') checkEmail(e.target.value);
    else setEmailStatus('idle');
  };

  // Password Strength Calculation
  useEffect(() => {
    if (!password) {
      setPasswordStrength(0);
      return;
    }
    let score = 0;
    if (password.length > 6) score++;
    if (password.length > 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    
    // Cap at 4
    setPasswordStrength(Math.min(score, 4));
  }, [password]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMsg('');
    setIsLoading(true);

    try {
      if (viewState === 'login') {
        // --- LOGIN FLOW ---
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        
        // Lazy Admin Seeding Logic (for demo purposes)
        if (email === 'admin@appdomain.com') {
           const existing = await checkUsernameAvailability('admin');
           if (existing) {
             await createUserProfile(userCredential.user.uid, {
               email,
               username: 'admin',
               displayName: 'System Admin',
               role: 'admin',
               isActive: true
             });
             window.location.reload(); 
           }
        }
        
        // NOTE: We do NOT set isLoading(false) here. 
        // We want the spinner to persist until the AppContext detects the user change 
        // and unmounts this Login component. This prevents UI flicker.

      } else if (viewState === 'register') {
        // --- REGISTRATION FLOW ---
        
        if (usernameStatus === 'taken') throw new Error("Username is unavailable.");
        if (emailStatus === 'taken') throw new Error("Email is already registered.");
        if (passwordStrength < 2) throw new Error("Password is too weak.");

        // Check if this is the FIRST user in the system
        let isEmpty = false;
        try {
          isEmpty = await checkIfUsersEmpty();
        } catch (e) {
          // If check fails (permission denied), assume NOT empty to fail safe
          console.warn("Could not check if users empty, defaulting to user role");
        }

        // Create Auth User
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Create Firestore Profile
        await createUserProfile(user.uid, {
          email: user.email!,
          username,
          displayName: name,
          phone,
          position,
          role: isEmpty ? 'admin' : 'user', // First user becomes admin
          isActive: true
        });

        // Send Verification Email
        await sendEmailVerification(user);
        
        setMsg("Account created! Please check your inbox to verify your email.");
        setViewState('login');
        // Reset fields
        setName(''); setUsername(''); setPhone(''); setPosition(''); setPassword('');
        setUsernameStatus('idle'); setEmailStatus('idle');
        
        // Stop loading so user can interact with the success message/login form
        setIsLoading(false);

      } else if (viewState === 'forgot') {
        // --- FORGOT PASSWORD FLOW ---
        await sendPasswordResetEmail(auth, email);
        setMsg("Password reset link sent to your email.");
        setViewState('login');
        
        // Stop loading so user can interact
        setIsLoading(false);
      }
    } catch (err: any) {
      console.error(err);
      
      // Map Firebase Error Codes to User-Friendly Messages
      const errorCode = err.code;
      let errorMessage = "An unexpected error occurred. Please try again.";

      if (errorCode === 'auth/invalid-credential') {
        errorMessage = "Incorrect email or password. Please double-check your credentials.";
      } else if (errorCode === 'auth/user-not-found') {
        errorMessage = "No account found with this email address.";
      } else if (errorCode === 'auth/wrong-password') {
        errorMessage = "Incorrect password. Please try again.";
      } else if (errorCode === 'auth/email-already-in-use') {
        errorMessage = "This email address is already in use. Please log in.";
      } else if (errorCode === 'auth/weak-password') {
        errorMessage = "Password is too weak. It should be at least 6 characters.";
      } else if (errorCode === 'auth/invalid-email') {
        errorMessage = "Please enter a valid email address.";
      } else if (errorCode === 'auth/too-many-requests') {
        errorMessage = "Access temporarily blocked due to many failed attempts. Try again later.";
      } else if (errorCode === 'auth/network-request-failed') {
        errorMessage = "Network error. Please check your internet connection.";
      } else if (errorCode === 'auth/user-disabled') {
        errorMessage = "This account has been disabled by an administrator.";
      } else if (err.message) {
        // Fallback for custom errors (like "Username is unavailable")
        errorMessage = err.message.replace('Firebase: ', '').replace('Error ', '');
      }

      setError(errorMessage);
      // Stop loading on error so user can retry
      setIsLoading(false);
    } 
  };

  const getStrengthColor = () => {
    switch (passwordStrength) {
      case 0: return 'bg-gray-200';
      case 1: return 'bg-red-500';
      case 2: return 'bg-yellow-500';
      case 3: return 'bg-blue-500';
      case 4: return 'bg-green-500';
      default: return 'bg-gray-200';
    }
  };

  const getStrengthLabel = () => {
    switch (passwordStrength) {
      case 0: return 'Too short';
      case 1: return 'Weak';
      case 2: return 'Fair';
      case 3: return 'Good';
      case 4: return 'Strong';
      default: return '';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl w-full max-w-md relative overflow-hidden">
        
        {/* Loading Overlay */}
        {isLoading && viewState === 'login' && (
           <div className="absolute inset-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm flex flex-col items-center justify-center z-20">
             <Loader2 size={48} className="animate-spin text-primary-600 mb-4" />
             <p className="text-primary-600 font-semibold animate-pulse">Authenticating...</p>
           </div>
        )}

        <h1 className="text-3xl font-bold text-center text-primary-600 mb-2">Nizam</h1>
        <p className="text-center text-gray-500 mb-8">
          {viewState === 'login' && t.welcome}
          {viewState === 'register' && 'Create new account'}
          {viewState === 'forgot' && 'Reset Password'}
        </p>
        
        {error && (
          <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-200 p-3 rounded-lg mb-4 text-sm flex items-center gap-2 animate-pulse">
            <AlertCircle size={16} /> {error}
          </div>
        )}
        
        {msg && (
          <div className="bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-200 p-3 rounded-lg mb-4 text-sm flex items-center gap-2">
            <CheckCircle size={16} /> {msg}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          
          {viewState === 'register' && (
            <>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">{t.name} <span className="text-red-500">*</span></label>
                <input type="text" required value={name} onChange={e => setName(e.target.value)}
                  className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white" />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Username <span className="text-red-500">*</span></label>
                <div className="relative">
                  <input 
                    type="text" 
                    required 
                    value={username} 
                    onChange={handleUsernameChange}
                    className={`w-full p-3 rounded-lg border ${usernameStatus === 'taken' ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-700 dark:text-white`}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {usernameStatus === 'checking' && <Loader2 size={18} className="animate-spin text-gray-400" />}
                    {usernameStatus === 'available' && <CheckCircle size={18} className="text-green-500" />}
                    {usernameStatus === 'taken' && <XCircle size={18} className="text-red-500" />}
                  </div>
                </div>
                {usernameStatus === 'taken' && <p className="text-xs text-red-500 mt-1">Username is already taken</p>}
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium mb-1 dark:text-gray-300">{t.email} <span className="text-red-500">*</span></label>
            <div className="relative">
              <input 
                type="email" 
                required 
                value={email} 
                onChange={handleEmailChange}
                className={`w-full p-3 rounded-lg border ${emailStatus === 'taken' && viewState === 'register' ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-700 dark:text-white`} 
              />
              {viewState === 'register' && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {emailStatus === 'checking' && <Loader2 size={18} className="animate-spin text-gray-400" />}
                  {emailStatus === 'available' && <CheckCircle size={18} className="text-green-500" />}
                  {emailStatus === 'taken' && <XCircle size={18} className="text-red-500" />}
                </div>
              )}
            </div>
            {viewState === 'register' && emailStatus === 'taken' && <p className="text-xs text-red-500 mt-1">Email is already registered</p>}
          </div>

          {viewState === 'register' && (
            <>
              <div>
                <PhoneInput 
                  label={t.phone} 
                  value={phone} 
                  onChange={setPhone} 
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">{t.position}</label>
                <input type="text" value={position} onChange={e => setPosition(e.target.value)}
                  className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white" placeholder="e.g. Manager" />
              </div>
            </>
          )}

          {viewState !== 'forgot' && (
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">Password <span className="text-red-500">*</span></label>
              <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white" minLength={6} />
              
              {viewState === 'register' && password.length > 0 && (
                <div className="mt-2">
                  <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-300 ${getStrengthColor()}`} 
                      style={{ width: `${(passwordStrength / 4) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1 text-right">{getStrengthLabel()}</p>
                </div>
              )}
            </div>
          )}

          <button 
            type="submit" 
            disabled={isLoading || (viewState === 'register' && (usernameStatus === 'taken' || emailStatus === 'taken' || passwordStrength < 2))}
            className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg transition-colors flex justify-center items-center mt-6"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : 
             (viewState === 'login' ? t.login : 
              viewState === 'register' ? 'Register' : 'Send Reset Link')}
          </button>
        </form>

        <div className="mt-6 text-center text-sm space-y-2">
          {viewState === 'login' && (
            <>
              <p className="text-gray-500">
                Don't have an account? <button onClick={() => { setViewState('register'); setError(''); }} className="text-primary-600 font-medium hover:underline">Register Now</button>
              </p>
              <button onClick={() => { setViewState('forgot'); setError(''); }} className="text-gray-400 hover:text-gray-600 text-xs">Forgot Password?</button>
            </>
          )}
          
          {viewState === 'register' && (
             <p className="text-gray-500">
               Already have an account? <button onClick={() => { setViewState('login'); setError(''); }} className="text-primary-600 font-medium hover:underline">Login</button>
             </p>
          )}

          {viewState === 'forgot' && (
            <button onClick={() => { setViewState('login'); setError(''); }} className="flex items-center justify-center gap-1 mx-auto text-gray-500 hover:text-gray-700">
              <ArrowLeft size={14} /> Back to Login
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
