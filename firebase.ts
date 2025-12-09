import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyCsTZihgxb4Pa9GNlw4V5RA0QgazlfkQlw",
  authDomain: "productivity-system-v2.firebaseapp.com",
  projectId: "productivity-system-v2",
  storageBucket: "productivity-system-v2.firebasestorage.app",
  messagingSenderId: "1596241320",
  appId: "1:1596241320:web:40ce53ef58f0f93163199d",
  measurementId: "G-CCVSYV6BZ9"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const analytics = getAnalytics(app);