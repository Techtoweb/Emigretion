import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { ApplicationDossierSection } from '../../components/applications/ApplicationDossierSection';
import { useAuth } from '../../context/AuthContext';
import { DESTINATION_COUNTRIES } from '../../data/countries';
import { JOB_CATEGORIES } from '../../config/navigation';
import { ROLE_LABELS } from '../../config/routes';
import { VALIDATION_PATTERNS } from '../../lib/validation';
import {
  adminCreatePartner,
  adminListAllJobs,
  adminListAllPartners,
  adminListApplications,
  adminListConsultations,
  adminListDocuments,
  adminListInquiries,
  adminListProposals,
  adminListUsers,
  adminUpdateApplicationStatus,
  adminUpdateConsultationStatus,
  adminUpdateDocumentStatus,
  adminUpdateJobStatus,
  createJobPosting,
  getAdminOverviewCounts,
  getApplicationById,
} from '../../services/repository';
import type {
  ApplicationStatus,
  CandidateDocument,
  ConsultationBooking,
  ContactInquiry,
  EmploymentType,
  EmployerProposal,
  JobApplication,
  JobPosting,
  RecruitingPartner,
  UserProfile,
} from '../../types/domain';
import {
  Button,
  ButtonLink,
  EmptyState,
  FormField,
  MetaLine,
  SelectInput,
  StatusText,
  TableSkeleton,
  TextareaInput,
  TextInput,
} from '../../components/ui/DesignSystem';

