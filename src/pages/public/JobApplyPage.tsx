import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, FileText, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  getPublishedJobBySlug,
  listCandidateDocuments,
  registerCandidateDocument,
  submitJobApplication,
  updateOwnProfile,
} from '../../services/repository';
import {
  ALLOWED_DOCUMENT_MIME_TYPES,
  VALIDATION_LIMITS,
  VALIDATION_PATTERNS,
  isValidEmail,
  isValidPassportNumber,
  isValidPhone,
} from '../../lib/validation';
import type { CandidateDocument, DocumentCategory, JobPosting } from '../../types/domain';
import { WORLD_COUNTRIES } from '../../data/worldCountries';
import { formatJobSalary, RadissonLogoMark } from '../../components/branding/RadissonBranding';
import {
  Button,
  ButtonLink,
  CardSkeletonGrid,
  ComplianceNotice,
  EmptyState,
  FormField,
  MetaLine,
  SelectInput,
  TextareaInput,
  TextInput,
} from '../../components/ui/DesignSystem';

const EDUCATION_LEVELS = [
  'SSC / Secondary School Certificate',
  'HSC / Higher Secondary Certificate',
  'Diploma / Trade & Technical Certificate',
  "Bachelor's Degree",
  "Master's Degree",
  'Doctorate / Medical Fellowship',
  'Vocational / Industry Craft Certification',
];

const AVAILABILITY_OPTIONS = [
  'Immediate (within 7 days)',
  '15 days notice',
  '1 month notice',
  '2 months notice',
  '3+ months notice',
];

interface DocumentSlotProps {
  id: string;
  label: string;
  required?: boolean;
  hint: string;
  existingDocs: CandidateDocument[];
  selectedExistingId: string;
  onSelectExistingId: (id: string) => void;
  file: File | null;
  onFileChange: (f: File | null) => void;
}

