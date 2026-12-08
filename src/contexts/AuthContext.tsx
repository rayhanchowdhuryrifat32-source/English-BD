import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  onSnapshot,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleAuthProvider,
  PRIMARY_ADMIN_EMAIL,
  OperationType,
  handleFirestoreError,
} from '../lib/firebase';

export interface UserProfileData {
  uid: string;
  displayName: string;
  email: string;
  learningGoal: string;
  currentLevel: number;
  streakDays: number;
  totalPoints: number;
  lastActiveDate: string;
  completedLessonIds: string[];
  learnedWordIds: string[];
  recentlyViewedIds: string[];
  subscriptionTier: 'free' | 'premium';
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfileData | null;
  authReady: boolean;
  isAdmin: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      setUser(firebaseUser);
      setAuthError(null);

      if (!firebaseUser) {
        setProfile(null);
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      const uid = firebaseUser.uid;
      const email = firebaseUser.email || '';
      const isPrimaryAdmin =
        Boolean(firebaseUser.emailVerified) && email === PRIMARY_ADMIN_EMAIL;

      try {
        // Check admin collection if not already primary admin
        if (isPrimaryAdmin) {
          setIsAdmin(true);
        } else {
          try {
            const adminDoc = await getDoc(doc(db, 'admins', uid));
            setIsAdmin(adminDoc.exists());
          } catch {
            setIsAdmin(false);
          }
        }

        // Ensure profile document exists
        const userRef = doc(db, 'users', uid);
        const existingSnap = await getDoc(userRef);

        if (!existingSnap.exists()) {
          const today = new Date().toISOString().slice(0, 10);
          await setDoc(userRef, {
            uid,
            displayName: clampString(firebaseUser.displayName || 'English BD Learner', 120),
            email: clampString(email || `${uid}@englishbd.app`, 200),
            learningGoal: 'দৈনন্দিন ও কর্মক্ষেত্রের ইংরেজি',
            currentLevel: 1,
            streakDays: 0,
            totalPoints: 0,
            lastActiveDate: today,
            completedLessonIds: [],
            learnedWordIds: [],
            recentlyViewedIds: [],
            subscriptionTier: 'free',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        unsubscribeProfile = onSnapshot(
          userRef,
          (snap) => {
            if (snap.exists()) {
              const data = snap.data();
              setProfile({
                uid: data.uid,
                displayName: data.displayName || 'English BD Learner',
                email: data.email || email,
                learningGoal: data.learningGoal || 'দৈনন্দিন ইংরেজি',
                currentLevel: Number(data.currentLevel || 1),
                streakDays: Number(data.streakDays || 0),
                totalPoints: Number(data.totalPoints || 0),
                lastActiveDate: data.lastActiveDate || '',
                completedLessonIds: Array.isArray(data.completedLessonIds)
                  ? data.completedLessonIds
                  : [],
                learnedWordIds: Array.isArray(data.learnedWordIds)
                  ? data.learnedWordIds
                  : [],
                recentlyViewedIds: Array.isArray(data.recentlyViewedIds)
                  ? data.recentlyViewedIds
                  : [],
                subscriptionTier: data.subscriptionTier === 'premium' ? 'premium' : 'free',
              });
            }
            setAuthReady(true);
          },
          (err) => {
            console.warn('Profile listener error:', err);
            setAuthReady(true);
          }
        );
      } catch (err) {
        console.warn('User profile sync error:', err);
        setAuthReady(true);
      }
    });

    return () => {
      if (unsubscribeProfile) unsubscribeProfile();
      unsubscribeAuth();
    };
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err: any) {
      console.error('Google Sign-In failed:', err);
      setAuthError('লগইন সম্পন্ন করা যায়নি। পপ-আপ অনুমতি দিয়ে আবার চেষ্টা করুন।');
      throw err;
    }
  };

  const logout = async () => {
    setAuthError(null);
    try {
      await signOut(auth);
      setProfile(null);
      setIsAdmin(false);
    } catch (err) {
      console.error('Logout error:', err);
      setAuthError('লগআউট করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    }
  };

  const getIdToken = async (): Promise<string | null> => {
    if (!auth.currentUser) return null;
    try {
      return await auth.currentUser.getIdToken();
    } catch {
      return null;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        isAdmin,
        authError,
        signInWithGoogle,
        logout,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
