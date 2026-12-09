import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock, Trash2 } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { ApplicationDossierSection } from '../../components/applications/ApplicationDossierSection';
import { formatJobSalary, RadissonLogoMark } from '../../components/branding/RadissonBranding';
import { useAuth } from '../../context/AuthContext';
import {
  createSupportTicket,
  getApplicationById,
  listCandidateApplications,
  listCandidateConsultations,
  listCandidateDocuments,
  listPublishedJobs,
  listSavedJobs,
  listUserSupportTickets,
  registerCandidateDocument,
  removeSavedJob,
  updateOwnProfile,
} from '../../services/repository';
import { ALLOWED_DOCUMENT_MIME_TYPES, VALIDATION_LIMITS } from '../../lib/validation';
import { WORLD_COUNTRIES } from '../../data/worldCountries';
import type {
  CandidateDocument,
  ConsultationBooking,
  DocumentCategory,
  JobApplication,
  JobPosting,
  SavedJobRecord,
  SupportTicket,
} from '../../types/domain';
import {
  Button,
  ButtonLink,
  ComplianceNotice,
  EmptyState,
  FormField,
  MetaLine,
  SelectInput,
  StatusText,
  TableSkeleton,
  TextareaInput,
  TextInput,
} from '../../components/ui/DesignSystem';

