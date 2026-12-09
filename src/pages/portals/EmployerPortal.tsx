import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { ApplicationDossierSection } from '../../components/applications/ApplicationDossierSection';
import { useAuth } from '../../context/AuthContext';
import { DESTINATION_COUNTRIES } from '../../data/countries';
import { JOB_CATEGORIES } from '../../config/navigation';
import {
  createJobPosting,
  getApplicationById,
  listEmployerApplicants,
  listEmployerJobs,
  listVerifiedPartners,
  updateOwnProfile,
} from '../../services/repository';
import type { EmploymentType, JobApplication, JobPosting, RecruitingPartner } from '../../types/domain';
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

export function EmployerDashboardPage() {
  const { user, profile } = useAuth();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [applicants, setApplicants] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([listEmployerJobs(user.uid), listEmployerApplicants(user.uid)])
      .then(([j, a]) => {
        setJobs(j);
        setApplicants(a);
      })
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <PortalLayout
      area="employer"
      breadcrumb="Dashboard"
      actions={
        <ButtonLink to="/employer/jobs/new" variant="primary" size="sm">
          Create Job
        </ButtonLink>
      }
    >
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-[#10243A]">
            {profile?.companyName || 'Employer Workspace'}
          </h1>
          <p className="text-sm text-[#5C6F85] mt-1">
            All employer-submitted jobs require Admin approval before public listing.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#DCE3EC] divide-y lg:divide-y-0 lg:divide-x divide-[#DCE3EC]">
          <div className="p-5">
            <p className="text-xs text-[#5C6F85]">Published jobs</p>
            <p className="mt-1 font-mono-data text-2xl font-medium text-[#10243A]">
              {jobs.filter((j) => j.status === 'published').length}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#5C6F85]">Pending approval</p>
            <p className="mt-1 font-mono-data text-2xl font-medium text-[#10243A]">
              {jobs.filter((j) => j.status === 'pending_approval').length}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#5C6F85]">Consented applicants</p>
            <p className="mt-1 font-mono-data text-2xl font-medium text-[#10243A]">
              {applicants.length}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#5C6F85]">Shortlisted</p>
            <p className="mt-1 font-mono-data text-2xl font-medium text-[#10243A]">
              {applicants.filter((a) => a.status === 'shortlisted').length}
            </p>
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={3} cols={4} />
        ) : jobs.length === 0 ? (
          <EmptyState
            title="No job requisitions submitted yet"
            description="Create your first international job requisition. It will enter the Admin compliance queue for verification against active RL partner coverage."
            actions={
              <ButtonLink to="/employer/jobs/new" variant="primary">
                Create Job Requisition
              </ButtonLink>
            }
          />
        ) : (
          <div className="bg-white border border-[#DCE3EC] divide-y divide-[#EEF2F6]">
            {jobs.map((j) => (
              <div key={j.id} className="p-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-[#10243A]">{j.title}</p>
                  <MetaLine items={[j.countryName, j.city, `${j.vacancies} vacancies`, `Closes ${j.deadline}`]} />
                </div>
                <StatusText status={j.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}

export function EmployerProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [companyName, setCompanyName] = useState(profile?.companyName || '');
  const [companyRegistrationNo, setCompanyRegistrationNo] = useState(
    profile?.companyRegistrationNo || '',
  );
  const [companyCountry, setCompanyCountry] = useState(profile?.companyCountry || '');
  const [companyWebsite, setCompanyWebsite] = useState(profile?.companyWebsite || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setSaved(false);
    try {
      await updateOwnProfile(user.uid, {
        companyName,
        companyRegistrationNo,
        companyCountry,
        companyWebsite,
        phone,
      });
      await refreshProfile();
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalLayout area="employer" breadcrumb="Company Profile">
      <form
        onSubmit={handleSave}
        className="max-w-2xl bg-white border border-[#DCE3EC] p-7 space-y-5"
      >
        <h1 className="text-xl font-bold text-[#10243A]">Company Profile</h1>
        <FormField id="ep-name" label="Legal Company Name" required>
          <TextInput id="ep-name" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
        </FormField>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField id="ep-reg" label="Registration / Licence No.">
            <TextInput
              id="ep-reg"
              value={companyRegistrationNo}
              onChange={(e) => setCompanyRegistrationNo(e.target.value)}
            />
          </FormField>
          <FormField id="ep-country" label="Country">
            <TextInput
              id="ep-country"
              value={companyCountry}
              onChange={(e) => setCompanyCountry(e.target.value)}
            />
          </FormField>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField id="ep-web" label="Website">
            <TextInput
              id="ep-web"
              value={companyWebsite}
              onChange={(e) => setCompanyWebsite(e.target.value)}
              placeholder="https://company.example"
            />
          </FormField>
          <FormField id="ep-phone" label="Contact Phone">
            <TextInput id="ep-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </FormField>
        </div>
        <div className="flex items-center gap-3">
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save Company Profile'}
          </Button>
          {saved && (
            <span className="text-xs text-[#15803D] inline-flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Saved
            </span>
          )}
        </div>
      </form>
    </PortalLayout>
  );
}

export function EmployerJobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    listEmployerJobs(user.uid)
      .then(setJobs)
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <PortalLayout
      area="employer"
      breadcrumb="Manage Jobs"
      actions={
        <ButtonLink to="/employer/jobs/new" variant="primary" size="sm">
          Create Job
        </ButtonLink>
      }
    >
      {loading ? (
        <TableSkeleton rows={3} cols={5} />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No jobs posted"
          description="Submit a new job requisition to start the Admin verification workflow."
          actions={
            <ButtonLink to="/employer/jobs/new" variant="primary">
              Create Job
            </ButtonLink>
          }
        />
      ) : (
        <div className="bg-white border border-[#DCE3EC] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#DCE3EC] bg-[#F5F7FA] text-xs font-semibold text-[#10243A]">
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Destination</th>
                <th className="py-3 px-4">Vacancies</th>
                <th className="py-3 px-4">Deadline</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6] text-xs">
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td className="py-3 px-4 font-medium text-[#10243A]">{j.title}</td>
                  <td className="py-3 px-4 text-[#3B4E64]">
                    {j.city}, {j.countryName}
                  </td>
                  <td className="py-3 px-4 font-mono-data">{j.vacancies}</td>
                  <td className="py-3 px-4 font-mono-data">{j.deadline}</td>
                  <td className="py-3 px-4">
                    <StatusText status={j.status} />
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

export function EmployerCreateJobPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [partners, setPartners] = useState<RecruitingPartner[]>([]);
  const [title, setTitle] = useState('');
  const [employerName, setEmployerName] = useState(profile?.companyName || '');
  const [countrySlug, setCountrySlug] = useState('canada');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState<string>(JOB_CATEGORIES[0]);
  const [employmentType, setEmploymentType] = useState<EmploymentType>('full_time');
  const [vacancies, setVacancies] = useState('1');
  const [salaryMin, setSalaryMin] = useState('3000');
  const [salaryMax, setSalaryMax] = useState('4500');
  const [salaryCurrency, setSalaryCurrency] = useState('CAD');
  const [salaryPeriod, setSalaryPeriod] = useState<'monthly' | 'annual' | 'hourly'>('monthly');
  const [experienceMinYears, setExperienceMinYears] = useState('2');
  const [educationRequirement, setEducationRequirement] = useState('');
  const [languageRequirement, setLanguageRequirement] = useState('');
  const [visaSponsorshipDetails, setVisaSponsorshipDetails] = useState('');
  const [description, setDescription] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [benefits, setBenefits] = useState('');
  const [deadline, setDeadline] = useState('2027-06-30');
  const [selectedPartnerId, setSelectedPartnerId] = useState('pending-assignment');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    listVerifiedPartners(50).then(setPartners).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const countryObj = DESTINATION_COUNTRIES.find((c) => c.slug === countrySlug);
    const partnerObj = partners.find((p) => p.id === selectedPartnerId);
    setSubmitting(true);
    try {
      await createJobPosting({
        title,
        employerId: user.uid,
        employerName: employerName || 'Verified Employer',
        partnerId: partnerObj?.id || 'pending-assignment',
        partnerName: partnerObj?.legalName || 'Pending Admin RL Partner Assignment',
        partnerRlNumber: partnerObj?.rlLicenceNumber || 'RL-0000',
        countrySlug,
        countryName: countryObj?.name || countrySlug,
        city,
        category,
        employmentType,
        vacancies: Number(vacancies) || 1,
        salaryMin: Number(salaryMin) || 0,
        salaryMax: Number(salaryMax) || 0,
        salaryCurrency,
        salaryPeriod,
        experienceMinYears: Number(experienceMinYears) || 0,
        educationRequirement: educationRequirement || 'Relevant degree or trade certification',
        languageRequirement: languageRequirement || 'English proficiency',
        visaSponsorshipDetails: visaSponsorshipDetails || 'Employer-sponsored per local law',
        description,
        responsibilities: responsibilities.split('\n').map((s) => s.trim()).filter(Boolean),
        requirements: [educationRequirement, languageRequirement].filter(Boolean),
        benefits: benefits.split('\n').map((s) => s.trim()).filter(Boolean),
        requiredDocuments: ['Valid Passport', 'Updated CV', 'Education & Experience Records'],
        deadline,
        status: 'pending_approval',
      });
      navigate('/employer/jobs');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PortalLayout area="employer" breadcrumb="Create Job">
      <div className="max-w-3xl space-y-5">
        <ComplianceNotice title="Mandatory Admin Approval Gate">
          Employer-submitted jobs are saved with status <strong>Pending Approval</strong> and remain
          hidden from the public job board until an Admin verifies demand legality and assigns an
          active RL-licensed recruiting partner.
        </ComplianceNotice>

        <form onSubmit={handleSubmit} className="bg-white border border-[#DCE3EC] p-7 space-y-5">
          <h1 className="text-xl font-bold text-[#10243A]">Submit New Job Requisition</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField id="ej-title" label="Job Title" required>
              <TextInput id="ej-title" required value={title} onChange={(e) => setTitle(e.target.value)} />
            </FormField>
            <FormField id="ej-emp" label="Legal Employer Name" required>
              <TextInput id="ej-emp" required value={employerName} onChange={(e) => setEmployerName(e.target.value)} />
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField id="ej-country" label="Country" required>
              <SelectInput id="ej-country" value={countrySlug} onChange={(e) => setCountrySlug(e.target.value)}>
                {DESTINATION_COUNTRIES.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </SelectInput>
            </FormField>
            <FormField id="ej-city" label="City" required>
              <TextInput id="ej-city" required value={city} onChange={(e) => setCity(e.target.value)} />
            </FormField>
            <FormField id="ej-vac" label="Vacancies" required>
              <TextInput id="ej-vac" type="number" min={1} max={500} required value={vacancies} onChange={(e) => setVacancies(e.target.value)} />
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField id="ej-cat" label="Category" required>
              <SelectInput id="ej-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
                {JOB_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </SelectInput>
            </FormField>
            <FormField id="ej-type" label="Employment Type" required>
              <SelectInput id="ej-type" value={employmentType} onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}>
                <option value="full_time">Full-time</option>
                <option value="contract">Contract</option>
                <option value="fixed_term">Fixed term</option>
                <option value="seasonal">Seasonal</option>
              </SelectInput>
            </FormField>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FormField id="ej-cur" label="Currency" required>
              <TextInput id="ej-cur" required maxLength={6} value={salaryCurrency} onChange={(e) => setSalaryCurrency(e.target.value.toUpperCase())} />
            </FormField>
            <FormField id="ej-smin" label="Salary Min" required>
              <TextInput id="ej-smin" type="number" min={0} required value={salaryMin} onChange={(e) => setSalaryMin(e.target.value)} />
            </FormField>
            <FormField id="ej-smax" label="Salary Max" required>
              <TextInput id="ej-smax" type="number" min={0} required value={salaryMax} onChange={(e) => setSalaryMax(e.target.value)} />
            </FormField>
            <FormField id="ej-sper" label="Period" required>
              <SelectInput id="ej-sper" value={salaryPeriod} onChange={(e) => setSalaryPeriod(e.target.value as 'monthly' | 'annual' | 'hourly')}>
                <option value="monthly">Monthly</option>
                <option value="annual">Annual</option>
                <option value="hourly">Hourly</option>
              </SelectInput>
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField id="ej-exp" label="Min Exp (Years)" required>
              <TextInput id="ej-exp" type="number" min={0} max={40} value={experienceMinYears} onChange={(e) => setExperienceMinYears(e.target.value)} />
            </FormField>
            <FormField id="ej-dead" label="Application Deadline" required>
              <TextInput id="ej-dead" type="date" required value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </FormField>
            <FormField id="ej-rl" label="RL Partner (if pre-assigned)">
              <SelectInput id="ej-rl" value={selectedPartnerId} onChange={(e) => setSelectedPartnerId(e.target.value)}>
                <option value="pending-assignment">Assign during Admin review</option>
                {partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.legalName} ({p.rlLicenceNumber})
                  </option>
                ))}
              </SelectInput>
            </FormField>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField id="ej-edu" label="Education Requirement" required>
              <TextInput id="ej-edu" required value={educationRequirement} onChange={(e) => setEducationRequirement(e.target.value)} />
            </FormField>
            <FormField id="ej-lang" label="Language Requirement" required>
              <TextInput id="ej-lang" required value={languageRequirement} onChange={(e) => setLanguageRequirement(e.target.value)} />
            </FormField>
          </div>
          <FormField id="ej-spon" label="Visa Sponsorship Details" required>
            <TextInput id="ej-spon" required value={visaSponsorshipDetails} onChange={(e) => setVisaSponsorshipDetails(e.target.value)} placeholder="e.g. Positive LMIA / CoS provided by employer" />
          </FormField>
          <FormField id="ej-desc" label="Role Description" required>
            <TextareaInput id="ej-desc" required value={description} onChange={(e) => setDescription(e.target.value)} />
          </FormField>
          <FormField id="ej-resp" label="Responsibilities (one per line)">
            <TextareaInput id="ej-resp" value={responsibilities} onChange={(e) => setResponsibilities(e.target.value)} />
          </FormField>
          <FormField id="ej-ben" label="Benefits (one per line)">
            <TextareaInput id="ej-ben" value={benefits} onChange={(e) => setBenefits(e.target.value)} />
          </FormField>
          <Button type="submit" variant="primary" size="lg" disabled={submitting}>
            {submitting ? 'Submitting for Approval…' : 'Submit for Admin Approval'}
          </Button>
        </form>
      </div>
    </PortalLayout>
  );
}

export function EmployerApplicantsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    listEmployerApplicants(user.uid)
      .then(setItems)
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <PortalLayout area="employer" breadcrumb="Applicants">
      {loading ? (
        <TableSkeleton rows={3} cols={4} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No consented applicants yet"
          description="Only candidates who explicitly consented to share their application for your own verified jobs appear here."
        />
      ) : (
        <div className="bg-white border border-[#DCE3EC] divide-y divide-[#EEF2F6]">
          {items.map((a) => (
            <Link
              key={a.id}
              to={`/employer/applicants/${a.id}`}
              className="p-5 flex items-center justify-between hover:bg-[#F5F7FA]"
            >
              <div>
                <p className="text-sm font-bold text-[#10243A]">{a.candidateName}</p>
                <MetaLine items={[a.referenceCode, a.jobTitle, a.countryName]} />
              </div>
              <StatusText status={a.status} />
            </Link>
          ))}
        </div>
      )}
    </PortalLayout>
  );
}

export function EmployerApplicantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [app, setApp] = useState<JobApplication | null>(null);

  useEffect(() => {
    if (!id) return;
    getApplicationById(id).then(setApp).catch(() => setApp(null));
  }, [id]);

  return (
    <PortalLayout area="employer" breadcrumb="Applicant Details">
      {!app ? (
        <EmptyState
          title="Applicant record unavailable"
          description="Only consented applicants for your own vacancies may be inspected."
        />
      ) : (
        <div className="bg-white border border-[#DCE3EC] p-7 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-mono-data text-xs text-[#B48F45]">{app.referenceCode}</p>
              <h1 className="text-2xl font-bold text-[#10243A]">{app.candidateName}</h1>
              <MetaLine items={[app.jobTitle, app.countryName, `RL Partner ${app.partnerRlNumber}`]} />
            </div>
            <StatusText status={app.status} />
          </div>
          <ApplicationDossierSection app={app} />
        </div>
      )}
    </PortalLayout>
  );
}

export function EmployerModulePlannedPage({
  title,
  phase,
  description,
}: {
  title: string;
  phase: number;
  description: string;
}) {
  return (
    <PortalLayout area="employer" breadcrumb={title}>
      <EmptyState
        meta={`Roadmap Module · Phase ${phase}`}
        title={title}
        description={description}
        actions={
          <ButtonLink to="/employer/dashboard" variant="outline">
            Return to Dashboard
          </ButtonLink>
        }
      />
    </PortalLayout>
  );
}
