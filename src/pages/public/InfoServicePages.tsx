import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import {
  HOW_IT_WORKS_STEPS,
  PRICING_CATALOGUE,
} from '../../data/publicContent';
import { DESTINATION_COUNTRIES } from '../../data/countries';
import { listPublishedStories, listVerifiedPartners } from '../../services/repository';
import { useAuth } from '../../context/AuthContext';
import type { RecruitingPartner, SuccessStory } from '../../types/domain';
import {
  ButtonLink,
  CardSkeletonGrid,
  ComplianceNotice,
  EmptyState,
  MetaLine,
  PageBanner,
  StatusText,
} from '../../components/ui/DesignSystem';

export function AboutPage() {
  return (
    <div>
      <PageBanner
        eyebrow="About CareerBridge International"
        title="Built on ethical recruitment, verified partners, and plain truth"
        description="CareerBridge International (working name) is an independent international recruitment and immigration consultancy platform focused on Bangladesh-to-worldwide career pathways."
        meta={['Independent brand', 'Not associated with Teck To Web', 'Primary market: Bangladesh']}
      />

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white border border-[#DCE3EC] p-7">
            <p className="font-mono-data text-xs text-[#B48F45] mb-2">01. Mission</p>
            <h2 className="text-xl font-bold text-[#10243A]">Safe, transparent overseas mobility</h2>
            <p className="mt-3 text-sm text-[#3B4E64] leading-relaxed">
              Connect qualified Bangladeshi candidates with genuine overseas employers through
              verifiable legal structures, clear fee schedules, and strict protection of personal
              documents.
            </p>
          </div>
          <div className="bg-white border border-[#DCE3EC] p-7">
            <p className="font-mono-data text-xs text-[#B48F45] mb-2">02. Vision</p>
            <h2 className="text-xl font-bold text-[#10243A]">Zero unverified promises</h2>
            <p className="mt-3 text-sm text-[#3B4E64] leading-relaxed">
              Replace informal broker chains and opaque social media job ads with a documented,
              auditable recruitment platform where every actor’s licence and legal role is visible.
            </p>
          </div>
          <div className="bg-white border border-[#DCE3EC] p-7">
            <p className="font-mono-data text-xs text-[#B48F45] mb-2">03. Independence</p>
            <h2 className="text-xl font-bold text-[#10243A]">Independent corporate identity</h2>
            <p className="mt-3 text-sm text-[#3B4E64] leading-relaxed">
              CareerBridge International operates as an independent working brand and is not
              associated with Teck To Web. Final legal entity incorporation details will be
              published here once registered.
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#DCE3EC] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-2xl font-bold text-[#10243A]">Core Operating Principles</h2>
            <ul className="space-y-3 text-sm text-[#3B4E64] leading-relaxed">
              <li>
                <strong className="text-[#10243A]">Licensed Partner Model:</strong> Regulated
                recruitment activities in Bangladesh are performed solely through verified,
                BMET-registered agency partners holding active RL licences. We never claim the
                platform itself holds a licence unless officially issued and verifiable.
              </li>
              <li>
                <strong className="text-[#10243A]">No Fabricated Data:</strong> We do not publish
                synthetic employer logos, fake RL numbers, inflated visa approval percentages, or
                stock-photo testimonials.
              </li>
              <li>
                <strong className="text-[#10243A]">Official References First:</strong> Every
                destination country page cites primary national immigration ministries and states
                its last verification date.
              </li>
              <li>
                <strong className="text-[#10243A]">Private Document Security:</strong> Candidate
                passports and National IDs are isolated under role-based access control with zero
                public URLs.
              </li>
            </ul>
          </div>
          <div className="lg:col-span-5 bg-[#F5F7FA] border border-[#DCE3EC] p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#10243A]">Office &amp; Governance Record</h3>
            <dl className="divide-y divide-[#DCE3EC] text-xs space-y-1">
              <div className="py-2.5">
                <dt className="text-[#5C6F85]">Working Brand Name</dt>
                <dd className="text-[#10243A] font-medium mt-0.5">CareerBridge International</dd>
              </div>
              <div className="py-2.5">
                <dt className="text-[#5C6F85]">Primary Operating Market</dt>
                <dd className="text-[#10243A] font-medium mt-0.5">Dhaka, Bangladesh (Worldwide placement)</dd>
              </div>
              <div className="py-2.5">
                <dt className="text-[#5C6F85]">Registered Street Address</dt>
                <dd className="text-[#10243A] mt-0.5">
                  Pre-launch disclosure — physical office address published after final lease &amp;
                  trade licence verification (no fabricated placeholder address shown).
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="text-[#5C6F85]">Leadership Roster</dt>
                <dd className="text-[#10243A] mt-0.5">
                  Named directors &amp; compliance officers published alongside verified corporate
                  filing records.
                </dd>
              </div>
            </dl>
            <ButtonLink to="/partners" variant="outline" size="sm" className="w-full">
              View Partner Verification Registry
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}

export function RecruitmentServicesPage() {
  const steps = [
    {
      index: '01',
      title: 'Candidate Screening & Credential Review',
      body: 'Evaluation of academic certificates, trade testing records, continuous employment references, and language scores against actual employer job descriptions.',
    },
    {
      index: '02',
      title: 'Employer Verification & Demand Alignment',
      body: 'Confirmation of overseas company registration, sponsorship authorization, gross wage compliance, and assignment to an active RL-licensed Bangladesh partner.',
    },
    {
      index: '03',
      title: 'Direct Employer Interviews',
      body: 'Coordinated online or in-person technical and HR interviews, ensuring candidates receive transparent written offer letters detailing compensation and contract duration.',
    },
    {
      index: '04',
      title: 'RL-Partner Visa & Pre-Departure Coordination',
      body: 'Regulated visa filing, approved medical clearance, BMET smart-card emigration processing, and cultural/workplace orientation conducted by the responsible licensed agency.',
    },
  ];

  return (
    <div>
      <PageBanner
        eyebrow="Services · Recruitment"
        title="International Recruitment Services"
        description="Structured candidate preparation, verified employer matching, and regulated deployment handled strictly through licensed Bangladesh recruiting partners."
        actions={
          <ButtonLink to="/consultation?service=recruitment" variant="primary">
            Book Recruitment Assessment
          </ButtonLink>
        }
      />

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {steps.map((s) => (
            <div key={s.index} className="bg-white border border-[#DCE3EC] p-7">
              <span className="font-mono-data text-xs text-[#B48F45]">{s.index}.</span>
              <h2 className="mt-2 text-xl font-bold text-[#10243A]">{s.title}</h2>
              <p className="mt-2.5 text-sm text-[#3B4E64] leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>

        <div id="cv-services" className="bg-white border border-[#DCE3EC] p-7 sm:p-10 scroll-mt-24">
          <p className="text-xs font-medium text-[#B48F45] mb-2">CV &amp; Career Services</p>
          <h2 className="text-2xl font-bold text-[#10243A]">
            International CV Formatting &amp; Interview Readiness
          </h2>
          <p className="mt-3 text-sm text-[#3B4E64] leading-relaxed max-w-[68ch]">
            Overseas employers reject strong candidates when CVs omit verifiable timelines or
            violate local hiring standards. We align your career file to the destination’s exact
            conventions:
          </p>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#EEF2F6] text-sm">
            <div>
              <h3 className="font-bold text-[#10243A]">Canada, UK, AU &amp; NZ</h3>
              <p className="mt-1.5 text-xs text-[#3B4E64] leading-relaxed">
                Two-page ATS-readable format, occupation-code aligned duties, quantified outcomes,
                and strict removal of photos, age, or marital status.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-[#10243A]">Germany &amp; Europe</h3>
              <p className="mt-1.5 text-xs text-[#3B4E64] leading-relaxed">
                Tabular Lebenslauf / Europass structure with exact month/year continuity,
                qualification recognition notes, and CEFR language levels.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-[#10243A]">Japan &amp; Middle East</h3>
              <p className="mt-1.5 text-xs text-[#3B4E64] leading-relaxed">
                Rirekisho / work history orientation for Japan (JLPT/JFT &amp; SSW exam tracking)
                and attestation-ready trade portfolios for GCC technical roles.
              </p>
            </div>
          </div>
        </div>

        <ComplianceNotice title="Recruitment Licensing Disclosure">
          CareerBridge International coordinates candidate readiness and digital workflows.
          Regulated recruitment, demand letter execution, and BMET emigration clearance are
          performed exclusively by verified RL-licensed partner agencies listed in our{' '}
          <Link to="/partners" className="underline text-[#10243A]">
            Partner Registry
          </Link>
          .
        </ComplianceNotice>
      </section>
    </div>
  );
}

export function ImmigrationServicesPage() {
  return (
    <div>
      <PageBanner
        eyebrow="Services · Immigration Consultancy"
        title="Immigration Consultancy & Scope Boundaries"
        description="Honest pathway research, document checklists, and coordination with jurisdiction-authorized consultants—never unauthorized legal representation or guaranteed approvals."
        actions={
          <ButtonLink to="/consultation?service=immigration" variant="primary">
            Schedule Eligibility Consultation
          </ButtonLink>
        }
      />

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#DCE3EC] p-7">
            <h2 className="text-lg font-bold text-[#10243A]">Permitted General Services</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#3B4E64]">
              <li>— Reviewing published official eligibility criteria for target countries</li>
              <li>— Preparing chronological document, translation, and attestation checklists</li>
              <li>— Guiding credential assessment (ECA / ZAB / NZQA) administrative steps</li>
              <li>— Coordinating formal referrals to regulated partner consultants</li>
            </ul>
          </div>
          <div className="bg-white border border-[#DCE3EC] p-7">
            <h2 className="text-lg font-bold text-[#10243A]">Strictly Regulated Legal Boundaries</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#3B4E64]">
              <li>— <strong>Canada:</strong> Paid representation restricted to CICC-licensed RCICs or Canadian lawyers</li>
              <li>— <strong>Australia:</strong> Paid advice restricted to OMARA-registered agents or Australian lawyers</li>
              <li>— <strong>New Zealand:</strong> Advice restricted to IAA-licensed advisers or exempt lawyers</li>
              <li>— <strong>United Kingdom:</strong> Regulated advice requires IAA/OISC or SRA authorization</li>
            </ul>
          </div>
        </div>

        <div className="bg-white border border-[#DCE3EC] p-7 sm:p-8">
          <h2 className="text-xl font-bold text-[#10243A]">Authorized Consultant Verification</h2>
          <p className="mt-2.5 text-sm text-[#3B4E64] leading-relaxed max-w-[70ch]">
            Before engaging any regulated immigration representative through our platform, we
            publish the practitioner’s full legal name, licence/registration number, and direct
            regulator lookup link so you can verify active good standing independently. No
            fabricated consultant profiles are displayed prior to signed partner onboarding.
          </p>
          <div className="mt-5 flex flex-wrap gap-5 text-xs font-medium text-[#2563EB]">
            <a href="https://college-ic.ca/protecting-the-public/find-an-immigration-consultant" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
              Verify RCIC (Canada CICC) <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a href="https://www.mara.gov.au/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
              Verify Agent (Australia OMARA) <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a href="https://www.iaa.govt.nz/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">
              Verify Adviser (New Zealand IAA) <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <ComplianceNotice title="No Guarantee Disclaimer">
          Immigration authorities retain sole discretion to approve, delay, or refuse any work
          permit or visa application. Past outcomes or general eligibility scores do not guarantee
          approval.
        </ComplianceNotice>
      </section>
    </div>
  );
}

export function WorkPermitPage() {
  return (
    <div>
      <PageBanner
        eyebrow="Official Guidance"
        title="Work Permit & Sponsorship Guidance"
        description="Understand how employer-sponsored work authorizations operate globally, which official documents must exist prior to visa filing, and how to verify authenticity."
        meta={['9 countries referenced', 'Last verified 2026-12-08']}
      />

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="bg-white border border-[#DCE3EC] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="border-b border-[#DCE3EC] bg-[#F5F7FA] text-xs font-semibold text-[#10243A]">
                <th className="py-3.5 px-5">Destination</th>
                <th className="py-3.5 px-5">Primary Work Permit Stream</th>
                <th className="py-3.5 px-5">Competent Authority</th>
                <th className="py-3.5 px-5">Sponsorship</th>
                <th className="py-3.5 px-5 text-right">Official Guide</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6] text-sm">
              {DESTINATION_COUNTRIES.map((c) => {
                const main = c.workPermitStreams[0];
                return (
                  <tr key={c.slug} className="hover:bg-[#F5F7FA]/60">
                    <td className="py-3.5 px-5 font-semibold text-[#10243A]">{c.name}</td>
                    <td className="py-3.5 px-5 text-[#3B4E64]">{main.name}</td>
                    <td className="py-3.5 px-5 text-xs text-[#5C6F85]">{main.authority}</td>
                    <td className="py-3.5 px-5 text-xs text-[#3B4E64]">
                      {main.sponsorshipRequired ? 'Employer required' : 'Stream dependent'}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <Link
                        to={`/countries/${c.slug}`}
                        className="text-xs font-medium text-[#2563EB] hover:underline whitespace-nowrap"
                      >
                        Full checklist →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="bg-white border border-[#DCE3EC] p-7 sm:p-8">
          <h2 className="text-xl font-bold text-[#10243A]">Universal Pre-Application Checklist</h2>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-[#3B4E64]">
            {[
              'Machine-readable passport with at least 12–18 months remaining validity',
              'Consistent full name and date of birth across NID, academic, and passport files',
              'Signed written employment contract showing basic pay, hours, and allowances',
              'Government sponsorship reference (LMIA, CoS, COE, Job Check, or Qiwa)',
              'Academic degrees, transcripts, and MOFA / Embassy attestations where required',
              'Employment reference letters on letterhead with verifiable HR contact',
              'Valid language test certificate (IELTS, PTE, OET, Goethe, JLPT/JFT)',
              'Police clearance certificate and authorized panel medical exam (when requested)',
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5">
                <span className="text-[#B48F45]">—</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <ComplianceNotice title="Work Permit Disclaimer">
          A job offer alone does not authorize entry or employment. Do not travel on a visit or
          tourist visa with the expectation of converting illegally to employment. Always confirm
          statutory fees and rules on the destination government’s official website.
        </ComplianceNotice>
      </section>
    </div>
  );
}

export function HowItWorksPage() {
  return (
    <div>
      <PageBanner
        eyebrow="Process & Transparency"
        title="How CareerBridge International Works"
        description="A realistic, milestone-based journey designed to eliminate hidden fees, unverified intermediaries, and undocumented promises."
      />

      <section className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        {HOW_IT_WORKS_STEPS.map((item) => (
          <div
            key={item.step}
            className="bg-white border border-[#DCE3EC] p-7 flex flex-col sm:flex-row gap-6"
          >
            <div className="sm:w-28 shrink-0">
              <p className="font-mono-data text-2xl font-medium text-[#2563EB]">{item.step}</p>
              <p className="text-xs text-[#5C6F85] mt-1">{item.duration}</p>
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#10243A]">{item.title}</h2>
              <p className="mt-2 text-sm text-[#3B4E64] leading-relaxed">{item.description}</p>
            </div>
          </div>
        ))}

        <div className="pt-6 flex flex-wrap gap-3">
          <ButtonLink to="/register" variant="navy" size="lg">
            Create Candidate Account
            <ArrowRight className="w-4 h-4" />
          </ButtonLink>
          <ButtonLink to="/consultation" variant="primary" size="lg">
            Book Initial Consultation
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}

export function PartnersPage() {
  const { isAdmin } = useAuth();
  const [partners, setPartners] = useState<RecruitingPartner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    listVerifiedPartners(50)
      .then((list) => {
        if (active) setPartners(list);
      })
      .catch(() => {
        // Handled cleanly
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <PageBanner
        eyebrow="Licensed Partner Registry"
        title="Verified Recruiting Agency Partners"
        description="Regulated recruitment activities in Bangladesh are carried out exclusively through BMET-registered partner agencies holding active Recruiting Licences (RL)."
        meta={[`${partners.length} verified active partners`, 'Independent RL verification']}
      />

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        {loading ? (
          <CardSkeletonGrid count={3} />
        ) : partners.length === 0 ? (
          <EmptyState
            meta="Strict Compliance · No Fake RL Badges"
            title="Verified partner registry is ready for onboarded RL agencies"
            description="We never publish placeholder licence numbers or unverified logos. Once an agency partner completes our legal agreement and active RL-status verification against official BMET records, its legal name, RL number, validity date, and authorized activities appear here."
            actions={
              <>
                <ButtonLink to="/contact" variant="outline">
                  Apply as a Licensed RL Partner
                </ButtonLink>
                {isAdmin && (
                  <ButtonLink to="/admin/partners" variant="navy">
                    Admin: Register Verified Partner
                  </ButtonLink>
                )}
              </>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {partners.map((p) => (
              <div key={p.id} className="bg-white border border-[#DCE3EC] p-7 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono-data text-xs font-medium text-[#B48F45]">
                      {p.rlLicenceNumber}
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-[#10243A]">{p.legalName}</h2>
                  </div>
                  <StatusText status={p.licenceStatus} />
                </div>
                <MetaLine
                  items={[
                    p.officeCity,
                    `Valid until ${p.validUntil}`,
                    `Verified ${p.lastVerifiedDate}`,
                  ]}
                />
                <div className="pt-3 border-t border-[#EEF2F6]">
                  <p className="text-xs font-semibold text-[#10243A] mb-1.5">
                    Authorized Activities
                  </p>
                  <p className="text-xs text-[#3B4E64] leading-relaxed">
                    {p.authorizedActivities.join(' · ')}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#EEF2F6] flex items-center justify-between text-xs text-[#5C6F85]">
                  <span>Source: {p.verificationSource}</span>
                  {p.verificationUrl && (
                    <a
                      href={p.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#2563EB] hover:underline inline-flex items-center gap-1"
                    >
                      Verify source <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="bg-white border border-[#DCE3EC] p-7 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div>
            <div className="flex items-center gap-2 font-bold text-[#10243A]">
              <ShieldCheck className="w-4 h-4 text-[#B48F45]" />
              1. Active RL Verification
            </div>
            <p className="mt-2 text-xs text-[#3B4E64] leading-relaxed">
              Every partner’s RL number is cross-checked against BMET records prior to onboarding
              and monitored for expiry dates.
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 font-bold text-[#10243A]">
              <ShieldCheck className="w-4 h-4 text-[#B48F45]" />
              2. Written Mandate Scope
            </div>
            <p className="mt-2 text-xs text-[#3B4E64] leading-relaxed">
              Only activities explicitly authorized under a countersigned partner agreement and
              applicable law may be listed.
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 font-bold text-[#10243A]">
              <ShieldCheck className="w-4 h-4 text-[#B48F45]" />
              3. Receipt &amp; Fee Controls
            </div>
            <p className="mt-2 text-xs text-[#3B4E64] leading-relaxed">
              Partners must honour statutory cost caps, employer-paid sponsorship rules, and issue
              numbered official receipts for all permitted payments.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export function SuccessStoriesPage() {
  const [stories, setStories] = useState<SuccessStory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    listPublishedStories(24)
      .then((list) => {
        if (active) setStories(list);
      })
      .catch(() => {
        // Ignore gracefully
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <PageBanner
        eyebrow="Verified Outcomes"
        title="Candidate Success Stories"
        description="Every story published here reflects a real, verified outcome shared with explicit written candidate consent. Zero fabricated reviews or stock avatars."
        meta={[`${stories.length} published verified records`]}
      />

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        {loading ? (
          <CardSkeletonGrid count={3} />
        ) : stories.length === 0 ? (
          <EmptyState
            meta="Consent-Verified Ledger · 0 Published Stories"
            title="No candidate testimonials have been published yet"
            description="In compliance with our anti-fabrication standard, we publish testimonials only after a verified placement is completed and the candidate grants written publication consent specifying name/initials, role, country, responsible RL partner, and publication date."
            actions={
              <>
                <ButtonLink to="/consultation" variant="primary">
                  Start Your Journey
                </ButtonLink>
                <ButtonLink to="/anti-fraud-policy" variant="outline">
                  Read Anti-Fraud Policy
                </ButtonLink>
              </>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stories.map((s) => (
              <article key={s.id} className="bg-white border border-[#DCE3EC] p-7 flex flex-col justify-between">
                <div>
                  <MetaLine items={[s.countryName, s.partnerRlNumber]} />
                  <blockquote className="mt-4 text-sm text-[#10243A] leading-relaxed">
                    &ldquo;{s.outcomeSummary}&rdquo;
                  </blockquote>
                </div>
                <div className="mt-6 pt-4 border-t border-[#EEF2F6]">
                  <p className="text-sm font-bold text-[#10243A]">{s.candidateInitialsOrName}</p>
                  <p className="text-xs text-[#3B4E64]">{s.rolePlaced}</p>
                  <p className="mt-1 text-[11px] font-mono-data text-[#5C6F85]">
                    Consent {s.verifiedConsentDate} · Published {s.publishedDate}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function PricingPage() {
  return (
    <div>
      <PageBanner
        eyebrow="Transparent Fee Schedule"
        title="Pricing & Service Fees"
        description="Clear separation between advisory career services, third-party government charges, and regulated recruitment costs governed by law."
        meta={['Written quote before payment', 'Official receipts required']}
      />

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="grid grid-cols-1 gap-6">
          {PRICING_CATALOGUE.map((item) => (
            <div key={item.id} className="bg-white border border-[#DCE3EC] p-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4 space-y-2">
                <p className="text-xs font-medium text-[#B48F45]">{item.category}</p>
                <h2 className="text-xl font-bold text-[#10243A]">{item.name}</h2>
                <p className="text-xs text-[#5C6F85]">{item.targetAudience}</p>
                <p className="pt-2 text-xs font-mono-data font-medium text-[#10243A]">
                  {item.feeStructure}
                </p>
              </div>
              <div className="lg:col-span-4">
                <h3 className="text-xs font-semibold text-[#10243A] mb-2">Included</h3>
                <ul className="space-y-1.5 text-xs text-[#3B4E64]">
                  {item.inclusions.map((inc) => (
                    <li key={inc} className="flex items-start gap-2">
                      <span className="text-[#15803D]">+</span>
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lg:col-span-4 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="text-xs font-semibold text-[#10243A] mb-2">Excluded / Notes</h3>
                  <ul className="space-y-1.5 text-xs text-[#5C6F85]">
                    {item.exclusions.map((exc) => (
                      <li key={exc} className="flex items-start gap-2">
                        <span>—</span>
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-[11px] text-[#3B4E64]">
                    <strong>Refund terms:</strong> {item.refundNote}
                  </p>
                </div>
                <div>
                  <ButtonLink
                    to={item.id === 'employer-hiring' ? '/employers' : '/consultation'}
                    variant="outline"
                    size="sm"
                  >
                    Request Written Quote
                  </ButtonLink>
                </div>
              </div>
            </div>
          ))}
        </div>

        <ComplianceNotice title="Payment Conditions & Prohibited Fees">
          No service fee is payable until you review and accept a written scope document. Employer
          sponsorship fees (such as Canadian LMIA processing fees or UK Immigration Skills Charges)
          are never charged to candidates. Review our full{' '}
          <Link to="/refund-policy" className="underline text-[#10243A]">
            Refund Policy
          </Link>{' '}
          prior to making any payment.
        </ComplianceNotice>
      </section>
    </div>
  );
}