export function AdminOverviewPage() {
  const [counts, setCounts] = useState({
    users: 0,
    jobs: 0,
    applications: 0,
    partners: 0,
    consultations: 0,
    proposals: 0,
    inquiries: 0,
  });
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAdminOverviewCounts(), adminListInquiries(5)])
      .then(([c, inq]) => {
        setCounts(c);
        setInquiries(inq);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <PortalLayout
      area="admin"
      breadcrumb="Overview"
      actions={
        <>
          <ButtonLink to="/admin/partners" variant="outline" size="sm">
            Add RL Partner
          </ButtonLink>
          <ButtonLink to="/admin/jobs/new" variant="primary" size="sm">
            Publish Job
          </ButtonLink>
        </>
      }
    >
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-[#10243A]">Admin Command Center</h1>
          <p className="text-sm text-[#5C6F85] mt-1">
            Live Firestore aggregate counts across users, jobs, RL partners, and intake queues.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 bg-white border border-[#DCE3EC] divide-y md:divide-y-0 md:divide-x divide-[#DCE3EC]">
          {[
            { label: 'Registered Users', val: counts.users, to: '/admin/candidates' },
            { label: 'Job Requisitions', val: counts.jobs, to: '/admin/jobs' },
            { label: 'Applications', val: counts.applications, to: '/admin/applications' },
            { label: 'RL Partners', val: counts.partners, to: '/admin/partners' },
          ].map((kpi) => (
            <Link key={kpi.label} to={kpi.to} className="p-5 hover:bg-[#F5F7FA] transition-colors">
              <p className="text-xs text-[#5C6F85]">{kpi.label}</p>
              <p className="mt-1 font-mono-data text-2xl font-medium text-[#10243A] tabular-nums">
                {loading ? '—' : kpi.val}
              </p>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 bg-white border border-[#DCE3EC] divide-y md:divide-y-0 md:divide-x divide-[#DCE3EC]">
          <Link to="/admin/appointments" className="p-5 hover:bg-[#F5F7FA]">
            <p className="text-xs text-[#5C6F85]">Consultation Bookings</p>
            <p className="mt-1 font-mono-data text-xl font-medium text-[#10243A]">
              {loading ? '—' : counts.consultations}
            </p>
          </Link>
          <Link to="/admin/employers" className="p-5 hover:bg-[#F5F7FA]">
            <p className="text-xs text-[#5C6F85]">Employer Proposals</p>
            <p className="mt-1 font-mono-data text-xl font-medium text-[#10243A]">
              {loading ? '—' : counts.proposals}
            </p>
          </Link>
          <div className="p-5">
            <p className="text-xs text-[#5C6F85]">Contact Inquiries</p>
            <p className="mt-1 font-mono-data text-xl font-medium text-[#10243A]">
              {loading ? '—' : counts.inquiries}
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#DCE3EC] p-6 space-y-4">
          <h2 className="text-base font-bold text-[#10243A]">Recent Public Contact Inquiries</h2>
          {loading ? (
            <TableSkeleton rows={2} cols={3} />
          ) : inquiries.length === 0 ? (
            <p className="text-sm text-[#5C6F85]">No contact form submissions yet.</p>
          ) : (
            <div className="divide-y divide-[#EEF2F6]">
              {inquiries.map((inq) => (
                <div key={inq.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-[#10243A]">{inq.subject}</p>
                    <MetaLine items={[inq.fullName, inq.email, inq.phone]} />
                    <p className="mt-1 text-xs text-[#3B4E64]">{inq.message}</p>
                  </div>
                  <StatusText status={inq.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PortalLayout>
  );
}

export function AdminPartnersPage() {
  const { user } = useAuth();
  const [partners, setPartners] = useState<RecruitingPartner[]>([]);
  const [loading, setLoading] = useState(true);

  const [legalName, setLegalName] = useState('');
  const [rlLicenceNumber, setRlLicenceNumber] = useState('RL-');
  const [validUntil, setValidUntil] = useState('2028-12-31');
  const [officeCity, setOfficeCity] = useState('Dhaka');
  const [verificationSource, setVerificationSource] = useState('BMET Official Portal (bmet.gov.bd)');
  const [verificationUrl, setVerificationUrl] = useState('https://bmet.gov.bd/');
  const [activities, setActivities] = useState(
    'Demand attestation, Visa processing, BMET emigration clearance',
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setPartners(await adminListAllPartners(50));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    const cleanedRl = rlLicenceNumber.trim().toUpperCase();
    if (!VALIDATION_PATTERNS.rlNumber.test(cleanedRl)) {
      setError('RL licence number must match format RL-1234 (2 to 6 digits).');
      return;
    }
    setSaving(true);
    try {
      await adminCreatePartner({
        legalName,
        rlLicenceNumber: cleanedRl,
        licenceStatus: 'verified_active',
        validUntil,
        verificationSource,
        verificationUrl,
        lastVerifiedDate: new Date().toISOString().slice(0, 10),
        authorizedActivities: activities.split(',').map((s) => s.trim()).filter(Boolean),
        officeCity,
        agreementStatus: 'active',
        createdBy: user.uid,
      });
      setLegalName('');
      setRlLicenceNumber('RL-');
      await load();
    } catch {
      setError('Unable to add partner. Check field formatting and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalLayout area="admin" breadcrumb="RL Partners">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-5 bg-white border border-[#DCE3EC] p-6 space-y-4 h-fit"
        >
          <h1 className="text-lg font-bold text-[#10243A]">Register Verified RL Partner</h1>
          <p className="text-xs text-[#5C6F85]">
            Only register real recruiting agencies after verifying active status on BMET.
          </p>
          <FormField id="ap-name" label="Legal Agency Name" required>
            <TextInput id="ap-name" required value={legalName} onChange={(e) => setLegalName(e.target.value)} />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField id="ap-rl" label="RL Licence No." required hint="Format: RL-1234">
              <TextInput
                id="ap-rl"
                required
                value={rlLicenceNumber}
                onChange={(e) => setRlLicenceNumber(e.target.value.toUpperCase())}
                className="font-mono-data"
              />
            </FormField>
            <FormField id="ap-valid" label="Valid Until" required>
              <TextInput id="ap-valid" type="date" required value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
            </FormField>
          </div>
          <FormField id="ap-city" label="Registered Office City" required>
            <TextInput id="ap-city" required value={officeCity} onChange={(e) => setOfficeCity(e.target.value)} />
          </FormField>
          <FormField id="ap-src" label="Verification Source" required>
            <TextInput id="ap-src" required value={verificationSource} onChange={(e) => setVerificationSource(e.target.value)} />
          </FormField>
          <FormField id="ap-url" label="Verification URL">
            <TextInput id="ap-url" value={verificationUrl} onChange={(e) => setVerificationUrl(e.target.value)} />
          </FormField>
          <FormField id="ap-act" label="Authorized Activities (comma-separated)" required>
            <TextareaInput id="ap-act" required value={activities} onChange={(e) => setActivities(e.target.value)} />
          </FormField>
          {error && <p className="text-xs text-[#B91C1C]" role="alert">{error}</p>}
          <Button type="submit" variant="primary" disabled={saving} className="w-full">
            {saving ? 'Saving…' : 'Save & Publish Partner'}
          </Button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-bold text-[#10243A]">Registered Partners ({partners.length})</h2>
          {loading ? (
            <TableSkeleton rows={3} cols={4} />
          ) : partners.length === 0 ? (
            <EmptyState
              title="No RL partners registered yet"
              description="Once you register a verified RL-licensed partner here, it automatically appears on the public /partners page and can be linked to verified jobs."
            />
          ) : (
            <div className="bg-white border border-[#DCE3EC] divide-y divide-[#EEF2F6]">
              {partners.map((p) => (
                <div key={p.id} className="p-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono-data text-xs text-[#B48F45]">{p.rlLicenceNumber}</p>
                    <p className="text-sm font-bold text-[#10243A]">{p.legalName}</p>
                    <MetaLine items={[p.officeCity, `Valid until ${p.validUntil}`, `Verified ${p.lastVerifiedDate}`]} />
                  </div>
                  <StatusText status={p.licenceStatus} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PortalLayout>
  );
}

export function AdminJobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      setJobs(await adminListAllJobs(50));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleStatus = async (jobId: string, status: JobPosting['status']) => {
    if (!user) return;
    await adminUpdateJobStatus(
      jobId,
      status,
      user.uid,
      status === 'published' ? new Date().toISOString().slice(0, 10) : undefined,
    );
    await load();
  };

  return (
    <PortalLayout
      area="admin"
      breadcrumb="Jobs & Approvals"
      actions={
        <ButtonLink to="/admin/jobs/new" variant="primary" size="sm">
          Publish New Job
        </ButtonLink>
      }
    >
      {loading ? (
        <TableSkeleton rows={4} cols={5} />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No job requisitions in the database"
          description="Publish a verified job directly or wait for verified employers to submit requisitions for approval."
          actions={
            <ButtonLink to="/admin/jobs/new" variant="primary">
              Publish Verified Job
            </ButtonLink>
          }
        />
      ) : (
        <div className="bg-white border border-[#DCE3EC] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-[#DCE3EC] bg-[#F5F7FA] text-xs font-semibold text-[#10243A]">
                <th className="py-3 px-4">Role &amp; Employer</th>
                <th className="py-3 px-4">Country</th>
                <th className="py-3 px-4">RL Partner</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6] text-xs">
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#10243A]">{j.title}</p>
                    <p className="text-[#5C6F85]">{j.employerName}</p>
                  </td>
                  <td className="py-3 px-4 text-[#3B4E64]">{j.countryName}</td>
                  <td className="py-3 px-4 font-mono-data text-[#5C6F85]">{j.partnerRlNumber}</td>
                  <td className="py-3 px-4"><StatusText status={j.status} /></td>
                  <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                    {j.status !== 'published' && (
                      <button
                        type="button"
                        onClick={() => handleStatus(j.id, 'published')}
                        className="text-[#15803D] font-semibold hover:underline cursor-pointer"
                      >
                        Approve &amp; Publish
                      </button>
                    )}
                    {j.status === 'published' && (
                      <button
                        type="button"
                        onClick={() => handleStatus(j.id, 'closed')}
                        className="text-[#5C6F85] hover:underline cursor-pointer"
                      >
                        Close
                      </button>
                    )}
                    {j.status === 'pending_approval' && (
                      <button
                        type="button"
                        onClick={() => handleStatus(j.id, 'rejected')}
                        className="text-[#B91C1C] hover:underline cursor-pointer"
                      >
                        Reject
                      </button>
                    )}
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

export function AdminCreateJobPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [partners, setPartners] = useState<RecruitingPartner[]>([]);
  const [title, setTitle] = useState('');
  const [employerName, setEmployerName] = useState('');
  const [partnerId, setPartnerId] = useState('');
  const [countrySlug, setCountrySlug] = useState('canada');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState<string>(JOB_CATEGORIES[0]);
  const [employmentType, setEmploymentType] = useState<EmploymentType>('full_time');
  const [vacancies, setVacancies] = useState('2');
  const [salaryCurrency, setSalaryCurrency] = useState('CAD');
  const [salaryMin, setSalaryMin] = useState('4200');
  const [salaryMax, setSalaryMax] = useState('5600');
  const [salaryPeriod, setSalaryPeriod] = useState<'monthly' | 'annual' | 'hourly'>('monthly');
  const [experienceMinYears, setExperienceMinYears] = useState('2');
  const [educationRequirement, setEducationRequirement] = useState('');
  const [languageRequirement, setLanguageRequirement] = useState('');
  const [visaSponsorshipDetails, setVisaSponsorshipDetails] = useState('');
  const [description, setDescription] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [requirements, setRequirements] = useState('');
  const [benefits, setBenefits] = useState('');
  const [deadline, setDeadline] = useState('2027-06-30');
  const [featured, setFeatured] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminListAllPartners(50).then((list) => {
      setPartners(list);
      if (list[0]) setPartnerId(list[0].id);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const countryObj = DESTINATION_COUNTRIES.find((c) => c.slug === countrySlug);
    const partnerObj = partners.find((p) => p.id === partnerId);
    setSaving(true);
    try {
      await createJobPosting({
        title,
        employerId: user.uid,
        employerName,
        partnerId: partnerObj?.id || 'direct-verified',
        partnerName: partnerObj?.legalName || 'Verified Partner Required',
        partnerRlNumber: partnerObj?.rlLicenceNumber || 'RL-0000',
        countrySlug,
        countryName: countryObj?.name || countrySlug,
        city,
        category,
        employmentType,
        vacancies: Number(vacancies) || 1,
        salaryCurrency,
        salaryMin: Number(salaryMin) || 0,
        salaryMax: Number(salaryMax) || 0,
        salaryPeriod,
        experienceMinYears: Number(experienceMinYears) || 0,
        educationRequirement: educationRequirement || 'Relevant accredited qualification',
        languageRequirement: languageRequirement || 'Verified language score per corridor',
        visaSponsorshipDetails: visaSponsorshipDetails || 'Employer-sponsored per official authority',
        description,
        responsibilities: responsibilities.split('\n').map((s) => s.trim()).filter(Boolean),
        requirements: requirements.split('\n').map((s) => s.trim()).filter(Boolean),
        benefits: benefits.split('\n').map((s) => s.trim()).filter(Boolean),
        requiredDocuments: ['Valid Passport', 'Updated CV', 'Attested Education & Experience Certificates'],
        deadline,
        featured,
        verifiedDate: new Date().toISOString().slice(0, 10),
        status: 'published',
      });
      navigate('/admin/jobs');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalLayout area="admin" breadcrumb="Publish Verified Job">
      <form
        onSubmit={handleSubmit}
        className="max-w-3xl bg-white border border-[#DCE3EC] p-7 space-y-5"
      >
        <div>
          <h1 className="text-xl font-bold text-[#10243A]">Publish Verified International Job</h1>
          <p className="text-xs text-[#5C6F85] mt-1">
            Only publish genuine, demand-verified vacancies with an authorized RL partner.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField id="aj-title" label="Job Title" required>
            <TextInput id="aj-title" required value={title} onChange={(e) => setTitle(e.target.value)} />
          </FormField>
          <FormField id="aj-emp" label="Verified Employer Legal Name" required>
            <TextInput id="aj-emp" required value={employerName} onChange={(e) => setEmployerName(e.target.value)} />
          </FormField>
        </div>

        <FormField id="aj-partner" label="Responsible RL-Licensed Partner">
          <SelectInput id="aj-partner" value={partnerId} onChange={(e) => setPartnerId(e.target.value)}>
            {partners.length === 0 && <option value="">No RL partners added yet — add in RL Partners</option>}
            {partners.map((p) => (
              <option key={p.id} value={p.id}>
                {p.legalName} ({p.rlLicenceNumber})
              </option>
            ))}
          </SelectInput>
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField id="aj-country" label="Destination" required>
            <SelectInput id="aj-country" value={countrySlug} onChange={(e) => setCountrySlug(e.target.value)}>
              {DESTINATION_COUNTRIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </SelectInput>
          </FormField>
          <FormField id="aj-city" label="City" required>
            <TextInput id="aj-city" required value={city} onChange={(e) => setCity(e.target.value)} />
          </FormField>
          <FormField id="aj-vac" label="Vacancies" required>
            <TextInput id="aj-vac" type="number" min={1} max={500} required value={vacancies} onChange={(e) => setVacancies(e.target.value)} />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField id="aj-cat" label="Category" required>
            <SelectInput id="aj-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
              {JOB_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </SelectInput>
          </FormField>
          <FormField id="aj-type" label="Employment Type" required>
            <SelectInput id="aj-type" value={employmentType} onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}>
              <option value="full_time">Full-time</option>
              <option value="contract">Contract</option>
              <option value="fixed_term">Fixed term</option>
              <option value="seasonal">Seasonal</option>
            </SelectInput>
          </FormField>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <FormField id="aj-cur" label="Currency" required>
            <TextInput id="aj-cur" required value={salaryCurrency} onChange={(e) => setSalaryCurrency(e.target.value.toUpperCase())} />
          </FormField>
          <FormField id="aj-smin" label="Salary Min" required>
            <TextInput id="aj-smin" type="number" min={0} required value={salaryMin} onChange={(e) => setSalaryMin(e.target.value)} />
          </FormField>
          <FormField id="aj-smax" label="Salary Max" required>
            <TextInput id="aj-smax" type="number" min={0} required value={salaryMax} onChange={(e) => setSalaryMax(e.target.value)} />
          </FormField>
          <FormField id="aj-sper" label="Period" required>
            <SelectInput id="aj-sper" value={salaryPeriod} onChange={(e) => setSalaryPeriod(e.target.value as 'monthly' | 'annual' | 'hourly')}>
              <option value="monthly">Monthly</option>
              <option value="annual">Annual</option>
              <option value="hourly">Hourly</option>
            </SelectInput>
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField id="aj-exp" label="Min Experience (yrs)">
            <TextInput id="aj-exp" type="number" min={0} value={experienceMinYears} onChange={(e) => setExperienceMinYears(e.target.value)} />
          </FormField>
          <FormField id="aj-edu" label="Education" required>
            <TextInput id="aj-edu" required value={educationRequirement} onChange={(e) => setEducationRequirement(e.target.value)} />
          </FormField>
          <FormField id="aj-dead" label="Deadline" required>
            <TextInput id="aj-dead" type="date" required value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField id="aj-lang" label="Language Requirement" required>
            <TextInput id="aj-lang" required value={languageRequirement} onChange={(e) => setLanguageRequirement(e.target.value)} />
          </FormField>
          <FormField id="aj-spon" label="Visa Sponsorship Details" required>
            <TextInput id="aj-spon" required value={visaSponsorshipDetails} onChange={(e) => setVisaSponsorshipDetails(e.target.value)} />
          </FormField>
        </div>

        <FormField id="aj-desc" label="Job Description" required>
          <TextareaInput id="aj-desc" required value={description} onChange={(e) => setDescription(e.target.value)} />
        </FormField>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField id="aj-resp" label="Responsibilities (per line)">
            <TextareaInput id="aj-resp" value={responsibilities} onChange={(e) => setResponsibilities(e.target.value)} />
          </FormField>
          <FormField id="aj-req" label="Requirements (per line)">
            <TextareaInput id="aj-req" value={requirements} onChange={(e) => setRequirements(e.target.value)} />
          </FormField>
          <FormField id="aj-ben" label="Benefits (per line)">
            <TextareaInput id="aj-ben" value={benefits} onChange={(e) => setBenefits(e.target.value)} />
          </FormField>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[#3B4E64] cursor-pointer">
          <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
          Feature on Homepage &amp; Featured Jobs view
        </label>

        <div>
          <Button type="submit" variant="primary" size="lg" disabled={saving}>
            {saving ? 'Publishing…' : 'Publish Verified Vacancy'}
          </Button>
        </div>
      </form>
    </PortalLayout>
  );
}

export function AdminCandidatesPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminListUsers(50)
      .then(setUsers)
      .finally(() => setLoading(false));
  }, []);

  return (
    <PortalLayout area="admin" breadcrumb="Candidates & Users">
      {loading ? (
        <TableSkeleton rows={4} cols={4} />
      ) : users.length === 0 ? (
        <EmptyState title="No registered accounts yet" description="Verified user profiles appear here after sign-in." />
      ) : (
        <div className="bg-white border border-[#DCE3EC] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#DCE3EC] bg-[#F5F7FA] text-xs font-semibold text-[#10243A]">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6] text-xs">
              {users.map((u) => (
                <tr key={u.uid}>
                  <td className="py-3 px-4 font-medium text-[#10243A]">
                    <Link to={`/admin/candidates/${u.uid}`} className="text-[#2563EB] hover:underline">
                      {u.displayName}
                    </Link>
                  </td>
                  <td className="py-3 px-4 text-[#3B4E64]">{u.email}</td>
                  <td className="py-3 px-4 text-[#5C6F85]">{ROLE_LABELS[u.role] || u.role}</td>
                  <td className="py-3 px-4"><StatusText status={u.accountStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PortalLayout>
  );
}

export function AdminApplicationsPage() {
  const [apps, setApps] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminListApplications(50)
      .then(setApps)
      .finally(() => setLoading(false));
  }, []);

  return (
    <PortalLayout area="admin" breadcrumb="Applications">
      {loading ? (
        <TableSkeleton rows={4} cols={5} />
      ) : apps.length === 0 ? (
        <EmptyState title="No applications submitted yet" description="Candidate applications appear in this pipeline for review and status updates." />
      ) : (
        <div className="bg-white border border-[#DCE3EC] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-[#DCE3EC] bg-[#F5F7FA] text-xs font-semibold text-[#10243A]">
                <th className="py-3 px-4">Ref</th>
                <th className="py-3 px-4">Candidate</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Partner RL</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6] text-xs">
              {apps.map((a) => (
                <tr key={a.id}>
                  <td className="py-3 px-4 font-mono-data">
                    <Link to={`/admin/applications/${a.id}`} className="text-[#2563EB] hover:underline">
                      {a.referenceCode}
                    </Link>
                  </td>
                  <td className="py-3 px-4 font-medium text-[#10243A]">{a.candidateName}</td>
                  <td className="py-3 px-4 text-[#3B4E64]">{a.jobTitle}</td>
                  <td className="py-3 px-4 font-mono-data text-[#5C6F85]">{a.partnerRlNumber}</td>
                  <td className="py-3 px-4"><StatusText status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PortalLayout>
  );
}

export function AdminApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [app, setApp] = useState<JobApplication | null>(null);
  const [status, setStatus] = useState<ApplicationStatus>('under_screening');
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!id) return;
    getApplicationById(id).then((found) => {
      setApp(found);
      if (found) {
        setStatus(found.status);
        setNote(found.nextStepNote || '');
      }
    });
  }, [id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !user) return;
    await adminUpdateApplicationStatus(id, status, note, user.uid);
    setSaved(true);
  };

  return (
    <PortalLayout area="admin" breadcrumb="Application Review">
      {!app ? (
        <EmptyState title="Application not found" description="Select an application from the pipeline." />
      ) : (
        <div className="space-y-6">
          <div className="bg-white border border-[#DCE3EC] p-7 space-y-5">
            <div>
              <p className="font-mono-data text-xs text-[#B48F45]">{app.referenceCode}</p>
              <h1 className="text-xl font-bold text-[#10243A]">{app.candidateName} — {app.jobTitle}</h1>
              <MetaLine items={[app.employerName, app.countryName, app.partnerRlNumber]} />
            </div>
            <ApplicationDossierSection app={app} />
          </div>

          <form onSubmit={handleSave} className="max-w-2xl bg-white border border-[#DCE3EC] p-7 space-y-5">
            <h2 className="text-base font-bold text-[#10243A]">Update Application Status</h2>
            <FormField id="aa-status" label="Pipeline Status">
              <SelectInput id="aa-status" value={status} onChange={(e) => setStatus(e.target.value as ApplicationStatus)}>
                <option value="submitted">Submitted</option>
                <option value="under_screening">Under Screening</option>
                <option value="documents_pending">Documents Pending</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="interview_scheduled">Interview Scheduled</option>
                <option value="offer_issued">Offer Issued</option>
                <option value="visa_processing">Visa Processing</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </SelectInput>
            </FormField>
            <FormField id="aa-note" label="Candidate-visible Next Step Note">
              <TextareaInput id="aa-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
            </FormField>
            <div className="flex items-center gap-3">
              <Button type="submit" variant="primary">Update &amp; Audit Log</Button>
              {saved && (
                <span className="text-xs text-[#15803D] inline-flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Updated
                </span>
              )}
            </div>
          </form>
        </div>
      )}
    </PortalLayout>
  );
}

export function AdminEmployersPage() {
  const [proposals, setProposals] = useState<EmployerProposal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminListProposals(50)
      .then(setProposals)
      .finally(() => setLoading(false));
  }, []);

  return (
    <PortalLayout area="admin" breadcrumb="Employers & Proposals">
      {loading ? (
        <TableSkeleton rows={3} cols={4} />
      ) : proposals.length === 0 ? (
        <EmptyState
          title="No employer proposals received yet"
          description="Incoming hiring proposals submitted at /employers appear here for corporate verification."
        />
      ) : (
        <div className="bg-white border border-[#DCE3EC] divide-y divide-[#EEF2F6]">
          {proposals.map((p) => (
            <div key={p.id} className="p-5 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#10243A]">{p.companyName}</p>
                <MetaLine items={[p.country, `Reg ${p.registrationNumber}`, `${p.estimatedHeadcount} headcount`, p.workEmail]} />
                <p className="mt-1.5 text-xs text-[#3B4E64]">{p.rolesNeeded}</p>
              </div>
              <StatusText status={p.status} />
            </div>
          ))}
        </div>
      )}
    </PortalLayout>
  );
}

export function AdminDocumentsPage() {
  const [docs, setDocs] = useState<CandidateDocument[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      setDocs(await adminListDocuments(50));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <PortalLayout area="admin" breadcrumb="Document Verification">
      {loading ? (
        <TableSkeleton rows={3} cols={5} />
      ) : docs.length === 0 ? (
        <EmptyState title="Document queue is empty" description="Candidate document metadata awaiting review appears here." />
      ) : (
        <div className="bg-white border border-[#DCE3EC] divide-y divide-[#EEF2F6]">
          {docs.map((d) => (
            <div key={d.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#10243A] capitalize">
                  {d.category.replace('_', ' ')} — {d.fileName}
                </p>
                <MetaLine items={[`${d.fileSizeKb} KB`, d.mimeType, `Expiry: ${d.expiryDate || 'N/A'}`]} />
              </div>
              <div className="flex items-center gap-3">
                <StatusText status={d.status} />
                <button
                  type="button"
                  onClick={async () => {
                    await adminUpdateDocumentStatus(d.id, 'verified', 'Verified by officer');
                    await load();
                  }}
                  className="text-xs text-[#15803D] font-semibold hover:underline cursor-pointer"
                >
                  Verify
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await adminUpdateDocumentStatus(d.id, 'rejected', 'Please re-upload clearer copy');
                    await load();
                  }}
                  className="text-xs text-[#B91C1C] hover:underline cursor-pointer"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </PortalLayout>
  );
}

export function AdminAppointmentsPage() {
  const [items, setItems] = useState<ConsultationBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      setItems(await adminListConsultations(50));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <PortalLayout area="admin" breadcrumb="Appointments">
      {loading ? (
        <TableSkeleton rows={3} cols={4} />
      ) : items.length === 0 ? (
        <EmptyState title="No consultation requests yet" description="Bookings submitted on /consultation appear here." />
      ) : (
        <div className="bg-white border border-[#DCE3EC] divide-y divide-[#EEF2F6]">
          {items.map((c) => (
            <div key={c.id} className="p-5 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-mono-data text-xs text-[#B48F45]">{c.referenceCode}</p>
                <p className="text-sm font-bold text-[#10243A]">{c.fullName} ({c.email})</p>
                <MetaLine items={[c.phone, c.countrySlug, c.serviceType.replace('_', ' '), `${c.preferredDate} · ${c.preferredTime}`]} />
                <p className="mt-1.5 text-xs text-[#3B4E64] max-w-2xl">{c.message}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusText status={c.status} />
                {c.status === 'requested' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await adminUpdateConsultationStatus(c.id, 'confirmed');
                      await load();
                    }}
                    className="text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
                  >
                    Confirm
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </PortalLayout>
  );
}

export function AdminCountriesPage() {
  return (
    <PortalLayout area="admin" breadcrumb="Countries">
      <div className="bg-white border border-[#DCE3EC] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="border-b border-[#DCE3EC] bg-[#F5F7FA] text-xs font-semibold text-[#10243A]">
              <th className="py-3 px-4">Country</th>
              <th className="py-3 px-4">Region</th>
              <th className="py-3 px-4">Streams</th>
              <th className="py-3 px-4">Official Links</th>
              <th className="py-3 px-4">Last Verified</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF2F6] text-xs">
            {DESTINATION_COUNTRIES.map((c) => (
              <tr key={c.slug}>
                <td className="py-3 px-4 font-semibold text-[#10243A]">
                  <Link to={`/countries/${c.slug}`} className="text-[#2563EB] hover:underline">
                    {c.name} ({c.isoCode})
                  </Link>
                </td>
                <td className="py-3 px-4 text-[#5C6F85]">{c.region}</td>
                <td className="py-3 px-4 font-mono-data">{c.workPermitStreams.length}</td>
                <td className="py-3 px-4 font-mono-data">{c.officialReferences.length}</td>
                <td className="py-3 px-4 font-mono-data text-[#15803D]">{c.lastVerifiedDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PortalLayout>
  );
}

export function AdminModulePlannedPage({
  title,
  phase,
  description,
}: {
  title: string;
  phase: number;
  description: string;
}) {
  return (
    <PortalLayout area="admin" breadcrumb={title}>
      <EmptyState
        meta={`Enterprise Admin Module · Phase ${phase}`}
        title={title}
        description={description}
        actions={
          <ButtonLink to="/admin" variant="outline">
            Back to Admin Overview
          </ButtonLink>
        }
      />
    </PortalLayout>
  );
}
