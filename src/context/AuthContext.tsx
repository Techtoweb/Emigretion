import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { sanitizeString, VALIDATION_LIMITS } from '../lib/validation';
import type { UserProfile, UserRole } from '../types/domain';
import { ADMIN_ROLES, STAFF_ROLES } from '../config/routes';

interface AuthContextValue {
  authReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  effectiveRole: UserRole | null;
  isAdmin: boolean;
  isStaff: boolean;
  signingIn: boolean;
  authError: string | null;
  signInWithGoogle: (preferredPortal?: 'candidate' | 'employer') => Promise<UserRole | null>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  getDefaultPortalPath: (role?: UserRole | null) => string;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function getPortalHomeForRole(role?: UserRole | null): string {
  if (!role) return '/login';
  if (ADMIN_ROLES.includes(role)) return '/admin';
  if (STAFF_ROLES.includes(role)) return '/staff/dashboard';
  if (role === 'employer') return '/employer/dashboard';
  return '/candidate/dashboard';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [adminRole, setAdminRole] = useState<UserRole | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadOrCreateUserProfile = useCallback(async (firebaseUser: User): Promise<UserRole> => {
    const isBootstrappedAdmin =
      Boolean(firebaseUser.emailVerified) &&
      firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

    // Check trusted /admins/{uid} marker without trusting client claims
    let resolvedAdminRole: UserRole | null = isBootstrappedAdmin ? 'super_admin' : null;
    try {
      const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
      if (adminSnap.exists()) {
        const data = adminSnap.data() as { role?: UserRole };
        if (data.role && ADMIN_ROLES.includes(data.role)) {
          resolvedAdminRole = data.role;
        }
      }
    } catch {
      // Non-admin users may receive permission denied if marker does not exist; ignore safely.
    }
    setAdminRole(resolvedAdminRole);

    const userPath = `users/${firebaseUser.uid}`;
    try {
      const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (snap.exists()) {
        const loaded = { ...(snap.data() as UserProfile), uid: snap.id };
        setProfile(loaded);
        return resolvedAdminRole ?? loaded.role;
      }

      // First-time sign-in: ALWAYS assign non-privileged 'candidate' in Firestore
      // (Firestore rules forbid self-assigning admin/staff roles on client create).
      const newProfile = {
        uid: firebaseUser.uid,
        email: sanitizeString((firebaseUser.email || '').toLowerCase(), VALIDATION_LIMITS.emailMaxLength),
        displayName: sanitizeString(firebaseUser.displayName || 'CareerBridge Member', VALIDATION_LIMITS.nameMaxLength),
        role: 'candidate' as UserRole,
        accountStatus: 'active' as const,
        emailVerified: Boolean(firebaseUser.emailVerified),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (firebaseUser.emailVerified) {
        await setDoc(doc(db, 'users', firebaseUser.uid), newProfile);
      }

      const clientProfile: UserProfile = {
        ...newProfile,
        role: resolvedAdminRole ?? 'candidate',
      };
      setProfile(clientProfile);
      return resolvedAdminRole ?? 'candidate';
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, userPath);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError(null);
      if (!nextUser) {
        setProfile(null);
        setAdminRole(null);
        setAuthReady(true);
        return;
      }
      try {
        await loadOrCreateUserProfile(nextUser);
      } catch (err) {
        console.error('Failed to sync user profile:', err);
        setAuthError('Unable to load your account profile right now. Please try again.');
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, [loadOrCreateUserProfile]);

  const signInWithGoogle = useCallback(
    async (preferredPortal?: 'candidate' | 'employer'): Promise<UserRole | null> => {
      setSigningIn(true);
      setAuthError(null);
      try {
        const result = await signInWithPopup(auth, googleProvider);
        const role = await loadOrCreateUserProfile(result.user);
        if (preferredPortal === 'employer' && role === 'candidate') {
          // Employers submit verification first or are elevated by Admin
          return role;
        }
        return role;
      } catch (error) {
        const message =
          error instanceof Error && error.message.includes('popup-closed-by-user')
            ? 'Sign-in window was closed before completion.'
            : 'Unable to complete Google sign-in. Please allow popups and try again.';
        setAuthError(message);
        return null;
      } finally {
        setSigningIn(false);
      }
    },
    [loadOrCreateUserProfile],
  );

  const logout = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
    setAdminRole(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    await loadOrCreateUserProfile(auth.currentUser);
  }, [loadOrCreateUserProfile]);

  const effectiveRole: UserRole | null = user
    ? adminRole ?? profile?.role ?? 'candidate'
    : null;

  const value: AuthContextValue = {
    authReady,
    user,
    profile,
    effectiveRole,
    isAdmin: Boolean(effectiveRole && ADMIN_ROLES.includes(effectiveRole)),
    isStaff: Boolean(effectiveRole && STAFF_ROLES.includes(effectiveRole)),
    signingIn,
    authError,
    signInWithGoogle,
    logout,
    refreshProfile,
    getDefaultPortalPath: (role) => getPortalHomeForRole(role ?? effectiveRole),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
