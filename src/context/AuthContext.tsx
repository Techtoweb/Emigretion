import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  RecaptchaVerifier,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  updateProfile,
  type ConfirmationResult,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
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

interface ProfileSeedOverrides {
  displayName?: string;
  phone?: string;
  email?: string;
  nationality?: string;
}

const PENDING_PROFILE_PREFIX = 'cb_pending_profile_';

function readStoredPendingProfile(uid: string): ProfileSeedOverrides | null {
  try {
    const raw = window.localStorage.getItem(`${PENDING_PROFILE_PREFIX}${uid}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ProfileSeedOverrides;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function saveStoredPendingProfile(uid: string, data: ProfileSeedOverrides): void {
  try {
    window.localStorage.setItem(`${PENDING_PROFILE_PREFIX}${uid}`, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

function clearStoredPendingProfile(uid: string): void {
  try {
    window.localStorage.removeItem(`${PENDING_PROFILE_PREFIX}${uid}`);
  } catch {
    // Ignore storage errors
  }
}

interface AuthContextValue {
  authReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  effectiveRole: UserRole | null;
  isAccountVerified: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  signingIn: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: (
    preferredPortal?: 'candidate' | 'employer',
    overrides?: Pick<ProfileSeedOverrides, 'nationality'>,
  ) => Promise<UserRole | null>;
  signUpWithEmail: (input: {
    displayName: string;
    nationality?: string;
    email: string;
    phone?: string;
    password: string;
  }) => Promise<{ ok: boolean; needsVerification: boolean; role: UserRole | null }>;
  signInWithEmail: (email: string, password: string) => Promise<UserRole | null>;
  sendPhoneOtp: (phoneNumber: string, recaptchaContainerId: string) => Promise<ConfirmationResult | null>;
  confirmPhoneOtp: (
    confirmation: ConfirmationResult,
    otpCode: string,
    overrides?: ProfileSeedOverrides,
  ) => Promise<UserRole | null>;
  sendPasswordReset: (email: string) => Promise<boolean>;
  resendVerificationEmail: () => Promise<boolean>;
  reloadVerificationStatus: () => Promise<boolean>;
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

function mapFirebaseAuthError(error: unknown, fallback: string): string {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw.includes('popup-closed-by-user')) {
    return 'Sign-in window was closed before completion.';
  }
  if (raw.includes('email-already-in-use')) {
    return 'An account already exists with this email address. Please login instead.';
  }
  if (raw.includes('invalid-credential') || raw.includes('wrong-password') || raw.includes('user-not-found')) {
    return 'Incorrect email address or password. Please check your credentials and try again.';
  }
  if (raw.includes('weak-password')) {
    return 'Password must be at least 6 characters long.';
  }
  if (raw.includes('invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (raw.includes('invalid-phone-number')) {
    return 'Enter a valid phone number with country code (e.g. +8801712345678).';
  }
  if (raw.includes('invalid-verification-code')) {
    return 'The 6-digit OTP code is incorrect. Please check and try again.';
  }
  if (raw.includes('code-expired')) {
    return 'The OTP code expired. Please request a new code.';
  }
  if (raw.includes('too-many-requests')) {
    return 'Too many attempts. Please wait a few minutes before trying again.';
  }
  if (raw.includes('operation-not-allowed')) {
    return 'This sign-in method is not enabled yet in Firebase Authentication Console (enable Email/Password or Phone under Sign-in method).';
  }
  return fallback;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [adminRole, setAdminRole] = useState<UserRole | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const pendingOverridesRef = useRef<ProfileSeedOverrides | null>(null);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const loadOrCreateUserProfile = useCallback(
    async (firebaseUser: User, overrides?: ProfileSeedOverrides): Promise<UserRole> => {
      const storedOverrides = readStoredPendingProfile(firebaseUser.uid);
      const refOverrides = pendingOverridesRef.current;
      const mergedOverrides: ProfileSeedOverrides = {
        displayName: overrides?.displayName ?? refOverrides?.displayName ?? storedOverrides?.displayName,
        phone: overrides?.phone ?? refOverrides?.phone ?? storedOverrides?.phone,
        email: overrides?.email ?? refOverrides?.email ?? storedOverrides?.email,
        nationality: overrides?.nationality ?? refOverrides?.nationality ?? storedOverrides?.nationality,
      };

      const isVerifiedSession = Boolean(firebaseUser.emailVerified || firebaseUser.phoneNumber);
      const isVerifiedSuperAdmin =
        Boolean(firebaseUser.emailVerified) &&
        firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

      const resolvedAdminRole: UserRole | null = isVerifiedSuperAdmin ? 'super_admin' : null;
      setAdminRole(resolvedAdminRole);

      const userPath = `users/${firebaseUser.uid}`;
      try {
        const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (snap.exists()) {
          const loaded = { ...(snap.data() as UserProfile), uid: snap.id };
          const safeLoadedRole: UserRole = isVerifiedSuperAdmin
            ? 'super_admin'
            : ADMIN_ROLES.includes(loaded.role)
              ? 'candidate'
              : loaded.role;
          const sanitizedProfile: UserProfile = {
            ...loaded,
            role: safeLoadedRole,
          };
          const patch: Record<string, unknown> = {};
          if (mergedOverrides.nationality && !loaded.nationality) {
            patch.nationality = sanitizeString(mergedOverrides.nationality, 80);
          }
          if (mergedOverrides.phone && !loaded.phone) {
            patch.phone = sanitizeString(mergedOverrides.phone, VALIDATION_LIMITS.phoneMaxLength);
          }
          if (
            mergedOverrides.displayName &&
            (!loaded.displayName || loaded.displayName.startsWith('Member ('))
          ) {
            patch.displayName = sanitizeString(mergedOverrides.displayName, VALIDATION_LIMITS.nameMaxLength);
          }

          if (Object.keys(patch).length > 0 && isVerifiedSession) {
            patch.updatedAt = serverTimestamp();
            await updateDoc(doc(db, 'users', firebaseUser.uid), patch);
            Object.assign(sanitizedProfile, patch);
          }

          if (isVerifiedSession) {
            pendingOverridesRef.current = null;
            clearStoredPendingProfile(firebaseUser.uid);
          }
          setProfile(sanitizedProfile);
          return resolvedAdminRole ?? safeLoadedRole;
        }

        const resolvedEmail = sanitizeString(
          (mergedOverrides.email || firebaseUser.email || '').toLowerCase(),
          VALIDATION_LIMITS.emailMaxLength,
        );
        const resolvedPhone = sanitizeString(
          mergedOverrides.phone || firebaseUser.phoneNumber || '',
          VALIDATION_LIMITS.phoneMaxLength,
        );
        const resolvedName = sanitizeString(
          mergedOverrides.displayName ||
            firebaseUser.displayName ||
            (resolvedPhone ? `Member (${resolvedPhone.slice(-4)})` : 'CareerBridge Member'),
          VALIDATION_LIMITS.nameMaxLength,
        );
        const resolvedNationality = mergedOverrides.nationality
          ? sanitizeString(mergedOverrides.nationality, 80)
          : '';

        // First-time sign-in: ALWAYS assign non-privileged 'candidate' in Firestore
        const newProfile: Record<string, unknown> = {
          uid: firebaseUser.uid,
          displayName: resolvedName,
          role: 'candidate' as UserRole,
          accountStatus: 'active' as const,
          emailVerified: Boolean(firebaseUser.emailVerified),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (resolvedEmail) {
          newProfile.email = resolvedEmail;
        }
        if (resolvedPhone) {
          newProfile.phone = resolvedPhone;
        }
        if (resolvedNationality) {
          newProfile.nationality = resolvedNationality;
        }

        if (isVerifiedSession) {
          await setDoc(doc(db, 'users', firebaseUser.uid), newProfile);
          pendingOverridesRef.current = null;
          clearStoredPendingProfile(firebaseUser.uid);
        } else if (resolvedName || resolvedPhone || resolvedNationality) {
          saveStoredPendingProfile(firebaseUser.uid, {
            displayName: resolvedName,
            phone: resolvedPhone || undefined,
            nationality: resolvedNationality || undefined,
          });
        }

        const clientProfile: UserProfile = {
          uid: firebaseUser.uid,
          email: resolvedEmail,
          phone: resolvedPhone || undefined,
          nationality: resolvedNationality || undefined,
          displayName: resolvedName,
          role: resolvedAdminRole ?? 'candidate',
          accountStatus: 'active',
          emailVerified: Boolean(firebaseUser.emailVerified),
          createdAt: newProfile.createdAt,
          updatedAt: newProfile.updatedAt,
        };
        setProfile(clientProfile);
        return resolvedAdminRole ?? 'candidate';
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, userPath);
      }
    },
    [],
  );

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
    async (
      preferredPortal?: 'candidate' | 'employer',
      overrides?: Pick<ProfileSeedOverrides, 'nationality'>,
    ): Promise<UserRole | null> => {
      setSigningIn(true);
      setAuthError(null);
      pendingOverridesRef.current = overrides?.nationality
        ? { nationality: overrides.nationality }
        : null;
      try {
        const result = await signInWithPopup(auth, googleProvider);
        const role = await loadOrCreateUserProfile(result.user, overrides);
        if (preferredPortal === 'employer' && role === 'candidate') {
          return role;
        }
        return role;
      } catch (error) {
        pendingOverridesRef.current = null;
        setAuthError(
          mapFirebaseAuthError(error, 'Unable to complete Google sign-in. Please allow popups and try again.'),
        );
        return null;
      } finally {
        setSigningIn(false);
      }
    },
    [loadOrCreateUserProfile],
  );

  const signUpWithEmail = useCallback(
    async (input: {
      displayName: string;
      nationality?: string;
      email: string;
      phone?: string;
      password: string;
    }): Promise<{ ok: boolean; needsVerification: boolean; role: UserRole | null }> => {
      setSigningIn(true);
      setAuthError(null);
      const cleanEmail = sanitizeString(input.email.toLowerCase(), VALIDATION_LIMITS.emailMaxLength);
      const cleanName = sanitizeString(input.displayName, VALIDATION_LIMITS.nameMaxLength);
      const cleanNationality = input.nationality
        ? sanitizeString(input.nationality, 80)
        : undefined;
      pendingOverridesRef.current = {
        displayName: cleanName,
        email: cleanEmail,
        phone: input.phone,
        nationality: cleanNationality,
      };
      try {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, input.password);
        if (cleanName) {
          await updateProfile(cred.user, { displayName: cleanName });
        }
        saveStoredPendingProfile(cred.user.uid, {
          displayName: cleanName,
          phone: input.phone,
          nationality: cleanNationality,
        });
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // Non-fatal if verification mail throttling occurs
        }
        const role = await loadOrCreateUserProfile(cred.user, {
          displayName: cleanName,
          email: cleanEmail,
          phone: input.phone,
          nationality: cleanNationality,
        });
        return {
          ok: true,
          needsVerification: !cred.user.emailVerified,
          role,
        };
      } catch (error) {
        pendingOverridesRef.current = null;
        setAuthError(mapFirebaseAuthError(error, 'Unable to create your email account right now.'));
        return { ok: false, needsVerification: false, role: null };
      } finally {
        setSigningIn(false);
      }
    },
    [loadOrCreateUserProfile],
  );

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<UserRole | null> => {
      setSigningIn(true);
      setAuthError(null);
      try {
        const cleanEmail = sanitizeString(email.toLowerCase(), VALIDATION_LIMITS.emailMaxLength);
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        return await loadOrCreateUserProfile(cred.user);
      } catch (error) {
        setAuthError(mapFirebaseAuthError(error, 'Unable to sign in with email and password.'));
        return null;
      } finally {
        setSigningIn(false);
      }
    },
    [loadOrCreateUserProfile],
  );

  const sendPhoneOtp = useCallback(
    async (phoneNumber: string, recaptchaContainerId: string): Promise<ConfirmationResult | null> => {
      setSigningIn(true);
      setAuthError(null);
      let verifier: RecaptchaVerifier | null = null;
      try {
        const cleanPhone = phoneNumber.trim().replace(/\s+/g, '');
        verifier = new RecaptchaVerifier(auth, recaptchaContainerId, {
          size: 'invisible',
        });
        const confirmation = await signInWithPhoneNumber(auth, cleanPhone, verifier);
        return confirmation;
      } catch (error) {
        if (verifier) {
          try {
            verifier.clear();
          } catch {
            // Ignore cleanup failure
          }
        }
        setAuthError(mapFirebaseAuthError(error, 'Unable to send OTP SMS to this phone number.'));
        return null;
      } finally {
        setSigningIn(false);
      }
    },
    [],
  );

  const confirmPhoneOtp = useCallback(
    async (
      confirmation: ConfirmationResult,
      otpCode: string,
      overrides?: ProfileSeedOverrides,
    ): Promise<UserRole | null> => {
      setSigningIn(true);
      setAuthError(null);
      const cleanName = overrides?.displayName
        ? sanitizeString(overrides.displayName, VALIDATION_LIMITS.nameMaxLength)
        : undefined;
      const cleanNationality = overrides?.nationality
        ? sanitizeString(overrides.nationality, 80)
        : undefined;
      pendingOverridesRef.current = {
        displayName: cleanName,
        phone: overrides?.phone,
        email: overrides?.email,
        nationality: cleanNationality,
      };
      try {
        const result = await confirmation.confirm(otpCode.trim());
        if (cleanName && !result.user.displayName) {
          try {
            await updateProfile(result.user, { displayName: cleanName });
          } catch {
            // Optional profile display name update
          }
        }
        return await loadOrCreateUserProfile(result.user, {
          displayName: cleanName,
          phone: result.user.phoneNumber || overrides?.phone,
          email: overrides?.email,
          nationality: cleanNationality,
        });
      } catch (error) {
        pendingOverridesRef.current = null;
        setAuthError(mapFirebaseAuthError(error, 'Unable to verify OTP code. Please try again.'));
        return null;
      } finally {
        setSigningIn(false);
      }
    },
    [loadOrCreateUserProfile],
  );

  const sendPasswordReset = useCallback(async (email: string): Promise<boolean> => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await sendPasswordResetEmail(
        auth,
        sanitizeString(email.toLowerCase(), VALIDATION_LIMITS.emailMaxLength),
      );
      return true;
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error, 'Unable to send password reset email.'));
      return false;
    } finally {
      setSigningIn(false);
    }
  }, []);

  const resendVerificationEmail = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    setSigningIn(true);
    setAuthError(null);
    try {
      await sendEmailVerification(auth.currentUser);
      return true;
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error, 'Unable to resend verification email right now.'));
      return false;
    } finally {
      setSigningIn(false);
    }
  }, []);

  const reloadVerificationStatus = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    setSigningIn(true);
    setAuthError(null);
    try {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      const refreshedUser = auth.currentUser;
      setUser(refreshedUser);
      if (refreshedUser.emailVerified || refreshedUser.phoneNumber) {
        await loadOrCreateUserProfile(refreshedUser);
        return true;
      }
      return false;
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error, 'Could not refresh verification status.'));
      return false;
    } finally {
      setSigningIn(false);
    }
  }, [loadOrCreateUserProfile]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
    setAdminRole(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    await loadOrCreateUserProfile(auth.currentUser);
  }, [loadOrCreateUserProfile]);

  const isVerifiedBootstrappedAdmin = Boolean(
    user?.emailVerified &&
      user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase(),
  );

  const clampedProfileRole: UserRole | undefined =
    profile?.role && !isVerifiedBootstrappedAdmin && ADMIN_ROLES.includes(profile.role)
      ? 'candidate'
      : profile?.role;

  const effectiveRole: UserRole | null = user
    ? isVerifiedBootstrappedAdmin
      ? adminRole ?? 'super_admin'
      : clampedProfileRole ?? 'candidate'
    : null;

  const isAccountVerified = Boolean(user && (user.emailVerified || user.phoneNumber));

  const value: AuthContextValue = {
    authReady,
    user,
    profile,
    effectiveRole,
    isAccountVerified,
    isAdmin: Boolean(isVerifiedBootstrappedAdmin && effectiveRole === 'super_admin'),
    isStaff: Boolean(effectiveRole && STAFF_ROLES.includes(effectiveRole)),
    signingIn,
    authError,
    clearAuthError,
    signInWithGoogle,
    signUpWithEmail,
    signInWithEmail,
    sendPhoneOtp,
    confirmPhoneOtp,
    sendPasswordReset,
    resendVerificationEmail,
    reloadVerificationStatus,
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