function DocumentSlot({
  id,
  label,
  required,
  hint,
  existingDocs,
  selectedExistingId,
  onSelectExistingId,
  file,
  onFileChange,
}: DocumentSlotProps) {
  return (
    <div className="bg-[#F5F7FA] border border-[#DCE3EC] p-4 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-[#10243A]">
          {label}
          {required && <span className="text-[#B91C1C] ml-0.5">*</span>}
        </label>
        <span className="text-[11px] text-[#5C6F85]">PDF, JPG, PNG, DOCX · Max 10 MB</span>
      </div>
      <p className="text-[11px] text-[#5C6F85]">{hint}</p>

      {existingDocs.length > 0 && (
        <div>
          <label htmlFor={`${id}-vault`} className="block text-[11px] font-medium text-[#3B4E64] mb-1">
            Use an existing file from your Document Vault (or upload a new one below)
          </label>
          <SelectInput
            id={`${id}-vault`}
            value={selectedExistingId}
            onChange={(e) => {
              onSelectExistingId(e.target.value);
              if (e.target.value) onFileChange(null);
            }}
          >
            <option value="">Attach a new file below</option>
            {existingDocs.map((d) => (
              <option key={d.id} value={d.id}>
                {d.fileName} ({d.fileSizeKb} KB · {d.status})
              </option>
            ))}
          </SelectInput>
        </div>
      )}

      {!selectedExistingId && (
        <div className="flex flex-wrap items-center gap-3">
          <input
            id={id}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.docx"
            onChange={(e) => onFileChange(e.target.files?.[0] || null)}
            className="block w-full text-xs text-[#3B4E64] file:mr-3 file:py-2 file:px-3 file:border file:border-[#C5D0DE] file:bg-white file:text-xs file:font-medium file:text-[#10243A] cursor-pointer"
          />
          {file && (
            <p className="text-[11px] font-mono-data text-[#15803D]">
              Selected: {file.name} ({Math.max(1, Math.ceil(file.size / 1024))} KB)
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function JobApplyPage() {
  const { slug } = useParams<{ slug: string }>();
  const {
    user,
    profile,
    isAccountVerified,
    signingIn,
    authError,
    signInWithGoogle,
    resendVerificationEmail,
    reloadVerificationStatus,
    refreshProfile,
  } = useAuth();

  const [job, setJob] = useState<JobPosting | null>(null);
  const [loading, setLoading] = useState(true);
  const [vaultDocs, setVaultDocs] = useState<CandidateDocument[]>([]);
  const [checkingVerification, setCheckingVerification] = useState(false);
  const [verificationFeedback, setVerificationFeedback] = useState<string | null>(null);

  // 01. Personal & Contact Details
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [nationality, setNationality] = useState('');
  const [currentLocation, setCurrentLocation] = useState('');

  // 02. Passport Details
  const [passportNumber, setPassportNumber] = useState('');
  const [passportIssuingCountry, setPassportIssuingCountry] = useState('');
  const [passportExpiryDate, setPassportExpiryDate] = useState('');

  // 03. Academic Details
  const [highestEducation, setHighestEducation] = useState(EDUCATION_LEVELS[2]);
  const [degreeTitle, setDegreeTitle] = useState('');
  const [institutionName, setInstitutionName] = useState('');
  const [graduationYear, setGraduationYear] = useState('');

  // 04. Experience, Language & Other Details
  const [yearsExperience, setYearsExperience] = useState('0');
  const [currentJobTitle, setCurrentJobTitle] = useState('');
  const [languageProficiency, setLanguageProficiency] = useState('');
  const [skills, setSkills] = useState('');
  const [availability, setAvailability] = useState(AVAILABILITY_OPTIONS[2]);
  const [coverNote, setCoverNote] = useState('');

  // Document attachments (existing vault doc ID or new File)
  const [passportDocId, setPassportDocId] = useState('');
  const [passportFile, setPassportFile] = useState<File | null>(null);

  const [academicDocId, setAcademicDocId] = useState('');
  const [academicFile, setAcademicFile] = useState<File | null>(null);

  const [cvDocId, setCvDocId] = useState('');
  const [cvFile, setCvFile] = useState<File | null>(null);

  const [otherDocId, setOtherDocId] = useState('');
  const [otherFile, setOtherFile] = useState<File | null>(null);

  // 05. Consent & profile sync
  const [syncProfile, setSyncProfile] = useState(true);
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    id: string;
    referenceCode: string;
    attachedSummary: string[];
  } | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!slug) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const found = await getPublishedJobBySlug(slug);
        if (active) setJob(found);
      } catch {
        if (active) setJob(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  // Pre-fill from authenticated profile & load candidate document vault
  useEffect(() => {
    if (!user) return;
    setFullName((prev) => prev || profile?.displayName || user.displayName || '');
    setEmail((prev) => prev || profile?.email || user.email || '');
    setPhone((prev) => prev || profile?.phone || user.phoneNumber || '');
    setNationality((prev) => prev || profile?.nationality || 'Bangladesh');
    setPassportIssuingCountry((prev) => prev || profile?.nationality || 'Bangladesh');
    setCurrentLocation((prev) => prev || profile?.currentCity || '');
    if (profile?.educationLevel) {
      setDegreeTitle((prev) => prev || profile.educationLevel || '');
    }
    if (typeof profile?.yearsExperience === 'number') {
      setYearsExperience((prev) => (prev === '0' ? String(profile.yearsExperience) : prev));
    }
    if (profile?.languages?.length) {
      setLanguageProficiency((prev) => prev || profile.languages?.join(', ') || '');
    }
    if (profile?.skills?.length) {
      setSkills((prev) => prev || profile.skills?.join(', ') || '');
    }

    if (!isAccountVerified) {
      setVaultDocs([]);
      return;
    }

    listCandidateDocuments(user.uid)
      .then((docs) => {
        setVaultDocs(docs);
      })
      .catch(() => setVaultDocs([]));
  }, [user, profile, isAccountVerified]);

  const validateFile = (file: File, label: string): string | null => {
    if (!ALLOWED_DOCUMENT_MIME_TYPES.includes(file.type as (typeof ALLOWED_DOCUMENT_MIME_TYPES)[number])) {
      return `${label}: Unsupported file type (${file.type || 'unknown'}). Upload PDF, JPG, PNG, or DOCX.`;
    }
    const sizeKb = Math.ceil(file.size / 1024);
    if (sizeKb > VALIDATION_LIMITS.maxFileSizeKb) {
      return `${label}: File exceeds the 10 MB limit.`;
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !job) return;
    setFormError(null);

    // 1. Validate Personal & Contact fields
    if (!fullName.trim()) {
      setFormError('Please enter your full name exactly as printed on your passport.');
      return;
    }
    if (!isValidEmail(email)) {
      setFormError('Please enter a valid contact email address.');
      return;
    }
    if (!isValidPhone(phone)) {
      setFormError('Please enter a valid phone or WhatsApp number (including country code).');
      return;
    }
    if (!VALIDATION_PATTERNS.dateIso.test(dateOfBirth)) {
      setFormError('Please enter your date of birth.');
      return;
    }
    if (!nationality.trim() || !currentLocation.trim()) {
      setFormError('Please enter your nationality and current city/country.');
      return;
    }

    // 2. Validate Passport fields
    const normalizedPassport = passportNumber.trim().toUpperCase().replace(/\s+/g, '');
    if (!isValidPassportNumber(normalizedPassport)) {
      setFormError(
        'Please enter a valid passport number (5–24 uppercase letters, numbers, or hyphens).',
      );
      return;
    }
    if (!passportIssuingCountry.trim() || !VALIDATION_PATTERNS.dateIso.test(passportExpiryDate)) {
      setFormError('Please enter your passport issuing country and expiry date.');
      return;
    }

    // 3. Validate Academic Qualification fields
    if (!degreeTitle.trim() || !institutionName.trim() || !graduationYear.trim()) {
      setFormError(
        'Please enter your degree/certificate title, institution/board name, and graduation year.',
      );
      return;
    }

    // 4. Validate Language & Experience
    if (!languageProficiency.trim()) {
      setFormError('Please specify your language proficiency or test score.');
      return;
    }

    // 5. Validate Document Attachments (Passport copy, Academic Certificate, CV required)
    if (!passportDocId && !passportFile) {
      setFormError('Please attach your Passport Bio-Page copy (or select one from your Document Vault).');
      return;
    }
    if (!academicDocId && !academicFile) {
      setFormError('Please attach your Academic Certificate / Transcript (or select one from your Vault).');
      return;
    }
    if (!cvDocId && !cvFile) {
      setFormError('Please attach your updated CV / Resume (or select one from your Vault).');
      return;
    }

    if (passportFile) {
      const err = validateFile(passportFile, 'Passport Bio-Page');
      if (err) return setFormError(err);
    }
    if (academicFile) {
      const err = validateFile(academicFile, 'Academic Certificate');
      if (err) return setFormError(err);
    }
    if (cvFile) {
      const err = validateFile(cvFile, 'CV / Resume');
      if (err) return setFormError(err);
    }
    if (otherFile) {
      const err = validateFile(otherFile, 'Experience / Other Certificate');
      if (err) return setFormError(err);
    }

    if (!consent) {
      setFormError(
        'You must confirm accuracy and consent to sharing your application with the verified employer and RL partner.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const attachedSummary: string[] = [];

      const resolveAttachment = async (
        label: string,
        category: DocumentCategory,
        existingId: string,
        newFile: File | null,
        docExpiry?: string,
      ) => {
        if (existingId) {
          const found = vaultDocs.find((d) => d.id === existingId);
          if (found) {
            attachedSummary.push(`${label}: ${found.fileName} (${found.fileSizeKb} KB) [Ref:${found.id}]`);
          }
          return;
        }
        if (newFile) {
          const sizeKb = Math.max(1, Math.ceil(newFile.size / 1024));
          const createdId = await registerCandidateDocument({
            ownerUid: user.uid,
            category,
            fileName: newFile.name,
            fileSizeKb: sizeKb,
            mimeType: newFile.type,
            expiryDate: docExpiry,
          });
          attachedSummary.push(`${label}: ${newFile.name} (${sizeKb} KB) [Ref:${createdId}]`);
        }
      };

      await resolveAttachment('Passport', 'passport', passportDocId, passportFile, passportExpiryDate);
      await resolveAttachment('Academic Certificate', 'education', academicDocId, academicFile);
      await resolveAttachment('CV / Resume', 'cv', cvDocId, cvFile);
      if (otherDocId || otherFile) {
        await resolveAttachment('Experience / Other', 'experience', otherDocId, otherFile);
      }

      const expNumber = Math.max(0, Math.min(60, Number(yearsExperience) || 0));

      const res = await submitJobApplication({
        candidateUid: user.uid,
        candidateName: fullName,
        applicantEmail: email,
        applicantPhone: phone,
        dateOfBirth,
        nationality,
        currentLocation,
        passportNumber: normalizedPassport,
        passportIssuingCountry,
        passportExpiryDate,
        highestEducation,
        degreeTitle,
        institutionName,
        graduationYear,
        yearsExperience: expNumber,
        currentJobTitle,
        languageProficiency,
        skills,
        availability,
        attachedDocuments: attachedSummary,
        job,
        coverNote,
        consentSharedWithEmployer: consent,
      });

      if (syncProfile) {
        try {
          await updateOwnProfile(user.uid, {
            displayName: fullName,
            phone,
            nationality,
            currentCity: currentLocation,
            educationLevel: `${highestEducation} — ${degreeTitle}`,
            yearsExperience: expNumber,
            languages: languageProficiency
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
              .slice(0, 12),
            skills: skills
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
              .slice(0, 12),
          });
          await refreshProfile();
        } catch {
          // Non-blocking: application already submitted cleanly
        }
      }

      setSubmittedResult({
        id: res.id,
        referenceCode: res.referenceCode,
        attachedSummary,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setFormError('Unable to submit your application right now. Please verify your inputs and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <CardSkeletonGrid count={2} />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <EmptyState
          meta="Vacancy Unavailable"
          title="This job posting is unavailable or closed"
          description="Only active, admin-approved vacancies accept applications."
          actions={
            <ButtonLink to="/jobs" variant="navy">
              <ArrowLeft className="w-4 h-4" />
              Browse Verified Jobs
            </ButtonLink>
          }
        />
      </div>
    );
  }

  const passportVaultDocs = vaultDocs.filter((d) => d.category === 'passport');
  const academicVaultDocs = vaultDocs.filter((d) => d.category === 'education');
  const cvVaultDocs = vaultDocs.filter((d) => d.category === 'cv');
  const otherVaultDocs = vaultDocs.filter((d) =>
    ['experience', 'language', 'police_clearance', 'medical', 'other'].includes(d.category),
  );

  return (
    <div>
      {/* Top Dark Header */}
      <section className="bg-[#10243A] text-white border-b border-white/10">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <Link
            to={`/jobs/${job.slug}`}
            className="inline-flex items-center gap-1.5 text-xs text-white/75 hover:text-white mb-5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to vacancy details
          </Link>
          {job.employerBrand === 'Radisson Hotel Group' && (
            <div className="mb-3">
              <RadissonLogoMark inverted subBrand={job.hotelSubBrand || job.department} />
            </div>
          )}
          <MetaLine
            inverted
            items={[
              'Official Job Application',
              job.countryName,
              job.city,
              job.department || job.category,
            ]}
          />
          <h1 className="mt-2.5 text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Apply for {job.title}
          </h1>
          <p className="mt-1.5 text-sm text-white/80">
            {job.hotelProperty || job.employerName} · {job.partnerRlNumber}
          </p>
        </div>
      </section>

      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Application Area */}
        <div className="lg:col-span-8">
          {submittedResult ? (
            <div className="bg-white border border-[#DCE3EC] p-7 sm:p-9 space-y-6">
              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-6 h-6 text-[#15803D] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#15803D]">
                    Application Recorded
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#10243A]">
                    Your application has been submitted
                  </h2>
                  <p className="mt-2 text-sm text-[#3B4E64] leading-relaxed">
                    Keep your tracking reference code safe. You can review every submitted detail,
                    document registration, and recruitment milestone inside your Candidate Portal.
                  </p>
                </div>
              </div>

              <div className="bg-[#F5F7FA] border border-[#DCE3EC] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-[#5C6F85]">Reference Code</p>
                  <p className="mt-1 font-mono-data text-base font-bold text-[#10243A]">
                    {submittedResult.referenceCode}
                  </p>
                </div>
                <div>
                  <p className="text-[#5C6F85]">Employer &amp; Partner RL</p>
                  <p className="mt-1 font-medium text-[#10243A]">
                    {job.employerName} · {job.partnerRlNumber}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5C6F85] mb-2">
                  Documents Logged with This Application
                </h3>
                <ul className="space-y-1.5 text-xs font-mono-data text-[#3B4E64]">
                  {submittedResult.attachedSummary.map((line, i) => (
                    <li key={i} className="bg-[#F5F7FA] border border-[#EEF2F6] px-3 py-2">
                      {line}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <ButtonLink
                  to={`/candidate/applications/${submittedResult.id}`}
                  variant="primary"
                >
                  View Full Application Dossier
                </ButtonLink>
                <ButtonLink to="/candidate/applications" variant="navy">
                  All My Applications
                </ButtonLink>
                <ButtonLink to="/jobs" variant="outline">
                  Browse More Jobs
                </ButtonLink>
              </div>
            </div>
          ) : !user ? (
            <div className="bg-white border border-[#DCE3EC] p-7 sm:p-9 space-y-5">
              <div className="flex items-start gap-3">
                <Lock className="w-5 h-5 text-[#10243A] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-xl font-bold text-[#10243A]">
                    Sign in or create an account to submit your application
                  </h2>
                  <p className="mt-2 text-sm text-[#3B4E64] leading-relaxed">
                    Because overseas applications include sensitive passport numbers, academic
                    certificates, and contact details, our security rules require a verified account
                    so your dossier stays strictly private.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={() => void signInWithGoogle('candidate')}
                  disabled={signingIn}
                >
                  {signingIn ? 'Signing in…' : 'Continue with Google & Apply'}
                </Button>
                <ButtonLink
                  to="/login"
                  state={{ from: `/jobs/${job.slug}/apply` }}
                  variant="outline"
                  size="lg"
                >
                  Open Login / Sign Up Page
                </ButtonLink>
              </div>

              {authError && (
                <p className="text-xs text-[#B91C1C]" role="alert">
                  {authError}
                </p>
              )}
            </div>
          ) : !isAccountVerified ? (
            <div className="bg-white border border-[#DCE3EC] p-7 sm:p-9 space-y-5">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-xl font-bold text-[#10243A]">
                    Verify your email address to unlock your application
                  </h2>
                  <p className="mt-2 text-sm text-[#3B4E64] leading-relaxed">
                    We sent a verification link to{' '}
                    <span className="font-semibold text-[#10243A]">
                      {user.email || 'your email address'}
                    </span>
                    . Open your inbox (or spam folder), click the link, and refresh below.
                  </p>
                </div>
              </div>

              {verificationFeedback && (
                <p className="text-xs text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] px-3 py-2">
                  {verificationFeedback}
                </p>
              )}

              {authError && (
                <p className="text-xs text-[#B91C1C]" role="alert">
                  {authError}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  disabled={checkingVerification}
                  onClick={async () => {
                    setCheckingVerification(true);
                    setVerificationFeedback(null);
                    try {
                      const verified = await reloadVerificationStatus();
                      if (!verified) {
                        setVerificationFeedback(
                          'Email is not marked verified yet. Please click the verification link in your inbox and try again.',
                        );
                      }
                    } finally {
                      setCheckingVerification(false);
                    }
                  }}
                >
                  {checkingVerification ? 'Checking…' : "I've Verified — Continue"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={checkingVerification}
                  onClick={async () => {
                    setCheckingVerification(true);
                    setVerificationFeedback(null);
                    try {
                      const sent = await resendVerificationEmail();
                      if (sent) {
                        setVerificationFeedback(
                          'Verification email re-sent. Please check your inbox and spam folder.',
                        );
                      }
                    } finally {
                      setCheckingVerification(false);
                    }
                  }}
                >
                  Resend Verification Email
                </Button>
                <ButtonLink
                  to="/verify-email"
                  state={{ from: `/jobs/${job.slug}/apply` }}
                  variant="outline"
                  size="lg"
                >
                  Verification Options
                </ButtonLink>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <ComplianceNotice title="Zero Public Identity URLs · Verified Private Submission">
                Your passport bio-page, academic certificates, CV, and personal contact details are
                strictly isolated to your account, authorized Admin officers, and{' '}
                <strong>{job.employerName}</strong> only with your explicit consent below.
              </ComplianceNotice>

              {/* SECTION 01: PERSONAL & CONTACT DETAILS */}
              <div className="bg-white border border-[#DCE3EC] p-6 sm:p-7 space-y-5">
                <div>
                  <p className="font-mono-data text-xs text-[#9A7630]">01 · PERSONAL &amp; CONTACT</p>
                  <h2 className="mt-1 text-lg font-bold text-[#10243A]">
                    Applicant Identity &amp; Contact Information
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    id="app-fullname"
                    label="Full Name (as printed on Passport)"
                    required
                  >
                    <TextInput
                      id="app-fullname"
                      required
                      maxLength={120}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Md. Tariqul Islam"
                    />
                  </FormField>
                  <FormField id="app-email" label="Email Address" required>
                    <TextInput
                      id="app-email"
                      type="email"
                      required
                      maxLength={180}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormField
                    id="app-phone"
                    label="Phone / WhatsApp Number"
                    required
                    hint="Include country code"
                  >
                    <TextInput
                      id="app-phone"
                      type="tel"
                      required
                      maxLength={32}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+880 1700 000000"
                    />
                  </FormField>
                  <FormField id="app-dob" label="Date of Birth" required>
                    <TextInput
                      id="app-dob"
                      type="date"
                      required
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                    />
                  </FormField>
                  <FormField id="app-nat" label="Country / Nationality" required>
                    <SelectInput
                      id="app-nat"
                      required
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                    >
                      <option value="">Select country</option>
                      {nationality && !WORLD_COUNTRIES.some((c) => c.name === nationality) && (
                        <option value={nationality}>{nationality}</option>
                      )}
                      {WORLD_COUNTRIES.map((c) => (
                        <option key={c.code} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>
                </div>

                <FormField id="app-loc" label="Current City &amp; Country" required>
                  <TextInput
                    id="app-loc"
                    required
                    maxLength={120}
                    value={currentLocation}
                    onChange={(e) => setCurrentLocation(e.target.value)}
                    placeholder="e.g. Dhaka, Bangladesh"
                  />
                </FormField>
              </div>

              {/* SECTION 02: PASSPORT DETAILS */}
              <div className="bg-white border border-[#DCE3EC] p-6 sm:p-7 space-y-5">
                <div>
                  <p className="font-mono-data text-xs text-[#9A7630]">02 · PASSPORT DETAILS</p>
                  <h2 className="mt-1 text-lg font-bold text-[#10243A]">
                    Passport Number, Validity &amp; Bio-Page Copy
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormField
                    id="app-pp-num"
                    label="Passport Number"
                    required
                    hint="Uppercase letters & digits"
                  >
                    <TextInput
                      id="app-pp-num"
                      required
                      maxLength={24}
                      value={passportNumber}
                      onChange={(e) => setPassportNumber(e.target.value.toUpperCase())}
                      placeholder="e.g. A01234567"
                      className="font-mono-data"
                    />
                  </FormField>
                  <FormField id="app-pp-country" label="Issuing Country" required>
                    <SelectInput
                      id="app-pp-country"
                      required
                      value={passportIssuingCountry}
                      onChange={(e) => setPassportIssuingCountry(e.target.value)}
                    >
                      <option value="">Select issuing country</option>
                      {passportIssuingCountry &&
                        !WORLD_COUNTRIES.some((c) => c.name === passportIssuingCountry) && (
                          <option value={passportIssuingCountry}>{passportIssuingCountry}</option>
                        )}
                      {WORLD_COUNTRIES.map((c) => (
                        <option key={c.code} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>
                  <FormField id="app-pp-exp" label="Passport Expiry Date" required>
                    <TextInput
                      id="app-pp-exp"
                      type="date"
                      required
                      value={passportExpiryDate}
                      onChange={(e) => setPassportExpiryDate(e.target.value)}
                    />
                  </FormField>
                </div>

                <DocumentSlot
                  id="app-pp-file"
                  label="Passport Bio-Page Copy"
                  required
                  hint="Clear scan or photo of your passport biodata page (minimum 6 months validity recommended)."
                  existingDocs={passportVaultDocs}
                  selectedExistingId={passportDocId}
                  onSelectExistingId={setPassportDocId}
                  file={passportFile}
                  onFileChange={setPassportFile}
                />
              </div>

              {/* SECTION 03: ACADEMIC CERTIFICATES & EDUCATION */}
              <div className="bg-white border border-[#DCE3EC] p-6 sm:p-7 space-y-5">
                <div>
                  <p className="font-mono-data text-xs text-[#9A7630]">03 · ACADEMIC CREDENTIALS</p>
                  <h2 className="mt-1 text-lg font-bold text-[#10243A]">
                    Academic Qualification &amp; Certificates
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField id="app-edu-level" label="Highest Qualification" required>
                    <SelectInput
                      id="app-edu-level"
                      value={highestEducation}
                      onChange={(e) => setHighestEducation(e.target.value)}
                    >
                      {EDUCATION_LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>
                  <FormField id="app-degree" label="Degree / Trade / Certificate Title" required>
                    <TextInput
                      id="app-degree"
                      required
                      maxLength={160}
                      value={degreeTitle}
                      onChange={(e) => setDegreeTitle(e.target.value)}
                      placeholder="e.g. B.Sc in Nursing / Diploma in Electrical"
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <FormField
                      id="app-inst"
                      label="University / Institute / Board Name"
                      required
                    >
                      <TextInput
                        id="app-inst"
                        required
                        maxLength={160}
                        value={institutionName}
                        onChange={(e) => setInstitutionName(e.target.value)}
                        placeholder="e.g. Bangladesh Technical Education Board"
                      />
                    </FormField>
                  </div>
                  <FormField id="app-grad-yr" label="Graduation Year" required>
                    <TextInput
                      id="app-grad-yr"
                      required
                      maxLength={10}
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(e.target.value)}
                      placeholder="e.g. 2022"
                      className="font-mono-data"
                    />
                  </FormField>
                </div>

                <DocumentSlot
                  id="app-edu-file"
                  label="Academic Certificate / Marksheet / Transcript"
                  required
                  hint="Combine your main academic certificate & marksheet into a PDF or clear image."
                  existingDocs={academicVaultDocs}
                  selectedExistingId={academicDocId}
                  onSelectExistingId={setAcademicDocId}
                  file={academicFile}
                  onFileChange={setAcademicFile}
                />
              </div>

              {/* SECTION 04: EXPERIENCE, LANGUAGE, CV & OTHER DETAILS */}
              <div className="bg-white border border-[#DCE3EC] p-6 sm:p-7 space-y-5">
                <div>
                  <p className="font-mono-data text-xs text-[#9A7630]">
                    04 · EXPERIENCE, LANGUAGE &amp; SUPPORTING FILES
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-[#10243A]">
                    Work History, Skills, CV &amp; Other Details
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormField id="app-exp-yrs" label="Total Years of Experience" required>
                    <TextInput
                      id="app-exp-yrs"
                      type="number"
                      min={0}
                      max={60}
                      required
                      value={yearsExperience}
                      onChange={(e) => setYearsExperience(e.target.value)}
                    />
                  </FormField>
                  <div className="sm:col-span-2">
                    <FormField
                      id="app-curr-role"
                      label="Current / Most Recent Job Title &amp; Employer"
                    >
                      <TextInput
                        id="app-curr-role"
                        maxLength={160}
                        value={currentJobTitle}
                        onChange={(e) => setCurrentJobTitle(e.target.value)}
                        placeholder="e.g. Senior Welder at Apex Fabrication Ltd."
                      />
                    </FormField>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    id="app-lang"
                    label="Language Proficiency &amp; Test Scores"
                    required
                  >
                    <TextInput
                      id="app-lang"
                      required
                      maxLength={200}
                      value={languageProficiency}
                      onChange={(e) => setLanguageProficiency(e.target.value)}
                      placeholder="e.g. English (IELTS 6.5), German A2"
                    />
                  </FormField>
                  <FormField id="app-avail" label="Availability / Notice Period" required>
                    <SelectInput
                      id="app-avail"
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value)}
                    >
                      {AVAILABILITY_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </SelectInput>
                  </FormField>
                </div>

                <FormField id="app-skills" label="Key Trade / Technical Skills (comma separated)">
                  <TextInput
                    id="app-skills"
                    maxLength={400}
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="e.g. MIG/TIG Welding, Blueprint Reading, Safety Compliance"
                  />
                </FormField>

                <DocumentSlot
                  id="app-cv-file"
                  label="Updated CV / Resume"
                  required
                  hint="Include clear employment dates, duties, and employer names."
                  existingDocs={cvVaultDocs}
                  selectedExistingId={cvDocId}
                  onSelectExistingId={setCvDocId}
                  file={cvFile}
                  onFileChange={setCvFile}
                />

                <DocumentSlot
                  id="app-other-file"
                  label="Experience Letter / Language Score / Trade Certificate (Optional)"
                  hint="Attach employment experience letters, IELTS/JLPT/Goethe scorecards, or police clearance if available."
                  existingDocs={otherVaultDocs}
                  selectedExistingId={otherDocId}
                  onSelectExistingId={setOtherDocId}
                  file={otherFile}
                  onFileChange={setOtherFile}
                />

                <FormField
                  id="app-cover"
                  label="Cover Note / Additional Details (optional)"
                  hint="Share any extra licences, trade test pass details, or visa history relevant to this vacancy."
                >
                  <TextareaInput
                    id="app-cover"
                    maxLength={2000}
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    placeholder="Write a brief message for the screening officer and overseas employer..."
                  />
                </FormField>
              </div>

              {/* SECTION 05: DECLARATION & CONSENT */}
              <div className="bg-white border border-[#DCE3EC] p-6 sm:p-7 space-y-4">
                <div>
                  <p className="font-mono-data text-xs text-[#9A7630]">05 · DECLARATION</p>
                  <h2 className="mt-1 text-lg font-bold text-[#10243A]">
                    Consent &amp; Submission
                  </h2>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#3B4E64] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={syncProfile}
                    onChange={(e) => setSyncProfile(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>
                    Save my contact, education, language, and experience details to my{' '}
                    <strong className="text-[#10243A]">Candidate Profile</strong> for faster future
                    applications.
                  </span>
                </label>

                <label className="flex items-start gap-2.5 text-xs text-[#3B4E64] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>
                    I confirm that all personal, passport, academic, and employment details provided
                    above are accurate, and I explicitly consent to sharing this application with{' '}
                    <strong className="text-[#10243A]">{job.employerName}</strong> and named
                    recruiting partner{' '}
                    <strong className="text-[#10243A]">
                      {job.partnerName} ({job.partnerRlNumber})
                    </strong>{' '}
                    solely for this vacancy.
                  </span>
                </label>

                {formError && (
                  <p className="text-xs font-medium text-[#B91C1C]" role="alert">
                    {formError}
                  </p>
                )}

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                    {submitting ? 'Submitting Application…' : 'Submit Complete Application'}
                  </Button>
                  <ButtonLink to={`/jobs/${job.slug}`} variant="ghost">
                    Cancel
                  </ButtonLink>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Sticky Vacancy & Document Checklist Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-[#DCE3EC] p-6 space-y-4">
            <h2 className="text-sm font-bold text-[#10243A]">Vacancy Summary</h2>
            <dl className="divide-y divide-[#EEF2F6] text-xs">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#5C6F85]">Role</dt>
                <dd className="font-medium text-[#10243A] text-right">{job.title}</dd>
              </div>
              {job.department && (
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5C6F85]">Department</dt>
                  <dd className="text-[#10243A] text-right">{job.department}</dd>
                </div>
              )}
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#5C6F85]">Location</dt>
                <dd className="text-[#10243A] text-right">
                  {job.city}, {job.countryName}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#5C6F85]">Salary</dt>
                <dd className="font-mono-data font-medium text-[#10243A] text-right">
                  {formatJobSalary(job)}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#5C6F85]">Schedule</dt>
                <dd className="text-[#10243A] text-right">
                  {job.employmentScheduleLabel || job.employmentType.replace('_', ' ')}
                </dd>
              </div>
              {job.plannedStartDate && (
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5C6F85]">Planned Start</dt>
                  <dd className="font-mono-data text-[#10243A]">{job.plannedStartDate}</dd>
                </div>
              )}
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#5C6F85]">Min Experience</dt>
                <dd className="text-[#10243A]">{job.experienceMinYears} years</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#5C6F85]">Education</dt>
                <dd className="text-[#10243A] text-right">{job.educationRequirement}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#5C6F85]">Language</dt>
                <dd className="text-[#10243A] text-right">{job.languageRequirement}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#5C6F85]">Deadline</dt>
                <dd className="font-mono-data text-[#10243A]">{job.deadline}</dd>
              </div>
            </dl>
          </div>

          {job.requiredDocuments.length > 0 && (
            <div className="bg-white border border-[#DCE3EC] p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#10243A]">
                <FileText className="w-4 h-4 text-[#2563EB]" />
                Employer Required Documents
              </div>
              <ul className="space-y-2 text-xs text-[#3B4E64]">
                {job.requiredDocuments.map((d, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#B48F45]">—</span>
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="bg-[#FAF6EC] border border-[#E6D6B3] p-6 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#10243A]">
              <ShieldCheck className="w-4 h-4 text-[#9A7630]" />
              Responsible RL Partner
            </div>
            <p className="text-sm font-semibold text-[#10243A]">{job.partnerName}</p>
            <p className="text-xs font-mono-data text-[#3B4E64]">Licence: {job.partnerRlNumber}</p>
            <p className="text-xs text-[#5C6F85] leading-relaxed">
              {job.visaSponsorshipDetails}
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}
