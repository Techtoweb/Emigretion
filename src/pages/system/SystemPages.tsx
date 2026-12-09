import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import type { ConfirmationResult } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Mail,
  MailCheck,
  Phone,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { LEGAL_DOCUMENTS } from '../../data/publicContent';
import {
  DEVELOPMENT_PHASES,
  ROLE_LABELS,
  ROUTE_COUNTS,
  ROUTE_MAP,
} from '../../config/routes';
import { isValidEmail, isValidPhone } from '../../lib/validation';
import { findWorldCountry, WORLD_COUNTRIES } from '../../data/worldCountries';
import type { PortalArea } from '../../types/domain';
import {
  BrandMark,
  Button,
  ButtonLink,
  ComplianceNotice,
  FormField,
  MetaLine,
  PageBanner,
  SelectInput,
  StatusText,
  TextInput,
} from '../../components/ui/DesignSystem';

type AuthMethod = 'email' | 'phone' | 'google';

export function AuthPage({ defaultMode = 'login' }: { defaultMode?: 'login' | 'register' }) {
  const [searchParams] = useSearchParams();
  const initialMode: 'login' | 'register' =
    searchParams.get('mode') === 'register' || searchParams.get('type') === 'employer'
      ? 'register'
      : defaultMode;
  const initialType = searchParams.get('type') === 'employer' ? 'employer' : 'candidate';

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [accountType, setAccountType] = useState<'candidate' | 'employer'>(initialType);
  const [method, setMethod] = useState<AuthMethod>('email');

  // Shared email/phone/password/country inputs
  const [fullName, setFullName] = useState('');
  const [country, setCountry] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const selectedCountry = useMemo(() => findWorldCountry(country), [country]);
  const activeDialCode = selectedCountry ? selectedCountry.dialCode.replace(/-/g, '') : '+880';

  useEffect(() => {
    setMode(
      searchParams.get('mode') === 'register' || searchParams.get('type') === 'employer'
        ? 'register'
        : defaultMode,
    );
    if (searchParams.get('type') === 'employer') {
      setAccountType('employer');
    }
  }, [defaultMode, searchParams]);

  const {
    user,
    effectiveRole,
    isAccountVerified,
    signingIn,
    authError,
    clearAuthError,
    signInWithGoogle,
    signUpWithEmail,
    signInWithEmail,
    sendPhoneOtp,
    confirmPhoneOtp,
    getDefaultPortalPath,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  const navigateAfterAuth = (role: typeof effectiveRole) => {
    if (!role) return;
    if (mode === 'register' && accountType === 'employer' && role === 'candidate') {
      navigate('/employers', { replace: true });
    } else {
      navigate(from || getDefaultPortalPath(role), { replace: true });
    }
  };

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setLocalError(null);
    setConfirmation(null);
    setOtpCode('');
    clearAuthError();
  };

  const switchMethod = (next: AuthMethod) => {
    setMethod(next);
    setLocalError(null);
    setConfirmation(null);
    setOtpCode('');
    clearAuthError();
  };

  const handleGoogleAuth = async (requireCountry = false) => {
    setLocalError(null);
    if (mode === 'register' && requireCountry && !country) {
      setLocalError('Please select your country from the list.');
      return;
    }
    const role = await signInWithGoogle(
      mode === 'register' ? accountType : undefined,
      mode === 'register' && country ? { nationality: country } : undefined,
    );
    navigateAfterAuth(role);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearAuthError();

    if (!isValidEmail(email)) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters long.');
      return;
    }

    if (mode === 'register') {
      if (!fullName.trim()) {
        setLocalError('Please enter your full name.');
        return;
      }
      if (!country) {
        setLocalError('Please select your country.');
        return;
      }
      if (phoneNumber.trim() && !isValidPhone(phoneNumber)) {
        setLocalError('Enter a valid phone number with country code, or leave it blank.');
        return;
      }
      const res = await signUpWithEmail({
        displayName: fullName,
        nationality: country,
        email,
        phone: phoneNumber.trim() || undefined,
        password,
      });
      if (!res.ok) return;
      if (res.needsVerification) {
        navigate('/verify-email', { replace: true, state: { from } });
      } else {
        navigateAfterAuth(res.role);
      }
    } else {
      const role = await signInWithEmail(email, password);
      if (role) {
        navigateAfterAuth(role);
      }
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearAuthError();

    if (mode === 'register') {
      if (!fullName.trim()) {
        setLocalError('Please enter your full name before requesting an OTP.');
        return;
      }
      if (!country) {
        setLocalError('Please select your country before requesting an OTP.');
        return;
      }
    }
    const cleanPhone = phoneNumber.trim().replace(/\s+/g, '');
    if (!cleanPhone.startsWith('+') || !isValidPhone(cleanPhone)) {
      setLocalError(`Please include your country code in E.164 format (e.g. ${activeDialCode}1712345678).`);
      return;
    }
    if (mode === 'register' && email.trim() && !isValidEmail(email)) {
      setLocalError('Enter a valid email address, or leave the optional email field blank.');
      return;
    }

    const res = await sendPhoneOtp(cleanPhone, 'auth-recaptcha-container');
    if (res) {
      setConfirmation(res);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmation) return;
    setLocalError(null);
    clearAuthError();

    if (otpCode.trim().length < 6) {
      setLocalError('Enter the 6-digit SMS verification code.');
      return;
    }

    const role = await confirmPhoneOtp(confirmation, otpCode, {
      displayName: fullName.trim() || undefined,
      nationality: country || undefined,
      phone: phoneNumber.trim().replace(/\s+/g, ''),
      email: email.trim() || undefined,
    });
    if (role) {
      navigateAfterAuth(role);
    }
  };

  const activeError = localError || authError;

  return (
    <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center px-4 py-14">
      <div className="max-w-lg w-full bg-white border border-[#DCE3EC] p-7 sm:p-10 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <BrandMark compact />
          {!user && (
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="inline-flex items-center p-1 bg-[#F5F7FA] border border-[#DCE3EC] rounded-[4px]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-[#10243A] text-white'
                    : 'text-[#3B4E64] hover:text-[#10243A]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => switchMode('register')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-[#10243A] text-white'
                    : 'text-[#3B4E64] hover:text-[#10243A]'
                }`}
              >
                Sign Up
              </button>
            </div>
          )}
        </div>

        {/* Invisible reCAPTCHA anchor for Firebase Phone OTP */}
        <div id="auth-recaptcha-container" />

        {user ? (
          <div className="bg-[#F5F7FA] border border-[#DCE3EC] p-6 space-y-4">
            <div>
              <p className="text-xs text-[#5C6F85]">Signed in as</p>
              <p className="text-sm font-semibold text-[#10243A] mt-0.5">
                {user.email || user.phoneNumber || user.displayName}
              </p>
              <p className="text-xs text-[#3B4E64] mt-1">
                Role: <strong>{effectiveRole ? ROLE_LABELS[effectiveRole] : 'Candidate'}</strong>
              </p>
            </div>
            {!isAccountVerified ? (
              <ButtonLink to="/verify-email" variant="primary" className="w-full">
                Verify Email to Continue
                <ArrowRight className="w-4 h-4" />
              </ButtonLink>
            ) : (
              <ButtonLink to={from || getDefaultPortalPath(effectiveRole)} variant="primary" className="w-full">
                Continue to Portal
                <ArrowRight className="w-4 h-4" />
              </ButtonLink>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-[#10243A] tracking-tight">
                {mode === 'login' ? 'Sign in to CareerBridge' : 'Create your account'}
              </h1>
              <p className="mt-1.5 text-sm text-[#3B4E64] leading-relaxed">
                {mode === 'login'
                  ? 'Sign in with your Email, Phone Number, or Google Account.'
                  : 'Register using Email, Phone Number (OTP), or your Google Account.'}
              </p>
            </div>

            {mode === 'register' && (
              <>
                <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={accountType === 'candidate'}
                    onClick={() => setAccountType('candidate')}
                    className={`p-3.5 text-left border rounded-[4px] cursor-pointer transition-colors ${
                      accountType === 'candidate'
                        ? 'border-[#2563EB] bg-[#EFF6FF]'
                        : 'border-[#DCE3EC] bg-white hover:bg-[#F5F7FA]'
                    }`}
                  >
                    <p className="text-sm font-bold text-[#10243A]">Candidate</p>
                    <p className="mt-0.5 text-xs text-[#5C6F85]">
                      Apply to jobs &amp; track applications
                    </p>
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={accountType === 'employer'}
                    onClick={() => setAccountType('employer')}
                    className={`p-3.5 text-left border rounded-[4px] cursor-pointer transition-colors ${
                      accountType === 'employer'
                        ? 'border-[#2563EB] bg-[#EFF6FF]'
                        : 'border-[#DCE3EC] bg-white hover:bg-[#F5F7FA]'
                    }`}
                  >
                    <p className="text-sm font-bold text-[#10243A]">Employer</p>
                    <p className="mt-0.5 text-xs text-[#5C6F85]">
                      Company verification &amp; hiring
                    </p>
                  </button>
                </div>

                {accountType === 'employer' && (
                  <ComplianceNotice title="Employer Role Verification">
                    Self-registered accounts start with Candidate access until our Admin team verifies
                    your corporate registration via{' '}
                    <Link to="/employers" className="underline text-[#10243A]">
                      Employer Solutions
                    </Link>
                    .
                  </ComplianceNotice>
                )}
              </>
            )}

            {/* 3-Method Selector: Email | Phone | Google */}
            <div
              role="tablist"
              aria-label="Sign-in method"
              className="grid grid-cols-3 gap-2 p-1 bg-[#F5F7FA] border border-[#DCE3EC] rounded-[4px]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={method === 'email'}
                onClick={() => switchMethod('email')}
                className={`py-2 px-2 text-xs font-semibold rounded-[3px] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  method === 'email'
                    ? 'bg-white text-[#10243A] border border-[#DCE3EC] shadow-xs'
                    : 'text-[#5C6F85] hover:text-[#10243A]'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                Email
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={method === 'phone'}
                onClick={() => switchMethod('phone')}
                className={`py-2 px-2 text-xs font-semibold rounded-[3px] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  method === 'phone'
                    ? 'bg-white text-[#10243A] border border-[#DCE3EC] shadow-xs'
                    : 'text-[#5C6F85] hover:text-[#10243A]'
                }`}
              >
                <Phone className="w-3.5 h-3.5" />
                Phone
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={method === 'google'}
                onClick={() => switchMethod('google')}
                className={`py-2 px-2 text-xs font-semibold rounded-[3px] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  method === 'google'
                    ? 'bg-white text-[#10243A] border border-[#DCE3EC] shadow-xs'
                    : 'text-[#5C6F85] hover:text-[#10243A]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Google
              </button>
            </div>

            {method === 'email' && (
              <form onSubmit={handleEmailSubmit} className="space-y-4">
                {mode === 'register' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField id="auth-fullname" label="Full Name" required>
                      <TextInput
                        id="auth-fullname"
                        required
                        maxLength={120}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full legal name"
                      />
                    </FormField>
                    <FormField id="auth-country" label="Country" required>
                      <SelectInput
                        id="auth-country"
                        required
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                      >
                        <option value="">Select your country</option>
                        {WORLD_COUNTRIES.map((c) => (
                          <option key={c.code} value={c.name}>
                            {c.name} ({c.dialCode})
                          </option>
                        ))}
                      </SelectInput>
                    </FormField>
                  </div>
                )}
                <FormField id="auth-email" label="Email Address" required>
                  <TextInput
                    id="auth-email"
                    type="email"
                    required
                    maxLength={180}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </FormField>
                {mode === 'register' && (
                  <FormField
                    id="auth-email-phone"
                    label="Phone / WhatsApp Number (optional)"
                    hint={`Include country code, e.g. ${activeDialCode} 1700 000000`}
                  >
                    <TextInput
                      id="auth-email-phone"
                      type="tel"
                      maxLength={32}
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder={`${activeDialCode} 1700 000000`}
                    />
                  </FormField>
                )}
                <FormField
                  id="auth-password"
                  label="Password"
                  required
                  hint={mode === 'register' ? 'Minimum 6 characters' : undefined}
                >
                  <TextInput
                    id="auth-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                  />
                </FormField>

                {activeError && (
                  <p className="text-xs text-[#B91C1C]" role="alert">
                    {activeError}
                  </p>
                )}

                <Button type="submit" variant="primary" size="lg" disabled={signingIn} className="w-full">
                  {signingIn
                    ? 'Please wait…'
                    : mode === 'register'
                      ? 'Sign Up with Email'
                      : 'Login with Email'}
                </Button>
              </form>
            )}

            {method === 'phone' && (
              <div className="space-y-4">
                {!confirmation ? (
                  <form onSubmit={handleSendOtp} className="space-y-4">
                    {mode === 'register' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField id="phone-fullname" label="Full Name" required>
                          <TextInput
                            id="phone-fullname"
                            required
                            maxLength={120}
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Your full legal name"
                          />
                        </FormField>
                        <FormField id="phone-country" label="Country" required>
                          <SelectInput
                            id="phone-country"
                            required
                            value={country}
                            onChange={(e) => setCountry(e.target.value)}
                          >
                            <option value="">Select your country</option>
                            {WORLD_COUNTRIES.map((c) => (
                              <option key={c.code} value={c.name}>
                                {c.name} ({c.dialCode})
                              </option>
                            ))}
                          </SelectInput>
                        </FormField>
                      </div>
                    )}
                    <FormField
                      id="phone-number"
                      label="Mobile Number (with Country Code)"
                      required
                      hint={`Use E.164 format, e.g. ${activeDialCode}1712345678`}
                    >
                      <TextInput
                        id="phone-number"
                        type="tel"
                        required
                        maxLength={32}
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder={`${activeDialCode}1712345678`}
                        className="font-mono-data"
                      />
                    </FormField>
                    {mode === 'register' && (
                      <FormField id="phone-opt-email" label="Email Address (optional)">
                        <TextInput
                          id="phone-opt-email"
                          type="email"
                          maxLength={180}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Optional backup email"
                        />
                      </FormField>
                    )}

                    {activeError && (
                      <p className="text-xs text-[#B91C1C]" role="alert">
                        {activeError}
                      </p>
                    )}

                    <Button type="submit" variant="primary" size="lg" disabled={signingIn} className="w-full">
                      {signingIn ? 'Sending OTP…' : 'Send SMS Verification Code'}
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <p className="text-xs text-[#3B4E64] bg-[#F5F7FA] border border-[#DCE3EC] p-3">
                      Verification code sent to{' '}
                      <strong className="font-mono-data text-[#10243A]">{phoneNumber}</strong>.
                    </p>
                    <FormField id="phone-otp" label="6-Digit SMS OTP Code" required>
                      <TextInput
                        id="phone-otp"
                        type="text"
                        inputMode="numeric"
                        required
                        maxLength={8}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="123456"
                        className="font-mono-data tracking-widest"
                      />
                    </FormField>

                    {activeError && (
                      <p className="text-xs text-[#B91C1C]" role="alert">
                        {activeError}
                      </p>
                    )}

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <Button type="submit" variant="primary" size="lg" disabled={signingIn} className="flex-1">
                        {signingIn
                          ? 'Verifying…'
                          : mode === 'register'
                            ? 'Verify & Create Account'
                            : 'Verify & Login'}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        onClick={() => {
                          setConfirmation(null);
                          setOtpCode('');
                          setLocalError(null);
                          clearAuthError();
                        }}
                      >
                        Change Number
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {method === 'google' && (
              <div className="space-y-4">
                {mode === 'register' && (
                  <FormField id="google-country" label="Country" required>
                    <SelectInput
                      id="google-country"
                      required
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                    >
                      <option value="">Select your country</option>
                      {WORLD_COUNTRIES.map((c) => (
                        <option key={c.code} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>
                )}

                <p className="text-xs text-[#3B4E64] leading-relaxed bg-[#F5F7FA] border border-[#DCE3EC] p-4">
                  Sign in instantly with your verified Google account—no separate password or SMS
                  OTP needed.
                </p>

                {activeError && (
                  <p className="text-xs text-[#B91C1C]" role="alert">
                    {activeError}
                  </p>
                )}

                <Button
                  type="button"
                  variant="navy"
                  size="lg"
                  onClick={() => void handleGoogleAuth(mode === 'register')}
                  disabled={signingIn}
                  className="w-full"
                >
                  {signingIn
                    ? 'Connecting Google…'
                    : mode === 'register'
                      ? accountType === 'employer'
                        ? 'Sign Up with Google & Verify Company'
                        : 'Sign Up with Google Account'
                      : 'Continue with Google Account'}
                </Button>
              </div>
            )}

            {/* Quick Google shortcut when viewing Email or Phone tab */}
            {method !== 'google' && (
              <div className="pt-2 space-y-3">
                <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider text-[#5C6F85]">
                  <span className="h-px flex-1 bg-[#DCE3EC]" />
                  <span>or</span>
                  <span className="h-px flex-1 bg-[#DCE3EC]" />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => void handleGoogleAuth(false)}
                  disabled={signingIn}
                  className="w-full"
                >
                  {mode === 'register' ? 'Sign Up with Google Account' : 'Continue with Google Account'}
                </Button>
              </div>
            )}

            <div className="pt-4 border-t border-[#EEF2F6] space-y-2 text-xs text-[#5C6F85] leading-relaxed">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link to="/forgot-password" className="hover:text-[#10243A] hover:underline">
                  Forgot password / recovery
                </Link>
                {mode === 'login' ? (
                  <span>
                    New to CareerBridge?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('register')}
                      className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Sign Up here
                    </button>
                  </span>
                ) : (
                  <span>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Login here
                    </button>
                  </span>
                )}
              </div>
              {mode === 'register' && (
                <p>
                  By signing up you agree to our{' '}
                  <Link to="/terms-and-conditions" className="underline text-[#10243A]">
                    Terms &amp; Conditions
                  </Link>
                  ,{' '}
                  <Link to="/privacy-policy" className="underline text-[#10243A]">
                    Privacy Policy
                  </Link>
                  , and{' '}
                  <Link to="/anti-fraud-policy" className="underline text-[#10243A]">
                    Anti-Fraud Policy
                  </Link>
                  .
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function LoginPage() {
  return <AuthPage defaultMode="login" />;
}

export function RegisterPage() {
  return <AuthPage defaultMode="register" />;
}

export function ForgotPasswordPage() {
  const { sendPasswordReset, signingIn, authError, clearAuthError } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearAuthError();
    if (!isValidEmail(email)) {
      setLocalError('Please enter a valid registered email address.');
      return;
    }
    const ok = await sendPasswordReset(email);
    if (ok) setSent(true);
  };

  return (
    <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white border border-[#DCE3EC] p-8 space-y-5">
        <KeyRound className="w-6 h-6 text-[#2563EB]" />
        <h1 className="text-2xl font-bold text-[#10243A]">Reset Password &amp; Recovery</h1>
        {sent ? (
          <div className="space-y-4">
            <p className="text-sm text-[#15803D] font-medium flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                If an email/password account exists for <strong>{email}</strong>, a password reset
                link has been dispatched. Check your inbox and spam folder.
              </span>
            </p>
            <ButtonLink to="/login" variant="navy" className="w-full">
              Return to Login
            </ButtonLink>
          </div>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <p className="text-sm text-[#3B4E64] leading-relaxed">
              Enter your registered email address to receive a password reset link, or use Google
              Account Recovery if you sign in with Google.
            </p>
            <FormField id="reset-email" label="Email Address" required>
              <TextInput
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </FormField>
            {(localError || authError) && (
              <p className="text-xs text-[#B91C1C]" role="alert">
                {localError || authError}
              </p>
            )}
            <Button type="submit" variant="primary" disabled={signingIn} className="w-full">
              {signingIn ? 'Sending Reset Link…' : 'Send Password Reset Email'}
            </Button>
          </form>
        )}
        <div className="flex flex-wrap gap-3 pt-2 border-t border-[#EEF2F6]">
          <a
            href="https://accounts.google.com/signin/recovery"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-[#2563EB] hover:underline"
          >
            Google Account Recovery
          </a>
          <Link to="/login" className="text-xs font-medium text-[#3B4E64] hover:underline ml-auto">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export function VerifyEmailPage() {
  const {
    user,
    isAccountVerified,
    logout,
    getDefaultPortalPath,
    effectiveRole,
    resendVerificationEmail,
    reloadVerificationStatus,
    signingIn,
    authError,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const [resentMsg, setResentMsg] = useState<string | null>(null);

  const handleResend = async () => {
    setResentMsg(null);
    const ok = await resendVerificationEmail();
    if (ok) {
      setResentMsg('Verification email sent. Check your inbox and click the verification link.');
    }
  };

  const handleCheck = async () => {
    setResentMsg(null);
    const ok = await reloadVerificationStatus();
    if (ok) {
      navigate(from || getDefaultPortalPath(effectiveRole), { replace: true });
    } else {
      setResentMsg('Not verified yet. Open the link we emailed you, then click Refresh Status.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white border border-[#DCE3EC] p-8 space-y-5">
        <MailCheck className="w-6 h-6 text-[#2563EB]" />
        <h1 className="text-2xl font-bold text-[#10243A]">Account Verification Status</h1>
        {isAccountVerified && user ? (
          <>
            <p className="text-sm text-[#15803D] inline-flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4" />
              Your account ({user.email || user.phoneNumber}) is verified.
            </p>
            <ButtonLink
              to={from || getDefaultPortalPath(effectiveRole)}
              variant="primary"
              className="w-full"
            >
              Continue to Portal
            </ButtonLink>
          </>
        ) : user ? (
          <>
            <p className="text-sm text-[#3B4E64] leading-relaxed">
              We sent a verification link to <strong>{user.email}</strong>. Click the link in your
              inbox, then press <strong>I&apos;ve Verified — Continue</strong> below.
            </p>
            {resentMsg && <p className="text-xs text-[#2563EB]">{resentMsg}</p>}
            {authError && (
              <p className="text-xs text-[#B91C1C]" role="alert">
                {authError}
              </p>
            )}
            <div className="space-y-2.5">
              <Button
                type="button"
                variant="primary"
                onClick={handleCheck}
                disabled={signingIn}
                className="w-full"
              >
                {signingIn ? 'Checking…' : "I've Verified — Continue"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleResend}
                disabled={signingIn}
                className="w-full"
              >
                Resend Verification Email
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={async () => {
                  await logout();
                  navigate('/login');
                }}
                className="w-full"
              >
                Switch Account
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-[#3B4E64] leading-relaxed">
              Sign in with your verified Google account, Phone Number (OTP), or Email to continue.
            </p>
            <ButtonLink to="/login" variant="primary" className="w-full">
              Go to Login / Sign Up
            </ButtonLink>
          </>
        )}
      </div>
    </div>
  );
}

export function UnauthorizedPage() {
  const { effectiveRole, getDefaultPortalPath, user } = useAuth();
  return (
    <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-white border border-[#DCE3EC] p-8 sm:p-10 space-y-5">
        <div className="flex items-center gap-2.5 text-[#B91C1C]">
          <ShieldAlert className="w-6 h-6" />
          <span className="text-xs font-mono-data font-medium">HTTP 403 · Access Denied</span>
        </div>
        <h1 className="text-2xl font-bold text-[#10243A]">
          You do not have permission to view this area
        </h1>
        <p className="text-sm text-[#3B4E64] leading-relaxed">
          Your current role ({effectiveRole ? ROLE_LABELS[effectiveRole] : 'Guest'}) cannot access
          the requested portal route. Private records and admin pages are strictly protected by
          server-side access rules.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          {user && (
            <ButtonLink to={getDefaultPortalPath(effectiveRole)} variant="navy">
              Go to My Workspace
            </ButtonLink>
          )}
          <ButtonLink to="/" variant="outline">
            <ArrowLeft className="w-4 h-4" />
            Return to Homepage
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}

export function LegalDocumentPage({
  docKey,
}: {
  docKey: 'privacy' | 'terms' | 'refund' | 'antifraud' | 'deletion';
}) {
  const doc = LEGAL_DOCUMENTS[docKey];
  return (
    <div>
      <PageBanner
        eyebrow="Legal & Compliance"
        title={doc.title}
        description={doc.summary}
        meta={[`Last updated ${doc.lastUpdated}`, 'CareerBridge International']}
      />
      <section className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white border border-[#DCE3EC] p-7 sm:p-10 space-y-8">
          {doc.sections.map((sec) => (
            <div key={sec.heading} className="space-y-2.5">
              <h2 className="text-lg font-bold text-[#10243A]">{sec.heading}</h2>
              {sec.body.map((p, i) => (
                <p key={i} className="text-sm text-[#3B4E64] leading-[1.7]">
                  {p}
                </p>
              ))}
            </div>
          ))}
          <div className="pt-6 border-t border-[#EEF2F6] flex flex-wrap gap-4 text-xs font-medium text-[#2563EB]">
            <Link to="/privacy-policy" className="hover:underline">Privacy Policy</Link>
            <Link to="/terms-and-conditions" className="hover:underline">Terms &amp; Conditions</Link>
            <Link to="/refund-policy" className="hover:underline">Refund Policy</Link>
            <Link to="/anti-fraud-policy" className="hover:underline">Anti-Fraud Policy</Link>
            <Link to="/data-deletion" className="hover:underline">Data Deletion</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center px-4 py-20">
      <div className="max-w-lg w-full bg-white border border-[#DCE3EC] p-8 sm:p-10 space-y-5">
        <p className="text-xs font-mono-data text-[#B48F45]">404 · Route Not Found</p>
        <h1 className="text-3xl font-bold text-[#10243A]">Page not found</h1>
        <p className="text-sm text-[#3B4E64] leading-relaxed">
          The page you requested does not exist or may have moved. Browse our verified public
          directories or inspect the full 77-route map.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <ButtonLink to="/" variant="navy">
            Homepage
          </ButtonLink>
          <ButtonLink to="/jobs" variant="outline">
            Find Jobs
          </ButtonLink>
          <ButtonLink to="/architecture" variant="ghost">
            Route Map
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * /architecture — Interactive 77-Route Map, Phase Roadmap & Design System
 * -------------------------------------------------------------------------- */
export function ArchitectureMapPage() {
  const [areaFilter, setAreaFilter] = useState<'all' | PortalArea>('all');
  const [search, setSearch] = useState('');

  const filteredRoutes = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return ROUTE_MAP.filter((r) => {
      if (areaFilter !== 'all' && r.area !== areaFilter) return false;
      if (kw && !`${r.path} ${r.label} ${r.description}`.toLowerCase().includes(kw)) return false;
      return true;
    });
  }, [areaFilter, search]);

  return (
    <div>
      <PageBanner
        eyebrow="Platform Architecture & Route Map"
        title="77 Mapped Routes, Design System & Phase Roadmap"
        description="Complete architectural blueprint for CareerBridge International covering all 74 specified core routes plus 3 legal routes, 9 RBAC roles, Firestore schema, and reusable design tokens."
        meta={[
          `${ROUTE_COUNTS.public} public`,
          `${ROUTE_COUNTS.candidate} candidate`,
          `${ROUTE_COUNTS.employer} employer`,
          `${ROUTE_COUNTS.admin} admin`,
          `${ROUTE_COUNTS.staff} staff`,
          `${ROUTE_COUNTS.system} system/legal`,
        ]}
      />

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
        {/* Design System Palette Tokens */}
        <div>
          <h2 className="text-2xl font-bold text-[#10243A] mb-5">01. Brand Design System Tokens</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {[
              { name: 'Primary Navy', hex: '#10243A', role: 'Authority & headers', dark: true },
              { name: 'Royal Blue', hex: '#2563EB', role: 'Primary actions (10%)', dark: true },
              { name: 'Champagne Gold', hex: '#D6B36A', role: 'Quiet institutional accent', dark: false },
              { name: 'Canvas', hex: '#F5F7FA', role: 'Dominant background (60%)', dark: false },
              { name: 'Surface White', hex: '#FFFFFF', role: 'Structural panels (30%)', dark: false },
            ].map((swatch) => (
              <div key={swatch.hex} className="bg-white border border-[#DCE3EC] overflow-hidden">
                <div
                  className="h-20 p-3 flex items-end justify-between"
                  style={{ backgroundColor: swatch.hex }}
                >
                  <span
                    className={`font-mono-data text-xs font-medium ${
                      swatch.dark ? 'text-white' : 'text-[#10243A]'
                    }`}
                  >
                    {swatch.hex}
                  </span>
                </div>
                <div className="p-3">
                  <p className="text-xs font-bold text-[#10243A]">{swatch.name}</p>
                  <p className="text-[11px] text-[#5C6F85] mt-0.5">{swatch.role}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 bg-white border border-[#DCE3EC] p-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#3B4E64]">
            <span>
              <strong>Typography:</strong> Manrope (Display &amp; Headings) · Inter (Body) · IBM
              Plex Mono (Tabular IDs, RL Licences, Metrics)
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#15803D] font-medium">
              <ShieldCheck className="w-4 h-4" />
              Firestore Security Rules Included
            </span>
          </div>
        </div>

        {/* 10-Phase Roadmap */}
        <div>
          <h2 className="text-2xl font-bold text-[#10243A] mb-5">02. Phased Delivery Plan</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DEVELOPMENT_PHASES.map((p) => (
              <div
                key={p.phase}
                className="bg-white border border-[#DCE3EC] p-5 flex items-start justify-between gap-4"
              >
                <div>
                  <MetaLine items={[`Phase ${String(p.phase).padStart(2, '0')}`]} />
                  <h3 className="mt-1 text-sm font-bold text-[#10243A]">{p.title}</h3>
                  <p className="mt-1 text-xs text-[#3B4E64] leading-relaxed">{p.summary}</p>
                </div>
                <StatusText status={p.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Complete 77-Route Interactive Table */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="text-2xl font-bold text-[#10243A]">
                03. Complete Canonical Route Map ({filteredRoutes.length} / {ROUTE_COUNTS.total})
              </h2>
              <p className="text-xs text-[#5C6F85] mt-1">
                Protected portal routes enforce RBAC checks and redirect unauthenticated users to
                /login.
              </p>
            </div>
            <div className="w-full md:w-64">
              <TextInput
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter routes..."
                aria-label="Filter routes"
              />
            </div>
          </div>

          <div className="inline-flex flex-wrap gap-1 p-1 bg-white border border-[#DCE3EC] mb-4">
            {(['all', 'public', 'candidate', 'employer', 'admin', 'staff', 'system'] as const).map(
              (a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAreaFilter(a)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-[3px] capitalize cursor-pointer ${
                    areaFilter === a
                      ? 'bg-[#10243A] text-white'
                      : 'text-[#3B4E64] hover:bg-[#F5F7FA]'
                  }`}
                >
                  {a} ({a === 'all' ? ROUTE_COUNTS.total : ROUTE_COUNTS[a]})
                </button>
              ),
            )}
          </div>

          <div className="bg-white border border-[#DCE3EC] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-[#DCE3EC] bg-[#F5F7FA] text-xs font-semibold text-[#10243A]">
                  <th className="py-3 px-4 w-12">#</th>
                  <th className="py-3 px-4">Path</th>
                  <th className="py-3 px-4">Label</th>
                  <th className="py-3 px-4">Area</th>
                  <th className="py-3 px-4">Phase</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6] text-xs">
                {filteredRoutes.map((route) => (
                  <tr key={route.id} className="hover:bg-[#F5F7FA]/60">
                    <td className="py-2.5 px-4 font-mono-data text-[#5C6F85]">
                      {String(route.id).padStart(2, '0')}
                    </td>
                    <td className="py-2.5 px-4 font-mono-data text-[#10243A]">{route.path}</td>
                    <td className="py-2.5 px-4 font-medium text-[#10243A]">{route.label}</td>
                    <td className="py-2.5 px-4 capitalize text-[#5C6F85]">{route.area}</td>
                    <td className="py-2.5 px-4 font-mono-data text-[#5C6F85]">P{route.phase}</td>
                    <td className="py-2.5 px-4">
                      <StatusText status={route.state} />
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <Link
                        to={route.examplePath || route.path}
                        className="text-[#2563EB] hover:underline font-medium"
                      >
                        Visit →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
