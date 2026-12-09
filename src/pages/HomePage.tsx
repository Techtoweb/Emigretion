import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ChevronDown, Search, ShieldCheck } from 'lucide-react';
import { DESTINATION_COUNTRIES } from '../data/countries';
import { RADISSON_HOTEL_GROUP_BRAND } from '../data/radissonJobs';
import { CORE_SERVICES, FAQ_ITEMS, HOW_IT_WORKS_STEPS } from '../data/publicContent';
import { JOB_CATEGORIES } from '../config/navigation';
import { ROUTE_COUNTS } from '../config/routes';
import {
  listPublishedJobs,
  listPublishedStories,
  listVerifiedPartners,
  subscribeNewsletter,
} from '../services/repository';
import { isValidEmail } from '../lib/validation';
import { useAuth } from '../context/AuthContext';
import type { JobPosting, RecruitingPartner, SuccessStory } from '../types/domain';
import { formatJobSalary, RadissonLogoMark } from '../components/branding/RadissonBranding';
import {
  Button,
  ButtonLink,
  CardSkeletonGrid,
  ComplianceNotice,
  EditorialImage,
  EmptyState,
  MetaLine,
  SectionHeader,
} from '../components/ui/DesignSystem';

const HERO_IMAGE = '/src/assets/images/hero_global_corridor_1796759662264.jpg';
const ADVISORY_IMAGE = '/src/assets/images/advisory_consultation_1796759666046.jpg';