export function CandidateDashboardPage() {
  const { user, profile } = useAuth();
  const [apps, setApps] = useState<JobApplication[]>([]);
  const [docs, setDocs] = useState<CandidateDocument[]>([]);
  const [saved, setSaved] = useState<SavedJobRecord[]>([]);
  const [appointments, setAppointments] = useState<ConsultationBooking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([
      listCandidateApplications(user.uid),
      listCandidateDocuments(user.uid),
      listSavedJobs(user.uid),
      listCandidateConsultations(user.uid),
    ])
      .then(([a, d, s, c]) => {
        if (!active) return;
        setApps(a);
        setDocs(d);
        setSaved(s);
        setAppointments(c);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const completedFields = [
    profile?.displayName,
    profile?.phone,
    profile?.nationality,
    profile?.currentCity,
    profile?.educationLevel,
    profile?.languages?.length,
    profile?.preferredCountries?.length,
    profile?.skills?.length,
  ].filter(Boolean).length;
  const completionPct = Math.round((completedFields / 8) * 100);

  return (
    <PortalLayout
      area="candidate"
      breadcrumb="Dashboard"
      actions={
        <ButtonLink to="/candidate/jobs" variant="primary" size="sm">
          Find Jobs
        </ButtonLink>
      }
    >
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-[#10243A]">
            Welcome, {profile?.displayName || user?.displayName || 'Candidate'}
          </h1>
          <p className="text-sm text-[#5C6F85] mt-1">
            Private candidate overview · All personal records are isolated to your account.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#DCE3EC] divide-y lg:divide-y-0 lg:divide-x divide-[#DCE3EC]">
          <div className="p-5">
            <p className="text-xs text-[#5C6F85]">Profile completion</p>
            <p className="mt-1 font-mono-data text-2xl font-medium text-[#10243A] tabular-nums">
              {completionPct}%
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#5C6F85]">Applications</p>
            <p className="mt-1 font-mono-data text-2xl font-medium text-[#10243A] tabular-nums">
              {apps.length}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#5C6F85]">Documents logged</p>
            <p className="mt-1 font-mono-data text-2xl font-medium text-[#10243A] tabular-nums">
              {docs.length}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#5C6F85]">Appointments</p>
            <p className="mt-1 font-mono-data text-2xl font-medium text-[#10243A] tabular-nums">
              {appointments.length}
            </p>
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={3} cols={4} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#DCE3EC] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#10243A]">Recent Applications</h2>
                <Link to="/candidate/applications" className="text-xs text-[#2563EB] hover:underline">
                  View all
                </Link>
              </div>
              {apps.length === 0 ? (
                <p className="text-sm text-[#5C6F85]">
                  No job applications submitted yet. Browse{' '}
                  <Link to="/jobs" className="text-[#2563EB] underline">
                    verified international vacancies
                  </Link>
                  .
                </p>
              ) : (
                <ul className="divide-y divide-[#EEF2F6]">
                  {apps.slice(0, 5).map((a) => (
                    <li key={a.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          to={`/candidate/applications/${a.id}`}
                          className="text-sm font-semibold text-[#10243A] hover:text-[#2563EB] truncate block"
                        >
                          {a.jobTitle}
                        </Link>
                        <MetaLine items={[a.referenceCode, a.countryName, a.partnerRlNumber]} />
                      </div>
                      <StatusText status={a.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="bg-white border border-[#DCE3EC] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#10243A]">Readiness Checklist</h2>
                <Link to="/candidate/profile" className="text-xs text-[#2563EB] hover:underline">
                  Edit profile
                </Link>
              </div>
              <ul className="space-y-2.5 text-sm text-[#3B4E64]">
                <li>
                  — Contact &amp; city info:{' '}
                  <strong>{profile?.phone && profile?.currentCity ? 'Complete' : 'Missing'}</strong>
                </li>
                <li>
                  — Education &amp; languages:{' '}
                  <strong>
                    {profile?.educationLevel && profile?.languages?.length ? 'Complete' : 'Missing'}
                  </strong>
                </li>
                <li>
                  — Saved verified jobs: <strong className="tabular-nums">{saved.length}</strong>
                </li>
                <li>
                  — Required document files registered:{' '}
                  <strong className="tabular-nums">{docs.length}</strong>
                </li>
              </ul>
              <div className="pt-2 flex flex-wrap gap-2.5">
                <ButtonLink to="/candidate/documents" variant="outline" size="sm">
                  Open Document Vault
                </ButtonLink>
                <ButtonLink to="/consultation" variant="navy" size="sm">
                  Book Consultation
                </ButtonLink>
              </div>
            </div>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}

export function CandidateProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [displayName, setDisplayName] = useState(profile?.displayName || user?.displayName || '');
  const [phone, setPhone] = useState(profile?.phone || user?.phoneNumber || '');
  const [nationality, setNationality] = useState(profile?.nationality || '');
  const [currentCity, setCurrentCity] = useState(profile?.currentCity || '');
  const [educationLevel, setEducationLevel] = useState(profile?.educationLevel || '');
  const [yearsExperience, setYearsExperience] = useState(String(profile?.yearsExperience ?? 0));
  const [languages, setLanguages] = useState((profile?.languages || []).join(', '));
  const [skills, setSkills] = useState((profile?.skills || []).join(', '));
  const [preferredCountries, setPreferredCountries] = useState(
    (profile?.preferredCountries || []).join(', '),
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSavedNotice(false);
    try {
      await updateOwnProfile(user.uid, {
        displayName,
        phone,
        nationality,
        currentCity,
        educationLevel,
        yearsExperience: Number(yearsExperience) || 0,
        languages: languages.split(',').map((s) => s.trim()).filter(Boolean),
        skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
        preferredCountries: preferredCountries.split(',').map((s) => s.trim()).filter(Boolean),
      });
      await refreshProfile();
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalLayout area="candidate" breadcrumb="My Profile">
      <div className="max-w-3xl bg-white border border-[#DCE3EC] p-6 sm:p-8 space-y-6">
        <div>
          <h1 className="text-xl font-bold text-[#10243A]">Candidate Profile</h1>
          <p className="text-xs text-[#5C6F85] mt-1">
            Saved directly to your private Firestore profile. Never publicly visible.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField id="cp-name" label="Full Name" required>
              <TextInput
                id="cp-name"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </FormField>
            <FormField id="cp-phone" label="Phone / WhatsApp">
              <TextInput
                id="cp-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1XXX-XXXXXX"
              />
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField id="cp-nat" label="Country / Nationality">
              <SelectInput
                id="cp-nat"
                value={nationality}
                onChange={(e) => setNationality(e.target.value)}
              >
                <option value="">Select your country</option>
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
            <FormField id="cp-city" label="Current City">
              <TextInput
                id="cp-city"
                value={currentCity}
                onChange={(e) => setCurrentCity(e.target.value)}
                placeholder="e.g. Dhaka, Chattogram, Sylhet"
              />
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField id="cp-edu" label="Highest Education">
              <TextInput
                id="cp-edu"
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                placeholder="e.g. BSc Nursing, Diploma in Electrical"
              />
            </FormField>
            <FormField id="cp-exp" label="Years of Relevant Experience">
              <TextInput
                id="cp-exp"
                type="number"
                min={0}
                max={60}
                value={yearsExperience}
                onChange={(e) => setYearsExperience(e.target.value)}
              />
            </FormField>
          </div>
          <FormField id="cp-lang" label="Languages & Levels (comma-separated)">
            <TextInput
              id="cp-lang"
              value={languages}
              onChange={(e) => setLanguages(e.target.value)}
              placeholder="Bengali (Native), English (IELTS 6.5), German (B1)"
            />
          </FormField>
          <FormField id="cp-skills" label="Core Skills (comma-separated)">
            <TextInput
              id="cp-skills"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="ICU Care, TIG Welding, TypeScript, AutoCAD"
            />
          </FormField>
          <FormField id="cp-dest" label="Preferred Destination Countries (comma-separated)">
            <TextInput
              id="cp-dest"
              value={preferredCountries}
              onChange={(e) => setPreferredCountries(e.target.value)}
              placeholder="Canada, Germany, Japan"
            />
          </FormField>

          <div className="flex items-center gap-4 pt-2">
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save Profile'}
            </Button>
            {savedNotice && (
              <span className="text-xs font-medium text-[#15803D] inline-flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Saved
              </span>
            )}
          </div>
        </form>
      </div>
    </PortalLayout>
  );
}

export function CandidateDocumentsPage() {
  const { user } = useAuth();
  const [docs, setDocs] = useState<CandidateDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<DocumentCategory>('cv');
  const [expiryDate, setExpiryDate] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      setDocs(await listCandidateDocuments(user.uid));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [user]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedFile) {
      setError('Select a PDF, DOCX, JPEG, or PNG document to validate and register.');
      return;
    }
    if (!ALLOWED_DOCUMENT_MIME_TYPES.includes(selectedFile.type as (typeof ALLOWED_DOCUMENT_MIME_TYPES)[number])) {
      setError('Unsupported file type. Allowed formats: PDF, DOCX, JPG, PNG.');
      return;
    }
    const sizeKb = Math.ceil(selectedFile.size / 1024);
    if (sizeKb > VALIDATION_LIMITS.maxFileSizeKb) {
      setError('File exceeds the 10 MB security size limit.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await registerCandidateDocument({
        ownerUid: user.uid,
        category,
        fileName: selectedFile.name,
        fileSizeKb: sizeKb,
        mimeType: selectedFile.type,
        expiryDate,
      });
      setSelectedFile(null);
      setExpiryDate('');
      await load();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PortalLayout area="candidate" breadcrumb="My Documents">
      <div className="space-y-6">
        <ComplianceNotice title="Zero Public Identity URLs · Private Storage Policy">
          <span className="inline-flex items-center gap-1 mr-1">
            <Lock className="w-3.5 h-3.5" />
          </span>
          This phase validates file types and logs strictly private document verification metadata
          in Firestore (never storing raw base64 passport blobs in public fields). Binary object
          storage with signed expiring URLs and malware scanning is wired in Phase 10 infrastructure.
        </ComplianceNotice>

        <form
          onSubmit={handleRegister}
          className="bg-white border border-[#DCE3EC] p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
        >
          <div className="md:col-span-3">
            <FormField id="doc-cat" label="Document Category" required>
              <SelectInput
                id="doc-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as DocumentCategory)}
              >
                <option value="cv">CV / Resume</option>
                <option value="passport">Passport Bio Page</option>
                <option value="education">Education Certificate</option>
                <option value="experience">Experience Reference</option>
                <option value="language">Language Score Report</option>
                <option value="police_clearance">Police Clearance</option>
                <option value="medical">Medical Fitness Report</option>
                <option value="other">Other Document</option>
              </SelectInput>
            </FormField>
          </div>
          <div className="md:col-span-4">
            <FormField id="doc-file" label="Select File (PDF/JPG/PNG/DOCX, max 10MB)" required>
              <input
                id="doc-file"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.docx"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-[#3B4E64] file:mr-3 file:py-2 file:px-3 file:border file:border-[#C5D0DE] file:bg-[#F5F7FA] file:text-xs file:font-medium file:text-[#10243A]"
              />
            </FormField>
          </div>
          <div className="md:col-span-3">
            <FormField id="doc-exp" label="Expiry Date (if applicable)">
              <TextInput
                id="doc-exp"
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
              />
            </FormField>
          </div>
          <div className="md:col-span-2">
            <Button type="submit" variant="primary" disabled={submitting} className="w-full">
              {submitting ? 'Logging…' : 'Register'}
            </Button>
          </div>
          {error && (
            <p className="md:col-span-12 text-xs text-[#B91C1C]" role="alert">
              {error}
            </p>
          )}
        </form>

        {loading ? (
          <TableSkeleton rows={3} cols={5} />
        ) : docs.length === 0 ? (
          <EmptyState
            title="No documents registered yet"
            description="Register your CV, academic certificates, experience references, or language score reports to track verification statuses (Uploaded, Pending, Verified, Rejected, Expired)."
          />
        ) : (
          <div className="bg-white border border-[#DCE3EC] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-[#DCE3EC] bg-[#F5F7FA] text-xs font-semibold text-[#10243A]">
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">File Name</th>
                  <th className="py-3 px-4">Size</th>
                  <th className="py-3 px-4">Expiry</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6] text-xs">
                {docs.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3 px-4 capitalize font-medium text-[#10243A]">
                      {d.category.replace('_', ' ')}
                    </td>
                    <td className="py-3 px-4 text-[#3B4E64]">{d.fileName}</td>
                    <td className="py-3 px-4 font-mono-data text-[#5C6F85]">{d.fileSizeKb} KB</td>
                    <td className="py-3 px-4 font-mono-data text-[#5C6F85]">
                      {d.expiryDate || '—'}
                    </td>
                    <td className="py-3 px-4">
                      <StatusText status={d.status} />
                      {d.reviewNote && (
                        <p className="text-[11px] text-[#5C6F85] mt-0.5">{d.reviewNote}</p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}

export function CandidateJobsPage() {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listPublishedJobs(50)
      .then(setJobs)
      .finally(() => setLoading(false));
  }, []);

  return (
    <PortalLayout area="candidate" breadcrumb="Job Search">
      {loading ? (
        <TableSkeleton rows={3} cols={4} />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No open verified jobs match right now"
          description="Keep your profile updated so you are ready as soon as admin-approved vacancies are published."
          actions={
            <ButtonLink to="/candidate/profile" variant="navy">
              Complete My Profile
            </ButtonLink>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {jobs.map((j) => (
            <div
              key={j.id}
              className="bg-white border border-[#DCE3EC] hover:border-[#10243A] p-6 transition-colors flex flex-col justify-between gap-4"
            >
              <div>
                {j.employerBrand === 'Radisson Hotel Group' && (
                  <div className="mb-3 pb-2.5 border-b border-[#EEF2F6]">
                    <RadissonLogoMark subBrand={j.hotelSubBrand || j.department} />
                  </div>
                )}
                <MetaLine items={[j.countryName, j.city, j.department || j.partnerRlNumber]} />
                <Link to={`/jobs/${j.slug}`} className="block">
                  <h2 className="mt-2 text-lg font-bold text-[#10243A] hover:text-[#2563EB]">
                    {j.title}
                  </h2>
                </Link>
                <p className="text-sm text-[#3B4E64]">{j.hotelProperty || j.employerName}</p>
                <p className="mt-3 text-xs font-mono-data text-[#10243A]">
                  {formatJobSalary(j)}
                </p>
              </div>
              <div className="pt-3 border-t border-[#EEF2F6] flex items-center justify-between">
                <Link to={`/jobs/${j.slug}`} className="text-xs font-medium text-[#3B4E64] hover:underline">
                  View Details
                </Link>
                <ButtonLink to={`/jobs/${j.slug}/apply`} variant="primary" size="sm">
                  Apply Now
                </ButtonLink>
              </div>
            </div>
          ))}
        </div>
      )}
    </PortalLayout>
  );
}

export function CandidateSavedJobsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<SavedJobRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    listSavedJobs(user.uid)
      .then(setItems)
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <PortalLayout area="candidate" breadcrumb="Saved Jobs">
      {loading ? (
        <TableSkeleton rows={3} cols={3} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No saved jobs yet"
          description="Bookmark verified openings from the job board to compare salaries, deadlines, and RL partners here."
          actions={
            <ButtonLink to="/jobs" variant="primary">
              Browse Verified Jobs
            </ButtonLink>
          }
        />
      ) : (
        <div className="bg-white border border-[#DCE3EC] divide-y divide-[#EEF2F6]">
          {items.map((item) => (
            <div key={item.id} className="p-5 flex items-center justify-between gap-4">
              <div>
                <Link
                  to={`/jobs/${item.jobSlug}`}
                  className="text-base font-bold text-[#10243A] hover:text-[#2563EB]"
                >
                  {item.jobTitle}
                </Link>
                <MetaLine items={[item.employerName, item.countryName]} />
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!user) return;
                  await removeSavedJob(user.uid, item.jobId);
                  setItems((prev) => prev.filter((x) => x.jobId !== item.jobId));
                }}
                className="text-xs text-[#5C6F85] hover:text-[#B91C1C] inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </PortalLayout>
  );
}

export function CandidateApplicationsPage() {
  const { user } = useAuth();
  const [apps, setApps] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    listCandidateApplications(user.uid)
      .then(setApps)
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <PortalLayout area="candidate" breadcrumb="My Applications">
      {loading ? (
        <TableSkeleton rows={4} cols={5} />
      ) : apps.length === 0 ? (
        <EmptyState
          title="You have not applied to any vacancies yet"
          description="Once you apply to an admin-approved job, your reference number, RL partner, and live pipeline status appear here."
          actions={
            <ButtonLink to="/jobs" variant="primary">
              Explore Jobs
            </ButtonLink>
          }
        />
      ) : (
        <div className="bg-white border border-[#DCE3EC] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#DCE3EC] bg-[#F5F7FA] text-xs font-semibold text-[#10243A]">
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Employer &amp; Country</th>
                <th className="py-3 px-4">RL Partner</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6] text-xs">
              {apps.map((a) => (
                <tr key={a.id} className="hover:bg-[#F5F7FA]/60">
                  <td className="py-3 px-4 font-mono-data text-[#10243A]">
                    <Link to={`/candidate/applications/${a.id}`} className="text-[#2563EB] hover:underline">
                      {a.referenceCode}
                    </Link>
                  </td>
                  <td className="py-3 px-4 font-medium text-[#10243A]">{a.jobTitle}</td>
                  <td className="py-3 px-4 text-[#3B4E64]">
                    {a.employerName} · {a.countryName}
                  </td>
                  <td className="py-3 px-4 font-mono-data text-[#5C6F85]">{a.partnerRlNumber}</td>
                  <td className="py-3 px-4">
                    <StatusText status={a.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PortalLayout>
  );
}

export function CandidateApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [app, setApp] = useState<JobApplication | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getApplicationById(id)
      .then(setApp)
      .catch(() => setApp(null))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <PortalLayout area="candidate" breadcrumb="Application Details">
      <Link
        to="/candidate/applications"
        className="inline-flex items-center gap-1.5 text-xs text-[#5C6F85] hover:text-[#10243A] mb-5"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to My Applications
      </Link>
      {loading ? (
        <TableSkeleton rows={3} cols={2} />
      ) : !app ? (
        <EmptyState
          title="Application record not found"
          description="You can only view applications belonging to your verified account."
        />
      ) : (
        <div className="bg-white border border-[#DCE3EC] p-7 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono-data text-xs text-[#B48F45]">{app.referenceCode}</p>
              <h1 className="mt-1 text-2xl font-bold text-[#10243A]">{app.jobTitle}</h1>
              <MetaLine items={[app.employerName, app.countryName, `Partner ${app.partnerRlNumber}`]} />
            </div>
            <StatusText status={app.status} />
          </div>
          <div className="pt-4 border-t border-[#EEF2F6]">
            <h2 className="text-xs font-semibold text-[#5C6F85] mb-1.5">Next Steps</h2>
            <p className="text-sm text-[#3B4E64]">
              {app.nextStepNote ||
                'Your application is queued for recruitment officer screening against employer criteria.'}
            </p>
          </div>
          <ApplicationDossierSection app={app} />
        </div>
      )}
    </PortalLayout>
  );
}

export function CandidateAppointmentsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<ConsultationBooking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    listCandidateConsultations(user.uid)
      .then(setItems)
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <PortalLayout
      area="candidate"
      breadcrumb="Appointments"
      actions={
        <ButtonLink to="/consultation" variant="primary" size="sm">
          Book Consultation
        </ButtonLink>
      }
    >
      {loading ? (
        <TableSkeleton rows={3} cols={4} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No scheduled appointments"
          description="Consultation bookings created while signed in appear here automatically."
          actions={
            <ButtonLink to="/consultation" variant="primary">
              Schedule Advisory Session
            </ButtonLink>
          }
        />
      ) : (
        <div className="bg-white border border-[#DCE3EC] divide-y divide-[#EEF2F6]">
          {items.map((c) => (
            <div key={c.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono-data text-xs text-[#B48F45]">{c.referenceCode}</p>
                <p className="text-sm font-bold text-[#10243A] capitalize mt-0.5">
                  {c.serviceType.replace('_', ' ')} · {c.countrySlug}
                </p>
                <MetaLine items={[c.preferredDate, c.preferredTime]} />
              </div>
              <StatusText status={c.status} />
            </div>
          ))}
        </div>
      )}
    </PortalLayout>
  );
}

export function CandidateSupportPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [category, setCategory] = useState<SupportTicket['category']>('application');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    if (!user) return;
    setTickets(await listUserSupportTickets(user.uid));
  };

  useEffect(() => {
    void load();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !subject.trim() || !message.trim()) return;
    setSubmitting(true);
    try {
      await createSupportTicket({ ownerUid: user.uid, category, subject, message });
      setSubject('');
      setMessage('');
      await load();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PortalLayout area="candidate" breadcrumb="Support Center">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-[#DCE3EC] p-6 space-y-4 h-fit"
        >
          <h1 className="text-lg font-bold text-[#10243A]">Open a Support Ticket</h1>
          <FormField id="tk-cat" label="Category" required>
            <SelectInput
              id="tk-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as SupportTicket['category'])}
            >
              <option value="application">Application Inquiry</option>
              <option value="documents">Document Verification</option>
              <option value="payments">Payments &amp; Receipts</option>
              <option value="immigration">Immigration Case</option>
              <option value="account">Account / Data Deletion</option>
              <option value="complaint">Anti-Fraud / Complaint</option>
            </SelectInput>
          </FormField>
          <FormField id="tk-sub" label="Subject" required>
            <TextInput
              id="tk-sub"
              required
              maxLength={160}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </FormField>
          <FormField id="tk-msg" label="Details" required>
            <TextareaInput
              id="tk-msg"
              required
              maxLength={2000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </FormField>
          <Button type="submit" variant="primary" disabled={submitting} className="w-full">
            {submitting ? 'Submitting…' : 'Submit Ticket'}
          </Button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-bold text-[#10243A]">Your Tickets ({tickets.length})</h2>
          {tickets.length === 0 ? (
            <EmptyState
              title="No support tickets"
              description="Submitted inquiries, complaints, and data-deletion requests are tracked privately here."
            />
          ) : (
            <div className="bg-white border border-[#DCE3EC] divide-y divide-[#EEF2F6]">
              {tickets.map((t) => (
                <div key={t.id} className="p-5 space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono-data text-xs text-[#B48F45]">{t.ticketCode}</span>
                    <StatusText status={t.status} />
                  </div>
                  <p className="text-sm font-bold text-[#10243A]">{t.subject}</p>
                  <p className="text-xs text-[#3B4E64]">{t.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PortalLayout>
  );
}

export function CandidateModulePlannedPage({
  title,
  phase,
  description,
}: {
  title: string;
  phase: number;
  description: string;
}) {
  return (
    <PortalLayout area="candidate" breadcrumb={title}>
      <EmptyState
        meta={`Roadmap Module · Phase ${phase}`}
        title={title}
        description={description}
        actions={
          <ButtonLink to="/candidate/dashboard" variant="outline">
            Return to Dashboard
          </ButtonLink>
        }
      />
    </PortalLayout>
  );
}
