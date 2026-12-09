import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, BookmarkCheck, Search, ShieldCheck } from 'lucide-react';
import { DESTINATION_COUNTRIES } from '../../data/countries';
import { RADISSON_HOTEL_GROUP_BRAND } from '../../data/radissonJobs';
import { JOB_CATEGORIES } from '../../config/navigation';
import {
  getPublishedJobBySlug,
  listPublishedJobs,
  listSavedJobs,
  removeSavedJob,
  saveJobForCandidate,
} from '../../services/repository';
import { useAuth } from '../../context/AuthContext';
import type { JobPosting } from '../../types/domain';
import { formatJobSalary, RadissonLogoMark } from '../../components/branding/RadissonBranding';
import {
  Button,
  ButtonLink,
  CardSkeletonGrid,
  ComplianceNotice,
  EmptyState,
  MetaLine,
  PageBanner,
  Pagination,
  SelectInput,
  TextInput,
} from '../../components/ui/DesignSystem';

const PAGE_SIZE = 9;

export function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAdmin } = useAuth();

  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [country, setCountry] = useState(searchParams.get('country') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [employmentType, setEmploymentType] = useState('');
  const [maxExp, setMaxExp] = useState('');
  const [language, setLanguage] = useState('');
  const [featuredOnly, setFeaturedOnly] = useState(searchParams.get('featured') === 'true');
  const [sortBy, setSortBy] = useState<'deadline' | 'salary_desc' | 'title'>('deadline');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setQ(searchParams.get('q') || '');
    setCountry(searchParams.get('country') || '');
    setCategory(searchParams.get('category') || '');
    setFeaturedOnly(searchParams.get('featured') === 'true');
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const list = await listPublishedJobs(100);
        if (active) setJobs(list);
      } catch {
        if (active) setError('Unable to load verified jobs right now.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const countryOptions = useMemo(() => {
    const map = new Map<string, string>();
    DESTINATION_COUNTRIES.forEach((c) => map.set(c.slug, c.name));
    jobs.forEach((j) => {
      if (j.countrySlug && j.countryName && !map.has(j.countrySlug)) {
        map.set(j.countrySlug, j.countryName);
      }
    });
    return Array.from(map.entries())
      .map(([slugKey, name]) => ({ slug: slugKey, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [jobs]);

  const filtered = useMemo(() => {
    const kw = q.trim().toLowerCase();
    const langKw = language.trim().toLowerCase();
    const expNum = maxExp ? Number(maxExp) : null;

    const list = jobs.filter((job) => {
      if (featuredOnly && !job.featured) return false;
      if (country && job.countrySlug !== country) return false;
      if (category && job.category !== category) return false;
      if (employmentType && job.employmentType !== employmentType) return false;
      if (expNum !== null && job.experienceMinYears > expNum) return false;
      if (langKw && !job.languageRequirement.toLowerCase().includes(langKw)) return false;
      if (kw) {
        const hay = `${job.title} ${job.employerName} ${job.employerBrand || ''} ${job.hotelProperty || ''} ${job.department || ''} ${job.city} ${job.countryName} ${job.category} ${job.description}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'salary_desc') return b.salaryMax - a.salaryMax;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return a.deadline.localeCompare(b.deadline);
    });
  }, [jobs, q, country, category, employmentType, maxExp, language, featuredOnly, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const resetFilters = () => {
    setQ('');
    setCountry('');
    setCategory('');
    setEmploymentType('');
    setMaxExp('');
    setLanguage('');
    setFeaturedOnly(false);
    setPage(1);
    setSearchParams({});
  };

  return (
    <div>
      <PageBanner
        eyebrow="Verified Global Vacancies · Radisson Hotel Group Showcase"
        title="Find Verified International Jobs"
        description="Browse live hospitality, hotel operations, finance, sales, and corporate roles across Radisson Hotel Group properties worldwide—each with its own direct application form."
        meta={[`${filtered.length} matching vacancies`, 'Radisson Hotel Group featured', 'Direct per-job apply']}
      />

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Radisson Hotel Group Employer Brand Banner */}
        <div className="mb-8 bg-[#10243A] text-white border border-[#10243A] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <RadissonLogoMark inverted subBrand={RADISSON_HOTEL_GROUP_BRAND.subBrands.join(' · ')} />
            <h2 className="text-lg sm:text-xl font-bold text-white">
              {RADISSON_HOTEL_GROUP_BRAND.tagline}
            </h2>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              {RADISSON_HOTEL_GROUP_BRAND.summary}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            {[
              'Germany',
              'Belgium',
              'United Kingdom',
              'United Arab Emirates',
              'Saudi Arabia',
              'India',
              'Netherlands',
              'France',
              'Vietnam',
              'Spain',
            ].map(
              (cName) => {
                const match = countryOptions.find((opt) => opt.name === cName);
                if (!match) return null;
                return (
                  <button
                    key={match.slug}
                    type="button"
                    onClick={() => {
                      setCountry(match.slug);
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 text-xs border rounded-[4px] cursor-pointer transition-colors ${
                      country === match.slug
                        ? 'bg-[#D6B36A] text-[#10243A] border-[#D6B36A] font-semibold'
                        : 'border-white/25 text-white/85 hover:border-white'
                    }`}
                  >
                    {match.name}
                  </button>
                );
              },
            )}
          </div>
        </div>
        {/* Category Quick Selector */}
        {searchParams.get('view') === 'categories' && (
          <div className="mb-8 bg-white border border-[#DCE3EC] p-6">
            <h2 className="text-sm font-bold text-[#10243A] mb-3">Filter by Job Category</h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setCategory('');
                  setPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-[4px] border cursor-pointer transition-colors ${
                  category === ''
                    ? 'bg-[#10243A] text-white border-[#10243A]'
                    : 'bg-[#F5F7FA] text-[#3B4E64] border-[#DCE3EC] hover:border-[#10243A]'
                }`}
              >
                All Categories
              </button>
              {JOB_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-[4px] border cursor-pointer transition-colors ${
                    category === cat
                      ? 'bg-[#10243A] text-white border-[#10243A]'
                      : 'bg-[#F5F7FA] text-[#3B4E64] border-[#DCE3EC] hover:border-[#10243A]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Filter Bar */}
        <div className="bg-white border border-[#DCE3EC] p-5 sm:p-6 mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-4 relative">
              <label htmlFor="jobs-q" className="block text-[11px] font-medium text-[#5C6F85] mb-1">
                Keyword
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#5C6F85] absolute left-3 top-1/2 -translate-y-1/2" />
                <TextInput
                  id="jobs-q"
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Title, employer, city, skill..."
                  className="pl-9"
                />
              </div>
            </div>
            <div className="md:col-span-3">
              <label htmlFor="jobs-country" className="block text-[11px] font-medium text-[#5C6F85] mb-1">
                Country
              </label>
              <SelectInput
                id="jobs-country"
                value={country}
                onChange={(e) => {
                  setCountry(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All countries</option>
                {countryOptions.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </SelectInput>
            </div>
            <div className="md:col-span-3">
              <label htmlFor="jobs-cat" className="block text-[11px] font-medium text-[#5C6F85] mb-1">
                Category
              </label>
              <SelectInput
                id="jobs-cat"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All categories</option>
                {JOB_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </SelectInput>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="jobs-type" className="block text-[11px] font-medium text-[#5C6F85] mb-1">
                Employment type
              </label>
              <SelectInput
                id="jobs-type"
                value={employmentType}
                onChange={(e) => {
                  setEmploymentType(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">Any type</option>
                <option value="full_time">Full-time</option>
                <option value="contract">Contract</option>
                <option value="fixed_term">Fixed term</option>
                <option value="seasonal">Seasonal</option>
              </SelectInput>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 pt-3 border-t border-[#EEF2F6] items-end">
            <div className="lg:col-span-3">
              <label htmlFor="jobs-exp" className="block text-[11px] font-medium text-[#5C6F85] mb-1">
                Your experience (max min-years)
              </label>
              <SelectInput
                id="jobs-exp"
                value={maxExp}
                onChange={(e) => {
                  setMaxExp(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">Any experience</option>
                <option value="0">Entry level (0 yrs)</option>
                <option value="2">Up to 2 years</option>
                <option value="5">Up to 5 years</option>
                <option value="10">Up to 10 years</option>
              </SelectInput>
            </div>
            <div className="lg:col-span-3">
              <label htmlFor="jobs-lang" className="block text-[11px] font-medium text-[#5C6F85] mb-1">
                Language keyword
              </label>
              <TextInput
                id="jobs-lang"
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g. English, German B1, JLPT N4"
              />
            </div>
            <div className="lg:col-span-3">
              <label htmlFor="jobs-sort" className="block text-[11px] font-medium text-[#5C6F85] mb-1">
                Sort by
              </label>
              <SelectInput
                id="jobs-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'deadline' | 'salary_desc' | 'title')}
              >
                <option value="deadline">Earliest deadline</option>
                <option value="salary_desc">Highest listed salary</option>
                <option value="title">Title (A–Z)</option>
              </SelectInput>
            </div>
            <div className="lg:col-span-3 flex items-center justify-between gap-3 min-h-[42px]">
              <label className="inline-flex items-center gap-2 text-xs text-[#3B4E64] cursor-pointer">
                <input
                  type="checkbox"
                  checked={featuredOnly}
                  onChange={(e) => {
                    setFeaturedOnly(e.target.checked);
                    setPage(1);
                  }}
                  className="rounded border-[#C5D0DE]"
                />
                Featured only
              </label>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer whitespace-nowrap"
              >
                Reset filters
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <CardSkeletonGrid count={6} />
        ) : error ? (
          <EmptyState
            title="Could not load verified jobs"
            description={error}
            actions={<Button onClick={() => window.location.reload()}>Retry</Button>}
          />
        ) : paginated.length === 0 ? (
          <EmptyState
            meta={jobs.length === 0 ? 'Live Registry · 0 Published Roles' : 'No Matching Results'}
            title={
              jobs.length === 0
                ? 'No verified vacancies are currently open'
                : 'No verified vacancies match your current filters'
            }
            description={
              jobs.length === 0
                ? 'To protect candidates from fake offers, we never list unverified or sample vacancies. Every employer posting must pass Admin compliance verification and reference a valid RL-licensed Bangladesh recruiting partner.'
                : 'Try broadening your keyword, country, or experience filters.'
            }
            actions={
              <>
                {jobs.length > 0 && (
                  <Button variant="outline" onClick={resetFilters}>
                    Clear All Filters
                  </Button>
                )}
                <ButtonLink to="/consultation" variant="primary">
                  Book Advisory Session
                </ButtonLink>
                <ButtonLink to="/countries" variant="outline">
                  Explore Country Guides
                </ButtonLink>
                {isAdmin && (
                  <ButtonLink to="/admin/jobs/new" variant="navy">
                    Admin: Publish Verified Job
                  </ButtonLink>
                )}
              </>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginated.map((job) => (
                <div
                  key={job.id}
                  className="bg-white border border-[#DCE3EC] hover:border-[#10243A] p-6 flex flex-col justify-between transition-colors"
                >
                  <div>
                    {job.employerBrand === 'Radisson Hotel Group' && (
                      <div className="mb-3 pb-3 border-b border-[#EEF2F6]">
                        <RadissonLogoMark subBrand={job.hotelSubBrand || job.department} />
                      </div>
                    )}
                    <MetaLine
                      items={[
                        job.featured ? 'Featured' : null,
                        job.countryName,
                        job.city,
                        job.employmentScheduleLabel || job.employmentType.replace('_', ' '),
                      ]}
                    />
                    <Link to={`/jobs/${job.slug}`} className="block group">
                      <h3 className="mt-2.5 text-lg font-bold text-[#10243A] group-hover:text-[#2563EB] transition-colors">
                        {job.title}
                      </h3>
                    </Link>
                    <p className="mt-1 text-sm text-[#3B4E64]">
                      {job.hotelProperty || job.employerName}
                    </p>
                    <p className="mt-3 text-sm font-mono-data font-medium text-[#10243A] tabular-nums">
                      {formatJobSalary(job)}
                    </p>
                    <p className="mt-2 text-xs text-[#5C6F85]">
                      {job.department || job.category} · Min {job.experienceMinYears} yrs exp
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#EEF2F6] space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#5C6F85]">
                      <span className="font-mono-data text-[#10243A]">{job.partnerRlNumber}</span>
                      <span className="tabular-nums">Closes {job.deadline}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        to={`/jobs/${job.slug}`}
                        className="text-xs font-semibold text-[#3B4E64] hover:text-[#10243A] hover:underline"
                      >
                        View Details
                      </Link>
                      <ButtonLink to={`/jobs/${job.slug}/apply`} variant="primary" size="sm">
                        Apply Now
                      </ButtonLink>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8">
              <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            </div>
          </>
        )}

        <ComplianceNotice title="Anti-Fraud & Verification Reminder" className="mt-10">
          Never pay cash to an individual without an official written invoice from the named
          RL-licensed partner agency. Verify any agency licence independently via{' '}
          <a
            href="https://bmet.gov.bd/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-[#10243A]"
          >
            bmet.gov.bd
          </a>
          .
        </ComplianceNotice>
      </section>
    </div>
  );
}

export function JobDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [job, setJob] = useState<JobPosting | null>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [savingBookmark, setSavingBookmark] = useState(false);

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
        if (!active) return;
        setJob(found);
        if (found && user) {
          const savedList = await listSavedJobs(user.uid);
          if (active) setSaved(savedList.some((s) => s.jobId === found.id));
        }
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
  }, [slug, user]);

  const handleToggleSave = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/jobs/${slug}` } });
      return;
    }
    if (!job) return;
    setSavingBookmark(true);
    try {
      if (saved) {
        await removeSavedJob(user.uid, job.id);
        setSaved(false);
      } else {
        await saveJobForCandidate(user.uid, job);
        setSaved(true);
      }
    } finally {
      setSavingBookmark(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <CardSkeletonGrid count={2} />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <EmptyState
          meta="Vacancy Not Found"
          title="This job posting is unavailable or no longer active"
          description="Only active, admin-approved international vacancies are accessible publicly. Positions that have expired, closed, or await compliance verification are hidden."
          actions={
            <ButtonLink to="/jobs" variant="navy">
              <ArrowLeft className="w-4 h-4" />
              Back to Verified Jobs
            </ButtonLink>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <section className="bg-[#10243A] text-white border-b border-white/10">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 text-xs text-white/75 hover:text-white mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All verified jobs
          </Link>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              {job.employerBrand === 'Radisson Hotel Group' && (
                <div className="mb-4">
                  <RadissonLogoMark inverted subBrand={job.hotelSubBrand || job.department} />
                </div>
              )}
              <MetaLine
                inverted
                items={[
                  job.countryName,
                  job.city,
                  job.department || job.category,
                  job.employmentScheduleLabel || job.employmentType.replace('_', ' '),
                ]}
              />
              <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-white tracking-tight">
                {job.title}
              </h1>
              <p className="mt-2 text-base text-white/85">
                {job.hotelProperty || job.employerName}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button
                variant="outline-light"
                onClick={handleToggleSave}
                disabled={savingBookmark}
              >
                {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                {saved ? 'Saved' : 'Save Job'}
              </Button>
              <ButtonLink to={`/jobs/${job.slug}/apply`} variant="primary" size="lg">
                Apply Now
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">

          <div className="bg-white border border-[#DCE3EC] p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-[#10243A]">Role Description</h2>
              <p className="mt-2.5 text-sm text-[#3B4E64] leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            {job.workingScheduleNotes && job.workingScheduleNotes.length > 0 && (
              <div className="pt-6 border-t border-[#EEF2F6]">
                <h2 className="text-lg font-bold text-[#10243A]">Working Hours &amp; Schedule</h2>
                <ul className="mt-3 space-y-2 text-sm text-[#3B4E64]">
                  {job.workingScheduleNotes.map((s, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-[#B48F45]">—</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {job.responsibilities.length > 0 && (
              <div className="pt-6 border-t border-[#EEF2F6]">
                <h2 className="text-lg font-bold text-[#10243A]">Key Responsibilities</h2>
                <ul className="mt-3 space-y-2 text-sm text-[#3B4E64]">
                  {job.responsibilities.map((r, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-[#B48F45]">—</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {job.requirements.length > 0 && (
              <div className="pt-6 border-t border-[#EEF2F6]">
                <h2 className="text-lg font-bold text-[#10243A]">Requirements</h2>
                <ul className="mt-3 space-y-2 text-sm text-[#3B4E64]">
                  {job.requirements.map((r, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-[#B48F45]">—</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {job.benefits.length > 0 && (
              <div className="pt-6 border-t border-[#EEF2F6]">
                <h2 className="text-lg font-bold text-[#10243A]">Compensation &amp; Benefits</h2>
                <ul className="mt-3 space-y-2 text-sm text-[#3B4E64]">
                  {job.benefits.map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-[#B48F45]">—</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {job.requiredDocuments.length > 0 && (
              <div className="pt-6 border-t border-[#EEF2F6]">
                <h2 className="text-lg font-bold text-[#10243A]">Required Documents</h2>
                <ul className="mt-3 space-y-2 text-sm text-[#3B4E64]">
                  {job.requiredDocuments.map((d, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-[#B48F45]">—</span>
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-[#DCE3EC] p-6 space-y-4">
            <h2 className="text-sm font-bold text-[#10243A]">Vacancy Summary</h2>
            <dl className="divide-y divide-[#EEF2F6] text-xs">
              {job.department && (
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5C6F85]">Department</dt>
                  <dd className="text-[#10243A] text-right font-medium">{job.department}</dd>
                </div>
              )}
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
                <dt className="text-[#5C6F85]">Vacancies</dt>
                <dd className="font-mono-data text-[#10243A]">{job.vacancies}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-[#5C6F85]">Experience</dt>
                <dd className="text-[#10243A]">Min {job.experienceMinYears} years</dd>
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
            <ButtonLink to={`/jobs/${job.slug}/apply`} variant="primary" className="w-full">
              Apply for This Role
            </ButtonLink>
          </div>

          <div className="bg-[#FAF6EC] border border-[#E6D6B3] p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#10243A]">
              <ShieldCheck className="w-4 h-4 text-[#9A7630]" />
              Responsible RL Recruiting Partner
            </div>
            <p className="text-sm font-semibold text-[#10243A]">{job.partnerName}</p>
            <p className="text-xs font-mono-data text-[#3B4E64]">
              Licence: {job.partnerRlNumber}
            </p>
            <p className="text-xs text-[#5C6F85] leading-relaxed">
              Sponsorship notes: {job.visaSponsorshipDetails}
            </p>
            {job.verifiedDate && (
              <p className="text-[11px] font-mono-data text-[#5C6F85]">
                Verified: {job.verifiedDate}
              </p>
            )}
          </div>
        </aside>
      </section>
    </div>
  );
}