export function HomePage() {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  // Job search bar state
  const [keyword, setKeyword] = useState('');
  const [country, setCountry] = useState('');
  const [category, setCategory] = useState('');

  // Live Firestore public collections (zero fabricated records)
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [partners, setPartners] = useState<RecruitingPartner[]>([]);
  const [stories, setStories] = useState<SuccessStory[]>([]);
  const [loadingLive, setLoadingLive] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // FAQ accordion state
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  // Newsletter form state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  useEffect(() => {
    let active = true;
    async function loadPublicCollections() {
      setLoadingLive(true);
      setLoadError(null);
      try {
        const [jobList, partnerList, storyList] = await Promise.all([
          listPublishedJobs(12),
          listVerifiedPartners(6),
          listPublishedStories(3),
        ]);
        if (!active) return;
        setJobs(jobList);
        setPartners(partnerList);
        setStories(storyList);
      } catch {
        if (!active) return;
        setLoadError('Live directory records could not be loaded at this moment.');
      } finally {
        if (active) setLoadingLive(false);
      }
    }
    void loadPublicCollections();
    return () => {
      active = false;
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('q', keyword.trim());
    if (country) params.set('country', country);
    if (category) params.set('category', category);
    const qs = params.toString();
    navigate(qs ? `/jobs?${qs}` : '/jobs');
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(newsletterEmail)) {
      setNewsletterStatus('error');
      setNewsletterMsg('Please enter a valid email address.');
      return;
    }
    setNewsletterStatus('submitting');
    setNewsletterMsg('');
    try {
      await subscribeNewsletter(newsletterEmail, 'homepage');
      setNewsletterStatus('success');
      setNewsletterMsg('Subscribed. We will share official destination briefs and verified vacancy announcements only.');
      setNewsletterEmail('');
    } catch {
      setNewsletterStatus('error');
      setNewsletterMsg('Unable to save your subscription right now. Please try again.');
    }
  };

  const photoDestinations = DESTINATION_COUNTRIES.slice(0, 3);
  const directoryDestinations = DESTINATION_COUNTRIES.slice(3);

  return (
    <div>
      {/* =====================================================================
       * HERO SECTION — Single Dominant Focal Carrier + Functional Job Search
       * =================================================================== */}
      <section className="relative bg-[#10243A] text-white overflow-hidden">
        <div className="absolute inset-0">
          <EditorialImage
            src={HERO_IMAGE}
            alt="Modern international corporate transit corridor overlooking a sunlit city skyline"
            fallbackTitle="CareerBridge International"
            fallbackCode="GLOBAL"
            priority
            className="w-full h-full"
            imgClassName="object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0A1828]/96 via-[#10243A]/86 to-[#10243A]/52"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0A1828]/90 via-transparent to-[#0A1828]/30"
            aria-hidden="true"
          />
        </div>

        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 pb-12 sm:pb-16">
          <div className="max-w-[720px]">
            <p className="text-xs sm:text-[13px] font-medium text-[#D6B36A] tracking-[0.01em] mb-4">
              International to Global Markets · Recruitment &amp; Immigration Consultancy
            </p>
            <h1 className="font-display font-bold text-white leading-[1.06] tracking-[-0.03em] text-[clamp(2.35rem,4.5vw,3.85rem)]">
              Your Future Has No Borders.
            </h1>
            <p className="mt-5 text-[15px] sm:text-[17px] text-white/85 leading-[1.65] max-w-[60ch]">
              Transparent overseas career placement and official-reference immigration guidance.
              All regulated recruitment activities in Bangladesh are carried out exclusively
              through verified, licensed recruiting agency partners.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <ButtonLink to="/consultation" variant="primary" size="lg">
                Book Consultation
                <ArrowRight className="w-4 h-4" />
              </ButtonLink>
              <ButtonLink to="/countries" variant="outline-light" size="lg">
                Explore Destinations
              </ButtonLink>
              <Link
                to="/partners"
                className="text-xs sm:text-[13px] text-white/75 hover:text-white underline underline-offset-4 whitespace-nowrap transition-colors"
              >
                How RL-partner licensing works
              </Link>
            </div>
          </div>

          {/* Functional Job Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            aria-label="Search verified international jobs"
            className="mt-12 sm:mt-16 bg-white text-[#10243A] border border-[#DCE3EC] p-3 sm:p-4 shadow-xl"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-4">
                <label htmlFor="hero-q" className="block text-[11px] font-medium text-[#5C6F85] mb-1">
                  Job title or skill keyword
                </label>
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[#5C6F85] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="hero-q"
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="e.g. Registered Nurse, Welder, Engineer"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#C5D0DE] rounded-[4px] bg-white text-[#10243A] placeholder:text-[#7B8CA0] focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                  />
                </div>
              </div>

              <div className="md:col-span-3">
                <label htmlFor="hero-country" className="block text-[11px] font-medium text-[#5C6F85] mb-1">
                  Destination country
                </label>
                <select
                  id="hero-country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-[#C5D0DE] rounded-[4px] bg-white text-[#10243A] focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                >
                  <option value="">All destinations</option>
                  {DESTINATION_COUNTRIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label htmlFor="hero-category" className="block text-[11px] font-medium text-[#5C6F85] mb-1">
                  Sector category
                </label>
                <select
                  id="hero-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-[#C5D0DE] rounded-[4px] bg-white text-[#10243A] focus:border-[#2563EB] focus:outline-none min-h-[44px]"
                >
                  <option value="">All categories</option>
                  {JOB_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <Button type="submit" variant="navy" size="md" className="w-full min-h-[44px]">
                  Search Jobs
                </Button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* =====================================================================
       * FULL-WIDTH STRUCTURAL GOVERNANCE STRIP (Zero Fake Vanity Metrics)
       * =================================================================== */}
      <section className="bg-white border-b border-[#DCE3EC]" aria-label="Platform governance standards">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#DCE3EC]">
            <div className="py-6 pr-6">
              <p className="font-mono-data text-2xl sm:text-[28px] font-medium text-[#10243A] tabular-nums">
                09
              </p>
              <p className="mt-1 text-xs text-[#5C6F85] leading-snug">
                Target destination guides with direct official government links
              </p>
            </div>
            <div className="py-6 pl-6 lg:px-6">
              <p className="font-mono-data text-2xl sm:text-[28px] font-medium text-[#10243A] tabular-nums">
                100%
              </p>
              <p className="mt-1 text-xs text-[#5C6F85] leading-snug">
                Regulated Bangladesh recruitment routed via RL-licensed partners
              </p>
            </div>
            <div className="py-6 pr-6 lg:px-6">
              <p className="font-mono-data text-2xl sm:text-[28px] font-medium text-[#10243A] tabular-nums">
                {jobs.length}
              </p>
              <p className="mt-1 text-xs text-[#5C6F85] leading-snug">
                Live admin-approved verified job postings (zero scraped ads)
              </p>
            </div>
            <Link
              to="/architecture"
              className="py-6 pl-6 block group hover:bg-[#F5F7FA]/70 transition-colors"
            >
              <p className="font-mono-data text-2xl sm:text-[28px] font-medium text-[#10243A] group-hover:text-[#2563EB] transition-colors tabular-nums flex items-center gap-1.5">
                {ROUTE_COUNTS.total}
                <ArrowUpRight className="w-4 h-4 text-[#5C6F85] group-hover:text-[#2563EB]" />
              </p>
              <p className="mt-1 text-xs text-[#5C6F85] leading-snug">
                Mapped platform routes across public &amp; 4 private portals
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
       * 01. FEATURED DESTINATIONS — Asymmetric Photo + Typographic Directory
       * =================================================================== */}
      <section className="py-16 sm:py-22 bg-[#F5F7FA]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            index="01"
            eyebrow="Destination Corridors"
            title="Official work pathways across nine global markets"
            description="Every country guide references primary national immigration authorities and carries an explicit verification date. Visa approvals and employment are never guaranteed."
            action={
              <ButtonLink to="/countries" variant="outline" size="md">
                View All Countries
                <ArrowRight className="w-4 h-4" />
              </ButtonLink>
            }
          />

          {/* Marquee 3 Photographic Cards */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {photoDestinations.map((dest) => (
              <Link
                key={dest.slug}
                to={`/countries/${dest.slug}`}
                className="group bg-white border border-[#DCE3EC] hover:border-[#10243A] transition-colors flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <EditorialImage
                    src={dest.imageUrl}
                    alt={`${dest.name} business district skyline`}
                    fallbackTitle={dest.name}
                    fallbackCode={dest.isoCode}
                    className="w-full h-full"
                    imgClassName="group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <MetaLine items={[dest.isoCode, dest.region, `Currency: ${dest.currency}`]} />
                  <h3 className="mt-2 text-xl font-bold text-[#10243A] group-hover:text-[#2563EB] transition-colors flex items-center justify-between">
                    <span>{dest.name}</span>
                    <ArrowRight className="w-4 h-4 text-[#5C6F85] group-hover:translate-x-0.5 group-hover:text-[#2563EB] transition-transform" />
                  </h3>
                  <p className="mt-2 text-sm text-[#3B4E64] leading-relaxed flex-1">
                    {dest.summary}
                  </p>
                  <div className="mt-5 pt-4 border-t border-[#EEF2F6] flex items-center justify-between text-xs text-[#5C6F85]">
                    <span>{dest.workPermitStreams.length} official streams</span>
                    <span className="font-mono-data">Verified {dest.lastVerifiedDate}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Remaining 6 Corridors — Crisp Typographic Hairline Grid */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 bg-white border border-[#DCE3EC] divide-y sm:divide-y-0">
            {directoryDestinations.map((dest, idx) => (
              <Link
                key={dest.slug}
                to={`/countries/${dest.slug}`}
                className={`group p-6 flex flex-col justify-between hover:bg-[#F5F7FA]/80 transition-colors border-[#EEF2F6] ${
                  idx % 3 !== 2 ? 'lg:border-r' : ''
                } ${idx < 3 ? 'lg:border-b' : ''} ${idx % 2 === 0 ? 'sm:border-r lg:border-r' : ''} ${
                  idx < 4 ? 'sm:border-b' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono-data text-xs font-medium text-[#B48F45]">
                      {dest.isoCode}
                    </span>
                    <span className="text-xs text-[#5C6F85]">{dest.region}</span>
                  </div>
                  <h3 className="mt-2.5 text-lg font-bold text-[#10243A] group-hover:text-[#2563EB] transition-colors">
                    {dest.name}
                  </h3>
                  <p className="mt-1.5 text-[13px] text-[#3B4E64] leading-relaxed">
                    {dest.summary}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#EEF2F6] flex items-center justify-between text-xs text-[#5C6F85]">
                  <span>{dest.officialReferences.length} official references</span>
                  <span className="text-[#10243A] font-medium group-hover:text-[#2563EB] inline-flex items-center gap-1">
                    Explore
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
       * 02. FEATURED RADISSON HOTEL GROUP & VERIFIED JOBS
       * =================================================================== */}
      <section className="py-16 sm:py-22 bg-white border-y border-[#DCE3EC]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            index="02"
            eyebrow="Featured Hospitality Employer · Radisson Hotel Group"
            title="Global Hospitality & Corporate Opportunities"
            description="Browse active Radisson Hotel Group openings across Europe, the Middle East, and Asia-Pacific—every position includes its own dedicated application dossier page."
            action={
              <ButtonLink to="/jobs" variant="outline" size="md">
                Browse All Jobs
                <ArrowRight className="w-4 h-4" />
              </ButtonLink>
            }
          />

          <div className="mt-8 bg-[#10243A] text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-[#10243A]">
            <div className="space-y-2">
              <RadissonLogoMark inverted subBrand={RADISSON_HOTEL_GROUP_BRAND.subBrands.join(' · ')} />
              <p className="text-xs sm:text-sm text-white/80 max-w-2xl">
                {RADISSON_HOTEL_GROUP_BRAND.summary}
              </p>
            </div>
            <ButtonLink to="/jobs" variant="primary" size="md" className="shrink-0">
              Filter by Country &amp; Role
              <ArrowRight className="w-4 h-4" />
            </ButtonLink>
          </div>

          <div className="mt-8">
            {loadingLive ? (
              <CardSkeletonGrid count={3} />
            ) : loadError ? (
              <EmptyState
                meta="Directory unavailable"
                title="Unable to reach live job listings"
                description={loadError}
                actions={
                  <Button variant="outline" onClick={() => window.location.reload()}>
                    Retry loading
                  </Button>
                }
              />
            ) : jobs.length === 0 ? (
              <EmptyState
                meta="Live Registry"
                title="No verified international vacancies are open for public listing right now"
                description="Check back soon for updated vacancies or book an advisory session."
                actions={
                  <>
                    <ButtonLink to="/consultation" variant="primary" size="md">
                      Register for Advisory Assessment
                    </ButtonLink>
                    {isAdmin && (
                      <ButtonLink to="/admin/jobs/new" variant="navy" size="md">
                        Admin: Publish Verified Job
                      </ButtonLink>
                    )}
                  </>
                }
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="bg-[#F5F7FA] border border-[#DCE3EC] hover:border-[#10243A] hover:bg-white p-6 flex flex-col justify-between transition-colors"
                  >
                    <div>
                      {job.employerBrand === 'Radisson Hotel Group' && (
                        <div className="mb-3 pb-3 border-b border-[#DCE3EC]">
                          <RadissonLogoMark subBrand={job.hotelSubBrand || job.department} />
                        </div>
                      )}
                      <MetaLine
                        items={[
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
                      <p className="mt-3 text-xs font-mono-data font-medium text-[#10243A] tabular-nums">
                        {formatJobSalary(job)}
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-[#DCE3EC] space-y-3">
                      <div className="flex items-center justify-between text-xs text-[#5C6F85]">
                        <span>{job.department || job.category}</span>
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
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
       * 03. CORE SERVICES — Balanced 2-Column Split (items-stretch)
       * =================================================================== */}
      <section className="py-16 sm:py-22 bg-[#F5F7FA]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            index="03"
            eyebrow="Advisory & Placement Scope"
            title="Recruitment and immigration services separated by legal scope"
            description="We clearly distinguish between career preparation, general pathway guidance, regulated immigration representation, and RL-licensed recruitment processing."
          />

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 bg-white border border-[#DCE3EC] divide-y divide-[#DCE3EC]">
              {CORE_SERVICES.map((service) => (
                <div key={service.index} className="p-6 sm:p-8 flex flex-col sm:flex-row gap-5">
                  <span className="font-mono-data text-sm font-medium text-[#B48F45] shrink-0 pt-1">
                    {service.index}.
                  </span>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-lg sm:text-xl font-bold text-[#10243A]">
                        {service.title}
                      </h3>
                      <Link
                        to={service.slug}
                        className="text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1 whitespace-nowrap shrink-0 pt-1"
                      >
                        Details
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                    <p className="mt-2 text-sm text-[#3B4E64] leading-relaxed">
                      {service.summary}
                    </p>
                    <ul className="mt-4 space-y-1.5 text-xs text-[#5C6F85]">
                      {service.deliverables.map((d) => (
                        <li key={d} className="flex items-start gap-2">
                          <span aria-hidden="true" className="text-[#B48F45] mt-0.5">
                            —
                          </span>
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 flex flex-col bg-[#10243A] text-white border border-[#10243A]">
              <div className="flex-1 min-h-[280px] relative">
                <EditorialImage
                  src={ADVISORY_IMAGE}
                  alt="Private international recruitment and immigration advisory consultation room"
                  fallbackTitle="Structured Advisory"
                  fallbackCode="CONSULT"
                  className="w-full h-full lg:absolute lg:inset-0"
                />
              </div>
              <div className="p-6 sm:p-8 border-t border-white/12 space-y-4">
                <p className="text-xs font-medium text-[#D6B36A]">
                  Jurisdictional Compliance Standard
                </p>
                <p className="text-sm text-white/85 leading-relaxed">
                  Paid immigration representation for Canada (CICC), Australia (MARA), or New
                  Zealand (IAA) is strictly restricted to licensed practitioners authorized by
                  those jurisdictions. We disclose exact fee schedules and written scope before any
                  engagement.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <ButtonLink to="/pricing" variant="outline-light" size="sm">
                    View Fee Transparency
                  </ButtonLink>
                  <ButtonLink to="/work-permit" variant="outline-light" size="sm">
                    Work Permit Guidance
                  </ButtonLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
       * 04. HOW IT WORKS — 5-Stage Transparent Candidate Journey
       * =================================================================== */}
      <section className="py-16 sm:py-22 bg-white border-y border-[#DCE3EC]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            index="04"
            eyebrow="Candidate Journey"
            title="Five verifiable steps from readiness to departure"
            description="No shortcuts, no undocumented promises, and no public exposure of your passport or personal records."
            action={
              <ButtonLink to="/how-it-works" variant="outline" size="md">
                Full Process Guide
                <ArrowRight className="w-4 h-4" />
              </ButtonLink>
            }
          />

          <ol className="mt-12 grid grid-cols-1 md:grid-cols-5 border-t border-[#10243A]">
            {HOW_IT_WORKS_STEPS.map((item, idx) => (
              <li
                key={item.step}
                className={`pt-6 pb-6 md:pb-2 ${
                  idx > 0 ? 'border-t md:border-t-0 md:border-l border-[#DCE3EC] md:pl-6' : ''
                } ${idx < HOW_IT_WORKS_STEPS.length - 1 ? 'md:pr-6' : ''}`}
              >
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className="font-mono-data font-medium text-[#2563EB]">{item.step}</span>
                  <span className="text-[#5C6F85]">{item.duration}</span>
                </div>
                <h3 className="text-base font-bold text-[#10243A] leading-snug">{item.title}</h3>
                <p className="mt-2 text-[13px] text-[#3B4E64] leading-relaxed">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* =====================================================================
       * 05. VERIFIED PARTNERS & GENUINE OUTCOMES (Claim-to-Proof Adjacency)
       * =================================================================== */}
      <section className="py-16 sm:py-22 bg-[#F5F7FA]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Verified RL Partners */}
          <div className="bg-white border border-[#DCE3EC] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#5C6F85] mb-2">
                <span className="font-mono-data text-[#B48F45] mr-1.5">05.</span>
                Licensed Recruiting Partners
              </p>
              <h2 className="text-2xl font-bold text-[#10243A]">
                Verified RL-licence registry
              </h2>
              <p className="mt-2.5 text-sm text-[#3B4E64] leading-relaxed">
                Regulated recruitment in Bangladesh requires an active Recruiting Licence (RL).
                Every partner listed here must pass BMET verification with a visible licence number
                and expiry date.
              </p>

              <div className="mt-6">
                {partners.length === 0 ? (
                  <div className="bg-[#F5F7FA] border border-[#DCE3EC] p-5 text-sm text-[#3B4E64]">
                    <p className="font-semibold text-[#10243A] text-[13px]">
                      Partner onboarding &amp; BMET verification queue active
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5C6F85]">
                      We do not display sample or fabricated RL badges. Active agency partners will
                      appear here immediately once bilateral agreements and official BMET status
                      checks are logged by Super Admin.
                    </p>
                  </div>
                ) : (
                  <ul className="divide-y divide-[#EEF2F6] border-y border-[#DCE3EC]">
                    {partners.slice(0, 4).map((p) => (
                      <li key={p.id} className="py-3.5 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-[#10243A]">{p.legalName}</p>
                          <MetaLine items={[p.rlLicenceNumber, p.officeCity, `Valid until ${p.validUntil}`]} />
                        </div>
                        <span className="text-xs font-medium text-[#15803D] inline-flex items-center gap-1 whitespace-nowrap">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Verified
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#EEF2F6] flex flex-wrap items-center justify-between gap-3">
              <Link
                to="/partners"
                className="text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1"
              >
                Inspect partner registry
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="https://bmet.gov.bd/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[#5C6F85] hover:text-[#10243A] inline-flex items-center gap-1"
              >
                BMET official portal
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Genuine Consent-Verified Testimonials */}
          <div className="bg-white border border-[#DCE3EC] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#5C6F85] mb-2">
                <span className="font-mono-data text-[#B48F45] mr-1.5">06.</span>
                Verified Candidate Outcomes
              </p>
              <h2 className="text-2xl font-bold text-[#10243A]">
                Genuine testimonials only
              </h2>
              <p className="mt-2.5 text-sm text-[#3B4E64] leading-relaxed">
                We publish candidate stories strictly after a verified placement outcome and
                written candidate consent—never stock avatars or synthetic five-star reviews.
              </p>

              <div className="mt-6">
                {stories.length === 0 ? (
                  <div className="bg-[#F5F7FA] border border-[#DCE3EC] p-5 text-sm text-[#3B4E64]">
                    <p className="font-semibold text-[#10243A] text-[13px]">
                      Awaiting first published consent-verified outcomes
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5C6F85]">
                      To protect transparency and anti-fraud standards, CareerBridge International
                      starts with an empty testimonial ledger rather than placeholder quotes. Each
                      future record includes role, destination, RL partner reference, consent date,
                      and publication date.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {stories.map((s) => (
                      <blockquote
                        key={s.id}
                        className="bg-[#F5F7FA] border border-[#DCE3EC] p-4 space-y-2"
                      >
                        <p className="text-sm text-[#10243A] leading-relaxed">
                          &ldquo;{s.outcomeSummary}&rdquo;
                        </p>
                        <MetaLine
                          items={[
                            s.candidateInitialsOrName,
                            s.rolePlaced,
                            s.countryName,
                            s.partnerRlNumber,
                            `Published ${s.publishedDate}`,
                          ]}
                        />
                      </blockquote>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#EEF2F6] flex items-center justify-between gap-3">
              <Link
                to="/success-stories"
                className="text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1"
              >
                Review publication policy
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/anti-fraud-policy"
                className="text-xs text-[#5C6F85] hover:text-[#10243A]"
              >
                Anti-Fraud Policy
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
       * 06. FREQUENTLY ASKED QUESTIONS
       * =================================================================== */}
      <section className="py-16 sm:py-22 bg-white border-t border-[#DCE3EC]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-4">
              <p className="text-xs font-medium text-[#5C6F85]">
                <span className="font-mono-data text-[#B48F45] mr-1.5">07.</span>
                Questions &amp; Compliance
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#10243A] leading-tight">
                Clear answers before you commit
              </h2>
              <p className="text-sm text-[#3B4E64] leading-relaxed">
                Key facts covering RL-partner licensing, document privacy, employer verification,
                and prohibited recruitment fees.
              </p>
              <div className="pt-2">
                <ButtonLink to="/faq" variant="outline" size="sm">
                  View All FAQs
                  <ArrowRight className="w-3.5 h-3.5" />
                </ButtonLink>
              </div>
            </div>

            <div className="lg:col-span-8 border-t border-[#DCE3EC] divide-y divide-[#DCE3EC]">
              {FAQ_ITEMS.slice(0, 6).map((item) => {
                const open = openFaqId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenFaqId(open ? null : item.id)}
                      className="w-full py-5 text-left flex items-start justify-between gap-6 cursor-pointer group"
                    >
                      <span className="text-[15px] font-semibold text-[#10243A] group-hover:text-[#2563EB] transition-colors">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#5C6F85] shrink-0 mt-1 transition-transform duration-150 ${
                          open ? 'rotate-180 text-[#2563EB]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {open && (
                      <div className="pb-5 pr-8 text-sm text-[#3B4E64] leading-relaxed">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <ComplianceNotice
            title="Important Regulatory Notice"
            className="mt-12"
          >
            CareerBridge International (working name) is an independent brand not associated with
            Teck To Web. Information on this website is provided for general orientation and does
            not constitute a job offer, legal representation, or guarantee of work permit or visa
            issuance. Always cross-check destination rules on official government websites.
          </ComplianceNotice>
        </div>
      </section>

      {/* =====================================================================
       * 07. CONSULTATION CTA + NEWSLETTER CAPTURE
       * =================================================================== */}
      <section className="bg-[#183250] text-white py-16 sm:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-[#D6B36A] mb-2.5">
              Start With Honest Guidance
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
              Need an objective review of your qualifications and destination options?
            </h2>
            <p className="mt-3 text-sm sm:text-[15px] text-white/80 leading-relaxed max-w-[56ch]">
              Schedule a structured consultation or track an existing application inside your
              private portal.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink to="/consultation" variant="primary" size="lg">
                Book Consultation
                <ArrowRight className="w-4 h-4" />
              </ButtonLink>
              <ButtonLink to="/track-application" variant="outline-light" size="lg">
                Track Application
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#10243A] border border-white/15 p-6 sm:p-7">
            <h3 className="text-base font-bold text-white">Verified Updates Newsletter</h3>
            <p className="mt-1.5 text-xs sm:text-[13px] text-white/75 leading-relaxed">
              Receive official policy updates and alerts when admin-verified vacancies open in your
              corridor. No spam or third-party resale.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="mt-4 flex flex-col sm:flex-row gap-2.5">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 px-3.5 py-2.5 text-sm bg-white text-[#10243A] placeholder:text-[#7B8CA0] rounded-[4px] border border-transparent focus:border-[#D6B36A] focus:outline-none min-h-[42px]"
              />
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={newsletterStatus === 'submitting'}
              >
                {newsletterStatus === 'submitting' ? 'Saving…' : 'Subscribe'}
              </Button>
            </form>
            {newsletterMsg && (
              <p
                role={newsletterStatus === 'error' ? 'alert' : 'status'}
                className={`mt-3 text-xs leading-relaxed ${
                  newsletterStatus === 'success' ? 'text-[#86EFAC]' : 'text-[#FCA5A5]'
                }`}
              >
                {newsletterMsg}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
