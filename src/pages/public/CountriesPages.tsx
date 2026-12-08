import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { DESTINATION_COUNTRIES, getCountryBySlug } from '../../data/countries';
import { listPublishedJobs } from '../../services/repository';
import type { JobPosting } from '../../types/domain';
import {
  ButtonLink,
  ComplianceNotice,
  EditorialImage,
  EmptyState,
  MetaLine,
  PageBanner,
} from '../../components/ui/DesignSystem';

const REGIONS = ['All', 'North America', 'Europe', 'Asia-Pacific', 'Middle East'] as const;

export function CountriesPage() {
  const [region, setRegion] = useState<(typeof REGIONS)[number]>('All');
  const [jobCounts, setJobCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    let active = true;
    listPublishedJobs(100)
      .then((list) => {
        if (!active) return;
        const map: Record<string, number> = {};
        for (const j of list) {
          map[j.countrySlug] = (map[j.countrySlug] || 0) + 1;
        }
        setJobCounts(map);
      })
      .catch(() => {
        // Keep zero counts silently
      });
    return () => {
      active = false;
    };
  }, []);

  const visible =
    region === 'All'
      ? DESTINATION_COUNTRIES
      : DESTINATION_COUNTRIES.filter((c) => c.region === region);

  return (
    <div>
      <PageBanner
        eyebrow="Global Corridors"
        title="Destination Country Guides"
        description="Explore official work permit streams, employer sponsorship rules, required documents, and primary government references across nine international markets."
        meta={[`${DESTINATION_COUNTRIES.length} corridors`, 'Last verified 2026-12-08']}
      />

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Interactive Region Filter Tabs */}
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-[#DCE3EC] mb-8"
          role="tablist"
          aria-label="Filter countries by region"
        >
          {REGIONS.map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={region === r}
              onClick={() => setRegion(r)}
              className={`px-3.5 py-2 text-xs font-medium rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                region === r
                  ? 'bg-[#10243A] text-white'
                  : 'text-[#3B4E64] hover:text-[#10243A] hover:bg-[#F5F7FA]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((country) => {
            const openCount = jobCounts[country.slug] || 0;
            return (
              <div
                key={country.slug}
                className="bg-white border border-[#DCE3EC] hover:border-[#10243A] transition-colors flex flex-col"
              >
                {country.imageUrl ? (
                  <div className="aspect-[4/3]">
                    <EditorialImage
                      src={country.imageUrl}
                      alt={`${country.name} architectural view`}
                      fallbackTitle={country.name}
                      fallbackCode={country.isoCode}
                      className="w-full h-full"
                    />
                  </div>
                ) : (
                  <div className="px-6 pt-6 pb-4 bg-[#10243A] text-white flex items-end justify-between min-h-[116px]">
                    <div>
                      <p className="text-[11px] font-mono-data text-[#D6B36A]">
                        {country.region} · {country.currency}
                      </p>
                      <p className="mt-1 font-display text-2xl font-bold tracking-tight">
                        {country.name}
                      </p>
                    </div>
                    <span className="font-mono-data text-3xl font-medium text-white/25">
                      {country.isoCode}
                    </span>
                  </div>
                )}

                <div className="p-6 flex-1 flex flex-col">
                  <MetaLine
                    items={[
                      country.isoCode,
                      country.capital,
                      `${openCount} verified ${openCount === 1 ? 'job' : 'jobs'}`,
                    ]}
                  />
                  <h2 className="mt-2 text-xl font-bold text-[#10243A]">{country.name}</h2>
                  <p className="mt-2 text-sm text-[#3B4E64] leading-relaxed flex-1">
                    {country.summary}
                  </p>
                  <div className="mt-5 pt-4 border-t border-[#EEF2F6] flex items-center justify-between text-xs">
                    <span className="font-mono-data text-[#5C6F85]">
                      Verified {country.lastVerifiedDate}
                    </span>
                    <Link
                      to={`/countries/${country.slug}`}
                      className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1"
                    >
                      Explore Country
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export function CountryDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const country = getCountryBySlug(slug);
  const [countryJobs, setCountryJobs] = useState<JobPosting[]>([]);

  useEffect(() => {
    if (!country) return;
    let active = true;
    listPublishedJobs(50)
      .then((list) => {
        if (active) setCountryJobs(list.filter((j) => j.countrySlug === country.slug));
      })
      .catch(() => {
        // Keep empty silently
      });
    return () => {
      active = false;
    };
  }, [country]);

  if (!country) {
    return (
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <EmptyState
          title="Country guide not found"
          description="Select one of our nine documented international employment corridors."
          actions={
            <ButtonLink to="/countries" variant="navy">
              <ArrowLeft className="w-4 h-4" />
              Browse All Countries
            </ButtonLink>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <section className="bg-[#10243A] text-white border-b border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
          <Link
            to="/countries"
            className="inline-flex items-center gap-1.5 text-xs text-white/75 hover:text-white mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All destination countries
          </Link>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className={country.imageUrl ? 'lg:col-span-7' : 'lg:col-span-9'}>
              <p className="text-xs font-mono-data text-[#D6B36A] mb-2">
                {country.isoCode} · {country.region} · Last verified {country.lastVerifiedDate}
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
                Working in {country.name}
              </h1>
              <p className="mt-4 text-base text-white/80 leading-relaxed max-w-[62ch]">
                {country.overview}
              </p>
              <MetaLine
                inverted
                className="mt-5"
                items={[
                  `Capital: ${country.capital}`,
                  `Currency: ${country.currency}`,
                  `Languages: ${country.officialLanguages.join(', ')}`,
                ]}
              />
              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink to={`/jobs?country=${country.slug}`} variant="primary">
                  Verified Jobs in {country.name} ({countryJobs.length})
                </ButtonLink>
                <ButtonLink to={`/consultation?country=${country.slug}`} variant="outline-light">
                  Book {country.name} Consultation
                </ButtonLink>
              </div>
            </div>
            {country.imageUrl && (
              <div className="lg:col-span-5">
                <div className="aspect-[4/3] border border-white/15">
                  <EditorialImage
                    src={country.imageUrl}
                    alt={`${country.name} business district`}
                    fallbackTitle={country.name}
                    fallbackCode={country.isoCode}
                    className="w-full h-full"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <ComplianceNotice title="Jurisdictional & Service Limitation">
            {country.complianceLimitation}
          </ComplianceNotice>

          {/* Work Permit & Visa Streams */}
          <div className="bg-white border border-[#DCE3EC] p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#10243A]">
              Primary Work Permit &amp; Visa Pathways
            </h2>
            <div className="mt-5 divide-y divide-[#EEF2F6]">
              {country.workPermitStreams.map((stream) => (
                <div key={stream.name} className="py-5 first:pt-0 last:pb-0">
                  <MetaLine
                    items={[
                      stream.authority,
                      stream.sponsorshipRequired
                        ? 'Employer sponsorship required'
                        : 'Independent / points pathway',
                    ]}
                  />
                  <h3 className="mt-1.5 text-base font-bold text-[#10243A]">{stream.name}</h3>
                  <p className="mt-1.5 text-sm text-[#3B4E64] leading-relaxed">{stream.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Salary & Wage Note */}
          <div className="bg-white border border-[#DCE3EC] p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#10243A]">Salary &amp; Wage Guidance</h2>
            <p className="mt-2.5 text-sm text-[#3B4E64] leading-relaxed">
              {country.wageGuidanceNote}
            </p>
            <div className="mt-5 pt-5 border-t border-[#EEF2F6]">
              <h3 className="text-xs font-semibold text-[#5C6F85] mb-2.5">
                Common Regulated &amp; Skilled Sectors
              </h3>
              <p className="text-sm text-[#10243A] leading-relaxed">
                {country.keyCategories.join('  ·  ')}
              </p>
            </div>
          </div>

          {/* Eligibility & Documents */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-[#DCE3EC] p-6">
              <h2 className="text-lg font-bold text-[#10243A]">General Eligibility Overview</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#3B4E64]">
                {country.eligibilityOverview.map((e, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="text-[#B48F45]">—</span>
                    <span>{e}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-[#DCE3EC] p-6">
              <h2 className="text-lg font-bold text-[#10243A]">Standard Document Checklist</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#3B4E64]">
                {country.standardDocuments.map((d, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="text-[#B48F45]">—</span>
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Country FAQs */}
          <div className="bg-white border border-[#DCE3EC] p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#10243A]">
              Frequently Asked Questions — {country.name}
            </h2>
            <div className="mt-5 divide-y divide-[#EEF2F6]">
              {country.faqs.map((faq) => (
                <div key={faq.q} className="py-4 first:pt-0 last:pb-0">
                  <h3 className="text-sm font-bold text-[#10243A]">{faq.q}</h3>
                  <p className="mt-1.5 text-sm text-[#3B4E64] leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Official References Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-[#DCE3EC] p-6">
            <h2 className="text-sm font-bold text-[#10243A]">Official Government References</h2>
            <p className="mt-1.5 text-xs text-[#5C6F85]">
              Always confirm current statutory thresholds and processing rules directly with these
              official sources.
            </p>
            <ul className="mt-4 divide-y divide-[#EEF2F6]">
              {country.officialReferences.map((ref) => (
                <li key={ref.url} className="py-3">
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block"
                  >
                    <span className="text-sm font-medium text-[#2563EB] group-hover:underline inline-flex items-start gap-1">
                      {ref.label}
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    </span>
                    <span className="block text-[11px] text-[#5C6F85] mt-0.5">{ref.authority}</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 pt-3 border-t border-[#EEF2F6] text-[11px] font-mono-data text-[#5C6F85]">
              Last verified: {country.lastVerifiedDate}
            </p>
          </div>

          <div className="bg-[#10243A] text-white p-6 space-y-3">
            <h3 className="text-base font-bold">Need guidance for {country.name}?</h3>
            <p className="text-xs text-white/75 leading-relaxed">
              Book an objective eligibility review to check language requirements, credential
              recognition, and current hiring readiness.
            </p>
            <ButtonLink
              to={`/consultation?country=${country.slug}`}
              variant="primary"
              size="md"
              className="w-full"
            >
              Book Consultation
            </ButtonLink>
          </div>
        </aside>
      </section>
    </div>
  );
}
