import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Lock,
  MapPin,
  Search,
} from 'lucide-react';
import { DESTINATION_COUNTRIES } from '../../data/countries';
import { FAQ_ITEMS, RESOURCE_ARTICLES } from '../../data/publicContent';
import {
  createConsultationBooking,
  createContactInquiry,
  createEmployerProposal,
  lookupOwnApplicationByRef,
} from '../../services/repository';
import { isValidEmail, isValidPhone, VALIDATION_PATTERNS } from '../../lib/validation';
import { useAuth } from '../../context/AuthContext';
import type { ConsultationBooking, JobApplication } from '../../types/domain';
import {
  Button,
  ButtonLink,
  ComplianceNotice,
  EmptyState,
  FormField,
  MetaLine,
  PageBanner,
  Pagination,
  SelectInput,
  StatusText,
  TextareaInput,
  TextInput,
} from '../../components/ui/DesignSystem';

/* ----------------------------------------------------------------------------
 * /employers — Employer Solutions & Proposal Form
 * -------------------------------------------------------------------------- */
export function EmployersPage() {
  const [companyName, setCompanyName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [country, setCountry] = useState('Canada');
  const [contactName, setContactName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [rolesNeeded, setRolesNeeded] = useState('');
  const [estimatedHeadcount, setEstimatedHeadcount] = useState('5');
  const [targetStartMonth, setTargetStartMonth] = useState('2027-03');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!companyName.trim() || !registrationNumber.trim() || !contactName.trim() || !rolesNeeded.trim()) {
      setError('Please complete all required company and hiring fields.');
      return;
    }
    if (!isValidEmail(workEmail)) {
      setError('Please provide a valid corporate email address.');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Please enter a valid contact phone number including country code.');
      return;
    }
    setSubmitting(true);
    try {
      const id = await createEmployerProposal({
        companyName,
        registrationNumber,
        country,
        contactName,
        workEmail,
        phone,
        rolesNeeded,
        estimatedHeadcount: Number(estimatedHeadcount) || 1,
        targetStartMonth,
        notes,
      });
      setSubmittedId(id);
    } catch {
      setError('Could not submit proposal right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageBanner
        eyebrow="Employer Solutions"
        title="Hire pre-screened international talent through compliant pipelines"
        description="Structured sourcing, credential verification, interview coordination, and Bangladesh RL-partner deployment designed for verified overseas employers."
        actions={
          <ButtonLink to="/register?type=employer" variant="outline-light">
            Register Employer Account
          </ButtonLink>
        }
      />

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#DCE3EC] p-7 space-y-4">
            <h2 className="text-xl font-bold text-[#10243A]">Employer Verification Standard</h2>
            <p className="text-sm text-[#3B4E64] leading-relaxed">
              Every overseas employer must complete corporate verification before jobs can be
              published publicly. All employer-created jobs remain in a protected approval queue
              until reviewed by Admin.
            </p>
            <ol className="space-y-3 text-sm text-[#3B4E64] pt-2">
              <li>
                <span className="font-mono-data text-xs text-[#B48F45] mr-2">01.</span>
                Submit company registration &amp; hiring proposal
              </li>
              <li>
                <span className="font-mono-data text-xs text-[#B48F45] mr-2">02.</span>
                Corporate licence &amp; sponsor status verification
              </li>
              <li>
                <span className="font-mono-data text-xs text-[#B48F45] mr-2">03.</span>
                RL-licensed Bangladesh partner demand alignment
              </li>
              <li>
                <span className="font-mono-data text-xs text-[#B48F45] mr-2">04.</span>
                Admin job approval, candidate screening &amp; interviews
              </li>
            </ol>
          </div>

          <ComplianceNotice title="Employer-Paid Sponsorship Rules">
            Employers agree to comply with destination labour laws, statutory minimum wages, and
            zero-fee rules where sponsorship costs (e.g., Canadian LMIA or UK Immigration Skills
            Charge) may not be passed to workers.
          </ComplianceNotice>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#DCE3EC] p-7 sm:p-9">
          <h2 className="text-2xl font-bold text-[#10243A]">Submit a Recruitment Proposal</h2>
          <p className="mt-1.5 text-sm text-[#5C6F85]">
            Records are stored securely and accessible only to authorized verification officers.
          </p>

          {submittedId ? (
            <div className="mt-6 bg-[#F0FDF4] border border-[#BBF7D0] p-6 space-y-2">
              <div className="flex items-center gap-2 text-[#15803D] font-bold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                Proposal Received
              </div>
              <p className="text-sm text-[#3B4E64]">
                Submission ID:{' '}
                <span className="font-mono-data font-medium text-[#10243A]">{submittedId}</span>.
                Our compliance team will review your corporate registration details before enabling
                employer requisition publishing.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField id="emp-company" label="Legal Company Name" required>
                  <TextInput
                    id="emp-company"
                    required
                    maxLength={160}
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Exact registered legal entity"
                  />
                </FormField>
                <FormField id="emp-reg" label="Business Registration / Licence No." required>
                  <TextInput
                    id="emp-reg"
                    required
                    maxLength={80}
                    value={registrationNumber}
                    onChange={(e) => setRegistrationNumber(e.target.value)}
                    placeholder="e.g. Company House / BN / CR No."
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField id="emp-country" label="Operating Country" required>
                  <SelectInput
                    id="emp-country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  >
                    {DESTINATION_COUNTRIES.map((c) => (
                      <option key={c.slug} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                    <option value="Other">Other Destination</option>
                  </SelectInput>
                </FormField>
                <FormField id="emp-contact" label="Authorized Contact Person" required>
                  <TextInput
                    id="emp-contact"
                    required
                    maxLength={120}
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Full name & title"
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField id="emp-email" label="Corporate Work Email" required>
                  <TextInput
                    id="emp-email"
                    type="email"
                    required
                    maxLength={180}
                    value={workEmail}
                    onChange={(e) => setWorkEmail(e.target.value)}
                    placeholder="hr@company.example"
                  />
                </FormField>
                <FormField id="emp-phone" label="Phone (with country code)" required>
                  <TextInput
                    id="emp-phone"
                    required
                    maxLength={32}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 416 555 0100"
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField id="emp-headcount" label="Estimated Headcount" required>
                  <TextInput
                    id="emp-headcount"
                    type="number"
                    min={1}
                    max={5000}
                    required
                    value={estimatedHeadcount}
                    onChange={(e) => setEstimatedHeadcount(e.target.value)}
                  />
                </FormField>
                <FormField id="emp-month" label="Target Start Month" required>
                  <TextInput
                    id="emp-month"
                    type="month"
                    required
                    value={targetStartMonth}
                    onChange={(e) => setTargetStartMonth(e.target.value)}
                  />
                </FormField>
              </div>

              <FormField id="emp-roles" label="Target Roles & Key Skills" required>
                <TextareaInput
                  id="emp-roles"
                  required
                  maxLength={500}
                  value={rolesNeeded}
                  onChange={(e) => setRolesNeeded(e.target.value)}
                  placeholder="Describe occupation titles, certifications, language level, and visa sponsorship status..."
                />
              </FormField>

              <FormField id="emp-notes" label="Additional Compliance Notes (optional)">
                <TextareaInput
                  id="emp-notes"
                  maxLength={2000}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Accommodation provisions, collective agreements, or existing sponsor licence details..."
                />
              </FormField>

              {error && (
                <p className="text-xs text-[#B91C1C]" role="alert">
                  {error}
                </p>
              )}

              <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                {submitting ? 'Submitting Proposal…' : 'Submit Recruitment Proposal'}
              </Button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * /consultation — Book Advisory Consultation
 * -------------------------------------------------------------------------- */
export function ConsultationPage() {
  const [searchParams] = useSearchParams();
  const { user, profile } = useAuth();

  const [fullName, setFullName] = useState(profile?.displayName || user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [countrySlug, setCountrySlug] = useState(searchParams.get('country') || 'canada');
  const [serviceType, setServiceType] = useState<ConsultationBooking['serviceType']>(
    (searchParams.get('service') as ConsultationBooking['serviceType']) || 'recruitment',
  );
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  });
  const [preferredTime, setPreferredTime] = useState('11:00 BST');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!fullName.trim() || !message.trim()) {
      setError('Please enter your full name and a brief description of your inquiry.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please provide a valid email address.');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (!VALIDATION_PATTERNS.dateIso.test(preferredDate)) {
      setError('Please select a valid date.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createConsultationBooking({
        userUid: user?.uid,
        fullName,
        email,
        phone,
        countrySlug,
        serviceType,
        preferredDate,
        preferredTime,
        message,
      });
      setConfirmedRef(res.referenceCode);
    } catch {
      setError('Unable to book your consultation right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageBanner
        eyebrow="Advisory Booking"
        title="Book a Consultation"
        description="Schedule a structured 1-on-1 session to review your target corridor, qualification readiness, language requirements, and official process timeline."
        meta={['Sunday – Thursday · 09:30 – 18:00 BST', 'Instant booking reference']}
      />

      <section className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white border border-[#DCE3EC] p-7 sm:p-9">
          {confirmedRef ? (
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#15803D]">
                <CheckCircle2 className="w-5 h-5" />
                Appointment Request Confirmed
              </div>
              <h2 className="text-2xl font-bold text-[#10243A]">
                Reference: <span className="font-mono-data">{confirmedRef}</span>
              </h2>
              <p className="text-sm text-[#3B4E64] leading-relaxed">
                Your consultation request for <strong>{preferredDate}</strong> at{' '}
                <strong>{preferredTime}</strong> has been logged securely in Firestore. Save your
                reference number for follow-up.
              </p>
              <div className="pt-3 flex flex-wrap gap-3">
                {user ? (
                  <ButtonLink to="/candidate/appointments" variant="navy">
                    View in My Appointments
                  </ButtonLink>
                ) : (
                  <ButtonLink to="/login" variant="navy">
                    Sign In to Manage Bookings
                  </ButtonLink>
                )}
                <Button variant="outline" onClick={() => setConfirmedRef(null)}>
                  Book Another Session
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <h2 className="text-xl font-bold text-[#10243A]">Appointment Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField id="con-name" label="Full Name" required>
                  <TextInput
                    id="con-name"
                    required
                    maxLength={120}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="As shown on your passport"
                  />
                </FormField>
                <FormField id="con-email" label="Email Address" required>
                  <TextInput
                    id="con-email"
                    type="email"
                    required
                    maxLength={180}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField id="con-phone" label="Phone / WhatsApp Number" required>
                  <TextInput
                    id="con-phone"
                    required
                    maxLength={32}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                  />
                </FormField>
                <FormField id="con-country" label="Target Destination Country" required>
                  <SelectInput
                    id="con-country"
                    value={countrySlug}
                    onChange={(e) => setCountrySlug(e.target.value)}
                  >
                    {DESTINATION_COUNTRIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                    <option value="undecided">Undecided / Comparing Options</option>
                  </SelectInput>
                </FormField>
              </div>

              <FormField id="con-service" label="Service Type" required>
                <SelectInput
                  id="con-service"
                  value={serviceType}
                  onChange={(e) =>
                    setServiceType(e.target.value as ConsultationBooking['serviceType'])
                  }
                >
                  <option value="recruitment">International Recruitment Guidance</option>
                  <option value="immigration">Immigration Pathway Consultancy</option>
                  <option value="work_permit">Work Permit &amp; Sponsorship Check</option>
                  <option value="cv_career">CV &amp; Interview Readiness</option>
                  <option value="employer_hiring">Employer Hiring Inquiry</option>
                </SelectInput>
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField id="con-date" label="Preferred Date" required>
                  <TextInput
                    id="con-date"
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                  />
                </FormField>
                <FormField id="con-time" label="Preferred Time Slot (BST)" required>
                  <SelectInput
                    id="con-time"
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                  >
                    <option value="10:00 BST">10:00 – 10:45 BST</option>
                    <option value="11:00 BST">11:00 – 11:45 BST</option>
                    <option value="14:00 BST">14:00 – 14:45 BST</option>
                    <option value="15:30 BST">15:30 – 16:15 BST</option>
                    <option value="17:00 BST">17:00 – 17:45 BST</option>
                  </SelectInput>
                </FormField>
              </div>

              <FormField
                id="con-message"
                label="Background & Key Questions"
                required
                hint="Include education, current occupation, years of experience, and language test scores if available. Do not paste passport numbers here."
              >
                <TextareaInput
                  id="con-message"
                  required
                  maxLength={2000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Example: BSc in Nursing, 3 years ICU experience in Dhaka, IELTS 6.5 overall..."
                />
              </FormField>

              {error && (
                <p className="text-xs text-[#B91C1C]" role="alert">
                  {error}
                </p>
              )}

              <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                {submitting ? 'Confirming Request…' : 'Confirm Consultation Request'}
              </Button>
            </form>
          )}
        </div>

        <aside className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#DCE3EC] p-6 space-y-3">
            <h3 className="text-sm font-bold text-[#10243A]">What to expect</h3>
            <ul className="space-y-2.5 text-xs sm:text-[13px] text-[#3B4E64] leading-relaxed">
              <li>— Honest review against published official destination criteria</li>
              <li>— Document readiness &amp; attestation sequence overview</li>
              <li>— Written fee quote before any paid follow-on engagement</li>
              <li>— Clear referral to authorized consultants when regulated advice applies</li>
            </ul>
          </div>
          <ComplianceNotice title="Privacy Protection">
            Do not include full passport numbers, NID copies, or bank details in the initial
            booking note. Signed-in candidates track bookings privately inside{' '}
            <Link to="/candidate/appointments" className="underline text-[#10243A]">
              /candidate/appointments
            </Link>
            .
          </ComplianceNotice>
        </aside>
      </section>
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * /resources & /resources/:slug — Blog & Career Guides
 * -------------------------------------------------------------------------- */
const ARTICLE_CATEGORIES = [
  'All',
  'Compliance & Safety',
  'Work Permits',
  'Career Preparation',
] as const;

export function ResourcesPage() {
  const [searchParams] = useSearchParams();
  const [category, setCategory] = useState<string>(searchParams.get('category') || 'All');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 6;

  const filtered = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return RESOURCE_ARTICLES.filter((a) => {
      if (category !== 'All' && a.category !== category) return false;
      if (kw && !`${a.title} ${a.excerpt} ${a.category}`.toLowerCase().includes(kw)) return false;
      return true;
    });
  }, [category, q]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const items = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div>
      <PageBanner
        eyebrow="Resources & Guides"
        title="Official-Reference Briefs & Career Guides"
        description="Practical handbooks on RL licence verification, employer-sponsored work permits, international CV standards, and document preparation."
        meta={[`${RESOURCE_ARTICLES.length} published guides`, 'Primary government citations']}
      />

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="inline-flex flex-wrap gap-1 p-1 bg-white border border-[#DCE3EC]">
            {ARTICLE_CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCategory(c);
                  setPage(1);
                }}
                className={`px-3.5 py-2 text-xs font-medium rounded-[3px] cursor-pointer transition-colors ${
                  category === c
                    ? 'bg-[#10243A] text-white'
                    : 'text-[#3B4E64] hover:text-[#10243A] hover:bg-[#F5F7FA]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="w-full md:w-72 relative">
            <Search className="w-4 h-4 text-[#5C6F85] absolute left-3 top-1/2 -translate-y-1/2" />
            <TextInput
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search articles..."
              className="pl-9"
              aria-label="Search articles"
            />
          </div>
        </div>

        {items.length === 0 ? (
          <EmptyState
            title="No articles match your search"
            description="Reset the category or search keyword to view all published career guides."
            actions={
              <Button
                variant="outline"
                onClick={() => {
                  setCategory('All');
                  setQ('');
                }}
              >
                Reset filters
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {items.map((article) => (
              <Link
                key={article.slug}
                to={`/resources/${article.slug}`}
                className="group bg-white border border-[#DCE3EC] hover:border-[#10243A] p-7 flex flex-col justify-between transition-colors"
              >
                <div>
                  <MetaLine
                    items={[
                      article.featured ? 'Featured' : null,
                      article.category,
                      `${article.readMinutes} min read`,
                    ]}
                  />
                  <h2 className="mt-3 text-xl font-bold text-[#10243A] group-hover:text-[#2563EB] transition-colors leading-snug">
                    {article.title}
                  </h2>
                  <p className="mt-2.5 text-sm text-[#3B4E64] leading-relaxed">{article.excerpt}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#EEF2F6] flex items-center justify-between text-xs text-[#5C6F85]">
                  <span className="font-mono-data">Updated {article.updatedDate}</span>
                  <span className="font-medium text-[#10243A] group-hover:text-[#2563EB] inline-flex items-center gap-1">
                    Read guide <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </section>
    </div>
  );
}

export function ResourceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const article = RESOURCE_ARTICLES.find((a) => a.slug === slug);

  if (!article) {
    return (
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <EmptyState
          title="Article not found"
          description="This guide may have moved. Browse all published official-reference resources."
          actions={
            <ButtonLink to="/resources" variant="navy">
              <ArrowLeft className="w-4 h-4" />
              Back to Resources
            </ButtonLink>
          }
        />
      </div>
    );
  }

  const related = RESOURCE_ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 2);

  return (
    <article>
      <section className="bg-[#10243A] text-white border-b border-white/10">
        <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <Link
            to="/resources"
            className="inline-flex items-center gap-1.5 text-xs text-white/75 hover:text-white mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All resources
          </Link>
          <MetaLine
            inverted
            items={[
              article.category,
              `${article.readMinutes} min read`,
              `Published ${article.publishedDate}`,
              `Updated ${article.updatedDate}`,
            ]}
          />
          <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-white leading-tight">
            {article.title}
          </h1>
          <p className="mt-4 text-xs text-white/75">
            By {article.author} · {article.authorRole}
          </p>
        </div>
      </section>

      <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="bg-white border border-[#DCE3EC] p-7 sm:p-10 space-y-8">
          <p className="text-base text-[#10243A] font-medium leading-relaxed">{article.excerpt}</p>
          {article.sections.map((sec) => (
            <section key={sec.heading} className="space-y-3">
              <h2 className="text-xl font-bold text-[#10243A]">{sec.heading}</h2>
              {sec.paragraphs.map((p, i) => (
                <p key={i} className="text-[15px] text-[#3B4E64] leading-[1.7]">
                  {p}
                </p>
              ))}
              {sec.bullets && (
                <ul className="space-y-2.5 pt-1 text-[15px] text-[#3B4E64] leading-relaxed">
                  {sec.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-[#B48F45] mt-0.5">—</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <div className="pt-6 border-t border-[#DCE3EC]">
            <h3 className="text-sm font-bold text-[#10243A] mb-3">Official References</h3>
            <ul className="space-y-2 text-sm">
              {article.officialReferences.map((ref) => (
                <li key={ref.url}>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#2563EB] hover:underline inline-flex items-center gap-1"
                  >
                    {ref.label}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {related.map((r) => (
            <Link
              key={r.slug}
              to={`/resources/${r.slug}`}
              className="bg-white border border-[#DCE3EC] hover:border-[#10243A] p-6 transition-colors"
            >
              <MetaLine items={[r.category, `${r.readMinutes} min read`]} />
              <h3 className="mt-2 text-base font-bold text-[#10243A]">{r.title}</h3>
            </Link>
          ))}
        </div>

        <div className="bg-[#10243A] text-white p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold">Have a question about your eligibility?</h3>
            <p className="text-xs sm:text-sm text-white/75 mt-1">
              Book a structured advisory consultation with our team.
            </p>
          </div>
          <ButtonLink to="/consultation" variant="primary">
            Book Consultation
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}

/* ----------------------------------------------------------------------------
 * /faq — Searchable FAQ
 * -------------------------------------------------------------------------- */
const FAQ_CATS = ['All', 'Recruitment', 'Jobs', 'Documents', 'Payments', 'Immigration'] as const;

export function FaqPage() {
  const [cat, setCat] = useState<(typeof FAQ_CATS)[number]>('All');
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const visible = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (cat !== 'All' && item.category !== cat) return false;
      if (kw && !`${item.question} ${item.answer}`.toLowerCase().includes(kw)) return false;
      return true;
    });
  }, [cat, q]);

  return (
    <div>
      <PageBanner
        eyebrow="Help & Compliance"
        title="Frequently Asked Questions"
        description="Search clear answers covering RL-partner licensing, job verification, private document handling, fee transparency, and immigration boundaries."
      />

      <section className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="inline-flex flex-wrap gap-1 p-1 bg-white border border-[#DCE3EC]">
            {FAQ_CATS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`px-3 py-2 text-xs font-medium rounded-[3px] cursor-pointer transition-colors ${
                  cat === c
                    ? 'bg-[#10243A] text-white'
                    : 'text-[#3B4E64] hover:text-[#10243A] hover:bg-[#F5F7FA]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="w-full md:w-64 relative">
            <Search className="w-4 h-4 text-[#5C6F85] absolute left-3 top-1/2 -translate-y-1/2" />
            <TextInput
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search questions..."
              className="pl-9"
              aria-label="Search FAQs"
            />
          </div>
        </div>

        <div className="bg-white border border-[#DCE3EC] divide-y divide-[#DCE3EC]">
          {visible.length === 0 ? (
            <div className="p-8 text-sm text-[#5C6F85]">
              No questions matched your filter. Try another keyword or{' '}
              <Link to="/contact" className="text-[#2563EB] underline">
                contact our team
              </Link>
              .
            </div>
          ) : (
            visible.map((item) => {
              const open = openId === item.id;
              return (
                <div key={item.id} className="px-6">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? null : item.id)}
                    className="w-full py-5 text-left flex items-start justify-between gap-6 cursor-pointer"
                  >
                    <div>
                      <span className="block text-[11px] font-medium text-[#B48F45] mb-1">
                        {item.category}
                      </span>
                      <span className="text-[15px] font-semibold text-[#10243A]">
                        {item.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#5C6F85] shrink-0 mt-2 transition-transform ${
                        open ? 'rotate-180 text-[#2563EB]' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="pb-5 pr-8 text-sm text-[#3B4E64] leading-relaxed">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * /contact — Contact Us
 * -------------------------------------------------------------------------- */
export function ContactPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!fullName.trim() || !subject.trim() || !message.trim()) {
      setError('Please complete all required fields.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please provide a valid email address.');
      return;
    }
    if (phone.trim() && !isValidPhone(phone)) {
      setError('Please enter a valid phone number.');
      return;
    }
    setSubmitting(true);
    try {
      await createContactInquiry({ fullName, email, phone, subject, message });
      setSent(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch {
      setError('Unable to send message right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageBanner
        eyebrow="Contact"
        title="Get in Touch With CareerBridge"
        description="Reach our advisory, partner verification, employer onboarding, or anti-fraud compliance desk."
      />

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#DCE3EC] p-7 space-y-4">
            <h2 className="text-lg font-bold text-[#10243A]">Office &amp; Official Channels</h2>
            <dl className="divide-y divide-[#EEF2F6] text-xs sm:text-[13px]">
              <div className="py-3">
                <dt className="text-[#5C6F85]">Primary Location</dt>
                <dd className="text-[#10243A] font-medium mt-0.5">
                  Dhaka, Bangladesh (Exact street address published upon finalized office
                  registration)
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-[#5C6F85]">Official Email</dt>
                <dd className="font-mono-data text-[#10243A] mt-0.5">
                  advisory@careerbridge-intl.example
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-[#5C6F85]">Phone Line</dt>
                <dd className="text-[#10243A] mt-0.5">
                  Verified helpline published at launch via System Settings (no fake phone shown)
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-[#5C6F85]">Working Hours</dt>
                <dd className="text-[#10243A] mt-0.5">
                  Sunday – Thursday, 09:30 – 18:00 BST (UTC+6)
                </dd>
              </div>
            </dl>
          </div>

          {/* Crisp Architectural Map Card (Dhaka coordinates, no fragile third-party tiles) */}
          <div className="bg-[#10243A] text-white border border-[#10243A] p-6 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono-data text-[#D6B36A]">
              <span>DHAKA · BANGLADESH</span>
              <span>23.7925° N, 90.4078° E</span>
            </div>
            <svg
              viewBox="0 0 400 180"
              className="w-full h-auto border border-white/10 bg-[#0D1E31]"
              aria-label="Schematic location marker for Dhaka, Bangladesh"
            >
              <g stroke="rgba(255,255,255,0.09)" strokeWidth="1">
                <line x1="0" y1="36" x2="400" y2="36" />
                <line x1="0" y1="72" x2="400" y2="72" />
                <line x1="0" y1="108" x2="400" y2="108" />
                <line x1="0" y1="144" x2="400" y2="144" />
                <line x1="80" y1="0" x2="80" y2="180" />
                <line x1="160" y1="0" x2="160" y2="180" />
                <line x1="240" y1="0" x2="240" y2="180" />
                <line x1="320" y1="0" x2="320" y2="180" />
              </g>
              <path
                d="M20 140 Q130 110 210 92 T385 45"
                stroke="#D6B36A"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                fill="none"
                strokeDasharray="4 4"
              />
              <circle cx="205" cy="92" r="18" fill="#2563EB" fillOpacity="0.22" />
              <circle cx="205" cy="92" r="6" fill="#D6B36A" />
              <text x="220" y="96" fill="#FFFFFF" fontSize="11" fontFamily="monospace">
                Dhaka Hub
              </text>
            </svg>
            <div className="flex items-center justify-between text-xs text-white/75">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#D6B36A]" />
                Dhaka Commercial District
              </span>
              <a
                href="https://www.openstreetmap.org/?mlat=23.7925&mlon=90.4078#map=13/23.7925/90.4078"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D6B36A] hover:underline inline-flex items-center gap-1"
              >
                Open map <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#DCE3EC] p-7 sm:p-9">
          <h2 className="text-2xl font-bold text-[#10243A]">Send a Message</h2>
          <p className="mt-1.5 text-sm text-[#5C6F85]">
            Messages are encrypted in transit and stored privately for Admin response.
          </p>

          {sent ? (
            <div className="mt-6 bg-[#F0FDF4] border border-[#BBF7D0] p-6 space-y-3">
              <p className="text-sm font-semibold text-[#15803D] inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Inquiry Submitted
              </p>
              <p className="text-sm text-[#3B4E64]">
                Thank you. Your inquiry has been logged securely for review during working hours.
              </p>
              <Button variant="outline" size="sm" onClick={() => setSent(false)}>
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField id="ct-name" label="Full Name" required>
                  <TextInput
                    id="ct-name"
                    required
                    maxLength={120}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </FormField>
                <FormField id="ct-email" label="Email Address" required>
                  <TextInput
                    id="ct-email"
                    type="email"
                    required
                    maxLength={180}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </FormField>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField id="ct-phone" label="Phone (optional)">
                  <TextInput
                    id="ct-phone"
                    maxLength={32}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </FormField>
                <FormField id="ct-subject" label="Subject" required>
                  <TextInput
                    id="ct-subject"
                    required
                    maxLength={160}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. RL Partner Inquiry / Anti-Fraud Report"
                  />
                </FormField>
              </div>
              <FormField id="ct-msg" label="Message" required>
                <TextareaInput
                  id="ct-msg"
                  required
                  maxLength={2000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </FormField>
              {error && (
                <p className="text-xs text-[#B91C1C]" role="alert">
                  {error}
                </p>
              )}
              <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                {submitting ? 'Sending…' : 'Send Message'}
              </Button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * /track-application — Privacy-Preserving Authenticated Lookup (No Public PII)
 * -------------------------------------------------------------------------- */
export function TrackApplicationPage() {
  const { user, authReady } = useAuth();
  const [refCode, setRefCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<JobApplication | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    const cleaned = refCode.trim().toUpperCase();
    if (!VALIDATION_PATTERNS.refCode.test(cleaned)) {
      setError('Enter a valid reference code formatted like CB-APPXXXXXX.');
      return;
    }
    setLoading(true);
    try {
      const found = await lookupOwnApplicationByRef(user.uid, cleaned);
      setResult(found);
    } catch {
      setError('Unable to check application status right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageBanner
        eyebrow="Security-First Tracking"
        title="Track Your Application"
        description="To protect candidate privacy, personal application records and passport/document statuses are never exposed publicly without verified sign-in."
      />

      <section className="max-w-[780px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        {!authReady ? (
          <div className="bg-white border border-[#DCE3EC] p-8 text-sm text-[#5C6F85]">
            Checking authentication status…
          </div>
        ) : !user ? (
          <div className="bg-white border border-[#DCE3EC] p-8 sm:p-10 space-y-5">
            <div className="flex items-center gap-2.5 text-[#10243A]">
              <Lock className="w-5 h-5 text-[#2563EB]" />
              <h2 className="text-xl font-bold">Sign in required for status lookup</h2>
            </div>
            <p className="text-sm text-[#3B4E64] leading-relaxed">
              Unauthenticated reference lookups can leak sensitive personal details if reference
              numbers are guessed or intercepted. Sign in with the verified account used to submit
              your application to inspect live milestones and RL-partner notes.
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink to="/login" state={{ from: '/track-application' }} variant="primary">
                Sign In to Track Application
              </ButtonLink>
              <ButtonLink to="/contact" variant="outline">
                Need Help Finding Your Reference?
              </ButtonLink>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-[#DCE3EC] p-8 space-y-6">
            <form onSubmit={handleLookup} className="space-y-4">
              <FormField
                id="track-ref"
                label="Application Reference Code"
                required
                hint="Only applications owned by your signed-in account can be returned."
              >
                <div className="flex flex-col sm:flex-row gap-3">
                  <TextInput
                    id="track-ref"
                    value={refCode}
                    onChange={(e) => setRefCode(e.target.value.toUpperCase())}
                    placeholder="e.g. CB-APP7K4M2Q"
                    className="font-mono-data"
                  />
                  <Button type="submit" variant="navy" disabled={loading}>
                    {loading ? 'Checking…' : 'Check Status'}
                  </Button>
                </div>
              </FormField>
              {error && (
                <p className="text-xs text-[#B91C1C]" role="alert">
                  {error}
                </p>
              )}
            </form>

            {result === null && (
              <div className="bg-[#F5F7FA] border border-[#DCE3EC] p-5 text-sm text-[#3B4E64]">
                No application matching <span className="font-mono-data">{refCode}</span> was found
                under your account. Check{' '}
                <Link to="/candidate/applications" className="text-[#2563EB] underline">
                  My Applications
                </Link>{' '}
                to see all submissions.
              </div>
            )}

            {result && (
              <div className="border border-[#DCE3EC] bg-[#F5F7FA] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono-data text-[#5C6F85]">{result.referenceCode}</p>
                    <h3 className="text-lg font-bold text-[#10243A] mt-0.5">{result.jobTitle}</h3>
                  </div>
                  <StatusText status={result.status} />
                </div>
                <MetaLine
                  items={[result.employerName, result.countryName, `Partner ${result.partnerRlNumber}`]}
                />
                {result.nextStepNote && (
                  <p className="text-xs text-[#3B4E64] pt-2 border-t border-[#DCE3EC]">
                    <strong>Next step:</strong> {result.nextStepNote}
                  </p>
                )}
                <ButtonLink to={`/candidate/applications/${result.id}`} variant="outline" size="sm">
                  Open Full Application Timeline
                </ButtonLink>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
