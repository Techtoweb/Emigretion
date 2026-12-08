import type { PhaseNumber, RouteMeta, UserRole } from '../types/domain';

export const ADMIN_ROLES: UserRole[] = [
  'super_admin',
  'operations_manager',
  'finance_manager',
];

export const STAFF_ROLES: UserRole[] = [
  'super_admin',
  'operations_manager',
  'recruitment_officer',
  'immigration_consultant',
  'document_officer',
  'finance_manager',
  'support_agent',
];

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  operations_manager: 'Operations Manager',
  recruitment_officer: 'Recruitment Officer',
  immigration_consultant: 'Immigration Consultant',
  document_officer: 'Document Officer',
  finance_manager: 'Finance Manager',
  support_agent: 'Support Agent',
  employer: 'Employer',
  candidate: 'Candidate',
};

export interface DevelopmentPhase {
  phase: PhaseNumber;
  title: string;
  status: 'completed' | 'in_progress' | 'upcoming';
  summary: string;
}

export const DEVELOPMENT_PHASES: DevelopmentPhase[] = [
  {
    phase: 1,
    title: 'Brand Identity, Architecture & Design System',
    status: 'completed',
    summary: 'Brand tokens, typography scale, 77-route registry, accessible header/footer, reusable UI library, and homepage.',
  },
  {
    phase: 2,
    title: 'Public Website & All 20 Public Routes',
    status: 'completed',
    summary: 'Country guides with official portal citations, job discovery, service pages, consultation booking, FAQ, resources, and legal disclosures.',
  },
  {
    phase: 3,
    title: 'Authentication & Role-Based Access Control',
    status: 'completed',
    summary: 'Firebase Authentication, 9 RBAC roles, protected route guards, server-enforced Firestore rules, and audit structure.',
  },
  {
    phase: 4,
    title: 'Candidate Portal & Application System',
    status: 'in_progress',
    summary: 'Private 12-route candidate workspace with profile management, saved jobs, applications, document registry, and support tickets.',
  },
  {
    phase: 5,
    title: 'Admin & Staff Management Portals',
    status: 'in_progress',
    summary: '20-route enterprise admin panel with job approval queue, partner verification registry, and 6-route staff workspace.',
  },
  {
    phase: 6,
    title: 'Employer Portal & Hiring Requisitions',
    status: 'in_progress',
    summary: '8-route employer dashboard with company verification and admin-gated job posting submission workflow.',
  },
  {
    phase: 7,
    title: 'Immigration Cases, RL Partners & Compliance',
    status: 'upcoming',
    summary: 'Automated RL licence expiry alerts, milestone checklists, and authorized consultant assignment workflows.',
  },
  {
    phase: 8,
    title: 'Payments, Invoices & Notifications',
    status: 'upcoming',
    summary: 'Receipt generation, gateway integration, refund audit trails, and transactional email/SMS alerts.',
  },
  {
    phase: 9,
    title: 'Optional AI Career Readiness Modules',
    status: 'upcoming',
    summary: 'Human-reviewed CV formatting assistant, checklist guidance, and interview preparation without rule fabrication.',
  },
  {
    phase: 10,
    title: 'Security Audit, QA & Production Deployment',
    status: 'upcoming',
    summary: 'Full penetration testing, storage signing rules, malware scanning pipeline, and compliance sign-off.',
  },
];

/**
 * Canonical Registry: All 74 Core Routes + 3 Additional Legal Routes (77 Total)
 */
export const ROUTE_MAP: RouteMeta[] = [
  // A. PUBLIC WEBSITE (20 ROUTES)
  { id: 1, path: '/', label: 'Homepage', title: 'Home', description: 'Primary international recruitment and immigration consultancy showcase with job search.', area: 'public', phase: 1, state: 'implemented' },
  { id: 2, path: '/about', label: 'About Us', title: 'About CareerBridge International', description: 'Company overview, mission, governance, office details, and licensed partner disclosure.', area: 'public', phase: 2, state: 'implemented' },
  { id: 3, path: '/jobs', label: 'Find Jobs', title: 'Verified International Jobs', description: 'Searchable directory of admin-approved, RL-partner-routed international job vacancies.', area: 'public', phase: 2, state: 'implemented' },
  { id: 4, path: '/jobs/:slug', label: 'Job Details', title: 'Job Opportunity Details', description: 'Detailed verified vacancy specification, employer, RL partner, salary, and apply action.', area: 'public', phase: 2, state: 'implemented', isDynamic: true, examplePath: '/jobs' },
  { id: 5, path: '/countries', label: 'Browse Countries', title: 'Destination Corridors', description: 'Overview of global employment and immigration destination countries.', area: 'public', phase: 2, state: 'implemented' },
  { id: 6, path: '/countries/:slug', label: 'Country Details', title: 'Country Guide', description: 'Work permit streams, official government links, eligibility, and last verified date.', area: 'public', phase: 2, state: 'implemented', isDynamic: true, examplePath: '/countries/canada' },
  { id: 7, path: '/services/recruitment', label: 'Recruitment Services', title: 'International Recruitment Services', description: 'Structured candidate screening, CV readiness, employer coordination, and departure briefing.', area: 'public', phase: 2, state: 'implemented' },
  { id: 8, path: '/services/immigration', label: 'Immigration Services', title: 'Immigration Consultancy', description: 'Permitted consultancy scope, consultant authorization standards, and service limitations.', area: 'public', phase: 2, state: 'implemented' },
  { id: 9, path: '/work-permit', label: 'Work Permit Guidance', title: 'Work Permit Guidance', description: 'Employer sponsorship explanation, official documentation checklist, and legal disclaimer.', area: 'public', phase: 2, state: 'implemented' },
  { id: 10, path: '/employers', label: 'Employer Solutions', title: 'Employer Hiring Solutions', description: 'International employer onboarding, verification standards, and recruitment proposal form.', area: 'public', phase: 2, state: 'implemented' },
  { id: 11, path: '/how-it-works', label: 'How It Works', title: 'How It Works', description: 'Step-by-step candidate journey from profile assessment to departure briefing.', area: 'public', phase: 2, state: 'implemented' },
  { id: 12, path: '/success-stories', label: 'Success Stories', title: 'Verified Candidate Outcomes', description: 'Consent-verified candidate outcomes with country, RL partner, and publication date.', area: 'public', phase: 2, state: 'implemented' },
  { id: 13, path: '/partners', label: 'Our Partners', title: 'Licensed Recruiting Partners', description: 'Verified Bangladesh RL-licensed agency partners, licence status, and verification sources.', area: 'public', phase: 2, state: 'implemented' },
  { id: 14, path: '/pricing', label: 'Pricing & Service Fees', title: 'Transparent Pricing & Fees', description: 'Advisory service schedule, inclusions, exclusions, and refund conditions.', area: 'public', phase: 2, state: 'implemented' },
  { id: 15, path: '/consultation', label: 'Book Consultation', title: 'Book an Advisory Consultation', description: 'Schedule an initial recruitment or immigration assessment session.', area: 'public', phase: 2, state: 'implemented' },
  { id: 16, path: '/resources', label: 'Blog & Resources', title: 'Resources & Career Guides', description: 'Official-reference guides on work permits, compliance, and career readiness.', area: 'public', phase: 2, state: 'implemented' },
  { id: 17, path: '/resources/:slug', label: 'Blog Details', title: 'Resource Article', description: 'Full guide with author attribution, update dates, and official references.', area: 'public', phase: 2, state: 'implemented', isDynamic: true, examplePath: '/resources/verify-bangladesh-rl-licence-bmet' },
  { id: 18, path: '/faq', label: 'FAQ', title: 'Frequently Asked Questions', description: 'Searchable answers on jobs, documents, payments, immigration, and recruitment.', area: 'public', phase: 2, state: 'implemented' },
  { id: 19, path: '/contact', label: 'Contact Us', title: 'Contact CareerBridge', description: 'Office information, working hours, district map reference, and inquiry form.', area: 'public', phase: 2, state: 'implemented' },
  { id: 20, path: '/track-application', label: 'Track Application', title: 'Track Application Status', description: 'Privacy-preserving status verification with zero public PII exposure.', area: 'public', phase: 2, state: 'implemented' },

  // B. CANDIDATE PORTAL (12 ROUTES)
  { id: 21, path: '/candidate/dashboard', label: 'Candidate Dashboard', title: 'Candidate Overview', description: 'Profile completion, active applications, interviews, missing documents, and alerts.', area: 'candidate', phase: 4, state: 'core_ready', allowedRoles: ['candidate', 'super_admin'] },
  { id: 22, path: '/candidate/profile', label: 'My Profile', title: 'Candidate Profile', description: 'Personal contact, education, experience, languages, skills, and destination preferences.', area: 'candidate', phase: 4, state: 'core_ready', allowedRoles: ['candidate', 'super_admin'] },
  { id: 23, path: '/candidate/documents', label: 'My Documents', title: 'Private Document Vault', description: 'Private document metadata tracking with Uploaded, Pending, Verified, Rejected, Expired states.', area: 'candidate', phase: 4, state: 'core_ready', allowedRoles: ['candidate', 'super_admin'] },
  { id: 24, path: '/candidate/jobs', label: 'Candidate Job Search', title: 'Recommended Jobs', description: 'Personalized verified international job discovery.', area: 'candidate', phase: 4, state: 'core_ready', allowedRoles: ['candidate', 'super_admin'] },
  { id: 25, path: '/candidate/saved-jobs', label: 'Saved Jobs', title: 'Saved Vacancies', description: 'Shortlisted verified job openings saved for review.', area: 'candidate', phase: 4, state: 'core_ready', allowedRoles: ['candidate', 'super_admin'] },
  { id: 26, path: '/candidate/applications', label: 'My Applications', title: 'Job Applications', description: 'Application history, employer names, partner RL references, and pipeline status.', area: 'candidate', phase: 4, state: 'core_ready', allowedRoles: ['candidate', 'super_admin'] },
  { id: 27, path: '/candidate/applications/:id', label: 'Application Details', title: 'Application Timeline', description: 'Milestone history, linked RL partner, interview notes, and required next steps.', area: 'candidate', phase: 4, state: 'core_ready', allowedRoles: ['candidate', 'super_admin'], isDynamic: true, examplePath: '/candidate/applications' },
  { id: 28, path: '/candidate/immigration', label: 'Immigration Cases', title: 'Immigration Cases', description: 'Active case files, assigned authorized consultant, checklist, and official references.', area: 'candidate', phase: 7, state: 'planned', allowedRoles: ['candidate', 'super_admin'] },
  { id: 29, path: '/candidate/appointments', label: 'Appointments', title: 'Advisory Appointments', description: 'Scheduled consultation bookings, reschedule actions, and meeting details.', area: 'candidate', phase: 4, state: 'core_ready', allowedRoles: ['candidate', 'super_admin'] },
  { id: 30, path: '/candidate/payments', label: 'Payments & Invoices', title: 'Payments & Receipts', description: 'Invoices, verified receipts, transaction ledger, and refund records.', area: 'candidate', phase: 8, state: 'planned', allowedRoles: ['candidate', 'super_admin'] },
  { id: 31, path: '/candidate/notifications', label: 'Notifications', title: 'Account Notifications', description: 'Application, document review, interview, and appointment alerts.', area: 'candidate', phase: 8, state: 'planned', allowedRoles: ['candidate', 'super_admin'] },
  { id: 32, path: '/candidate/support', label: 'Support Center', title: 'Support Tickets', description: 'Private support ticket submission and grievance tracking.', area: 'candidate', phase: 4, state: 'core_ready', allowedRoles: ['candidate', 'super_admin'] },

  // C. EMPLOYER PORTAL (8 ROUTES)
  { id: 33, path: '/employer/dashboard', label: 'Employer Dashboard', title: 'Employer Overview', description: 'Active requisitions, pending approvals, applicants, and scheduled interviews.', area: 'employer', phase: 6, state: 'core_ready', allowedRoles: ['employer', 'super_admin'] },
  { id: 34, path: '/employer/profile', label: 'Company Profile', title: 'Company Profile', description: 'Legal entity name, registration number, country, address, and contact officer.', area: 'employer', phase: 6, state: 'core_ready', allowedRoles: ['employer', 'super_admin'] },
  { id: 35, path: '/employer/verification', label: 'Employer Verification', title: 'Company Verification', description: 'Corporate registration review status, verification date, and approval log.', area: 'employer', phase: 6, state: 'planned', allowedRoles: ['employer', 'super_admin'] },
  { id: 36, path: '/employer/jobs', label: 'Manage Jobs', title: 'Manage Requisitions', description: 'Review, close, or archive employer job requisitions.', area: 'employer', phase: 6, state: 'core_ready', allowedRoles: ['employer', 'super_admin'] },
  { id: 37, path: '/employer/jobs/new', label: 'Create Job', title: 'Submit New Vacancy', description: 'Create a job requisition routed to Admin compliance approval prior to publication.', area: 'employer', phase: 6, state: 'core_ready', allowedRoles: ['employer', 'super_admin'] },
  { id: 38, path: '/employer/applicants', label: 'Applicants', title: 'Authorized Applicants', description: 'Consented candidates who applied to this employer’s own verified jobs only.', area: 'employer', phase: 6, state: 'core_ready', allowedRoles: ['employer', 'super_admin'] },
  { id: 39, path: '/employer/applicants/:id', label: 'Applicant Details', title: 'Applicant Dossier', description: 'Consented candidate profile, qualifications, and shortlist controls.', area: 'employer', phase: 6, state: 'core_ready', allowedRoles: ['employer', 'super_admin'], isDynamic: true, examplePath: '/employer/applicants' },
  { id: 40, path: '/employer/interviews', label: 'Interview Management', title: 'Employer Interviews', description: 'Schedule, reschedule, and log interview outcomes.', area: 'employer', phase: 6, state: 'planned', allowedRoles: ['employer', 'super_admin'] },

  // D. ADMIN PANEL (20 ROUTES)
  { id: 41, path: '/admin', label: 'Admin Overview', title: 'Admin Command Center', description: 'Live Firestore metrics, approval queues, partner status, and recent activity.', area: 'admin', phase: 5, state: 'core_ready', allowedRoles: ADMIN_ROLES },
  { id: 42, path: '/admin/candidates', label: 'Candidate Management', title: 'Candidates', description: 'Search, review profiles, and manage candidate account status.', area: 'admin', phase: 5, state: 'core_ready', allowedRoles: ADMIN_ROLES },
  { id: 43, path: '/admin/candidates/:id', label: 'Candidate Details', title: 'Candidate Record', description: 'Detailed candidate dossier, staff assignment, and application history.', area: 'admin', phase: 5, state: 'core_ready', allowedRoles: ADMIN_ROLES, isDynamic: true, examplePath: '/admin/candidates' },
  { id: 44, path: '/admin/jobs', label: 'Job Management', title: 'Job Approvals & Listings', description: 'Approve, publish, reject, expire, and archive employer and admin jobs.', area: 'admin', phase: 5, state: 'core_ready', allowedRoles: ADMIN_ROLES },
  { id: 45, path: '/admin/jobs/new', label: 'Create / Edit Job', title: 'Publish Verified Job', description: 'Create a verified international job linked to an active RL partner.', area: 'admin', phase: 5, state: 'core_ready', allowedRoles: ADMIN_ROLES },
  { id: 46, path: '/admin/applications', label: 'Application Management', title: 'Recruitment Pipeline', description: 'Review candidate applications, update status, and assign officers.', area: 'admin', phase: 5, state: 'core_ready', allowedRoles: ADMIN_ROLES },
  { id: 47, path: '/admin/applications/:id', label: 'Application Details', title: 'Application Review', description: 'Full pipeline view, compliance checks, and internal review actions.', area: 'admin', phase: 5, state: 'core_ready', allowedRoles: ADMIN_ROLES, isDynamic: true, examplePath: '/admin/applications' },
  { id: 48, path: '/admin/employers', label: 'Employer Management', title: 'Employers & Proposals', description: 'Review incoming employer proposals and company verification records.', area: 'admin', phase: 5, state: 'core_ready', allowedRoles: ADMIN_ROLES },
  { id: 49, path: '/admin/employers/:id', label: 'Employer Details', title: 'Employer Dossier', description: 'Corporate registration checks, contracts, and associated vacancies.', area: 'admin', phase: 6, state: 'planned', allowedRoles: ADMIN_ROLES, isDynamic: true, examplePath: '/admin/employers' },
  { id: 50, path: '/admin/immigration', label: 'Immigration Cases', title: 'Immigration Case Management', description: 'Assign authorized consultants and oversee country-specific case milestones.', area: 'admin', phase: 7, state: 'planned', allowedRoles: ADMIN_ROLES },
  { id: 51, path: '/admin/documents', label: 'Document Verification', title: 'Document Verification Queue', description: 'Approve, reject, or request re-upload of private candidate documents.', area: 'admin', phase: 5, state: 'core_ready', allowedRoles: ADMIN_ROLES },
  { id: 52, path: '/admin/partners', label: 'Partner Management', title: 'RL Partner Registry', description: 'Register and verify RL-licensed recruiting agencies with expiry monitoring.', area: 'admin', phase: 5, state: 'core_ready', allowedRoles: ADMIN_ROLES },
  { id: 53, path: '/admin/countries', label: 'Country Management', title: 'Country Guidance CMS', description: 'Official government references, visa restrictions, and verification timestamps.', area: 'admin', phase: 7, state: 'core_ready', allowedRoles: ADMIN_ROLES },
  { id: 54, path: '/admin/appointments', label: 'Appointments', title: 'Consultation Queue', description: 'Confirm, assign, or reschedule consultation bookings.', area: 'admin', phase: 5, state: 'core_ready', allowedRoles: ADMIN_ROLES },
  { id: 55, path: '/admin/interviews', label: 'Interviews', title: 'Interview Schedule', description: 'Coordinate candidate-employer interviews and track outcomes.', area: 'admin', phase: 6, state: 'planned', allowedRoles: ADMIN_ROLES },
  { id: 56, path: '/admin/staff', label: 'Staff Management', title: 'Staff & RBAC Roles', description: 'Manage internal staff permissions across the 7 internal roles.', area: 'admin', phase: 5, state: 'planned', allowedRoles: ['super_admin'] },
  { id: 57, path: '/admin/finance', label: 'Finance Management', title: 'Finance & Invoices', description: 'Service charges, receipts, refund requests, and reconciliation ledger.', area: 'admin', phase: 8, state: 'planned', allowedRoles: ['super_admin', 'finance_manager'] },
  { id: 58, path: '/admin/reports', label: 'Reports & Analytics', title: 'Analytics & Compliance Reports', description: 'Operational summaries across candidates, corridors, partners, and applications.', area: 'admin', phase: 8, state: 'planned', allowedRoles: ADMIN_ROLES },
  { id: 59, path: '/admin/cms', label: 'CMS Management', title: 'Content & Disclosures', description: 'Manage verified stories, articles, FAQs, and public compliance copy.', area: 'admin', phase: 7, state: 'planned', allowedRoles: ADMIN_ROLES },
  { id: 60, path: '/admin/settings', label: 'System Settings', title: 'Platform Configuration', description: 'Branding, verified contact information, security policies, and backups.', area: 'admin', phase: 10, state: 'planned', allowedRoles: ['super_admin'] },

  // E. STAFF PORTAL (6 ROUTES)
  { id: 61, path: '/staff/dashboard', label: 'Staff Dashboard', title: 'Staff Workspace', description: 'Assigned tasks, active candidate queue, applications, and daily reminders.', area: 'staff', phase: 5, state: 'core_ready', allowedRoles: STAFF_ROLES },
  { id: 62, path: '/staff/tasks', label: 'Assigned Tasks', title: 'Assigned Tasks', description: 'Prioritized verification and follow-up tasks with due dates.', area: 'staff', phase: 5, state: 'planned', allowedRoles: STAFF_ROLES },
  { id: 63, path: '/staff/candidates', label: 'My Candidates', title: 'Assigned Candidates', description: 'Restricted view showing only explicitly assigned candidates.', area: 'staff', phase: 5, state: 'planned', allowedRoles: STAFF_ROLES },
  { id: 64, path: '/staff/applications', label: 'My Applications', title: 'Assigned Applications', description: 'Authorized recruitment files assigned to this officer.', area: 'staff', phase: 5, state: 'planned', allowedRoles: STAFF_ROLES },
  { id: 65, path: '/staff/appointments', label: 'My Appointments', title: 'Assigned Appointments', description: 'Scheduled consultation sessions assigned to this staff member.', area: 'staff', phase: 5, state: 'planned', allowedRoles: STAFF_ROLES },
  { id: 66, path: '/staff/profile', label: 'Staff Profile', title: 'Staff Profile', description: 'Officer profile, assigned RBAC role, and security guidance.', area: 'staff', phase: 5, state: 'core_ready', allowedRoles: STAFF_ROLES },

  // F. SYSTEM & ADDITIONAL LEGAL ROUTES (8 + 3 = 11 ROUTES)
  { id: 67, path: '/login', label: 'Login', title: 'Sign In', description: 'Authenticated access for candidates, employers, staff, and administrators.', area: 'system', phase: 3, state: 'implemented' },
  { id: 68, path: '/register', label: 'Registration', title: 'Create Account', description: 'Account registration for international job candidates and employers.', area: 'system', phase: 3, state: 'implemented' },
  { id: 69, path: '/forgot-password', label: 'Forgot Password', title: 'Account Recovery', description: 'Password and identity provider recovery instructions.', area: 'system', phase: 3, state: 'implemented' },
  { id: 70, path: '/verify-email', label: 'Email Verification', title: 'Verify Email', description: 'Email verification status check required before protected writes.', area: 'system', phase: 3, state: 'implemented' },
  { id: 71, path: '/unauthorized', label: 'Access Denied', title: 'Unauthorized Access', description: 'Role-based access control boundary page with safe navigation return.', area: 'system', phase: 3, state: 'implemented' },
  { id: 72, path: '/privacy-policy', label: 'Privacy Policy', title: 'Privacy Policy', description: 'Personal data handling, passport protection, consent, and retention terms.', area: 'system', phase: 2, state: 'implemented' },
  { id: 73, path: '/terms-and-conditions', label: 'Terms & Conditions', title: 'Terms & Conditions', description: 'Platform terms, RL-partner boundaries, and no-guarantee disclaimer.', area: 'system', phase: 2, state: 'implemented' },
  { id: 74, path: '/not-found', label: '404 Page', title: 'Page Not Found', description: 'Clean not-found route with links to primary directories.', area: 'system', phase: 1, state: 'implemented' },
  { id: 75, path: '/refund-policy', label: 'Refund Policy', title: 'Refund Policy', description: 'Transparent advisory refund eligibility, timelines, and non-refundable third-party fees.', area: 'system', phase: 2, state: 'implemented' },
  { id: 76, path: '/anti-fraud-policy', label: 'Anti-Fraud Policy', title: 'Anti-Fraud & Ethical Recruitment Policy', description: 'Zero-tolerance stance on fake job offers, unverified agents, and fraudulent visa claims.', area: 'system', phase: 2, state: 'implemented' },
  { id: 77, path: '/data-deletion', label: 'Data Deletion', title: 'Data Deletion Request', description: 'Right-to-erasure procedure for account records and private identity documents.', area: 'system', phase: 2, state: 'implemented' },
];

export const ROUTE_COUNTS = {
  public: ROUTE_MAP.filter((r) => r.area === 'public').length,
  candidate: ROUTE_MAP.filter((r) => r.area === 'candidate').length,
  employer: ROUTE_MAP.filter((r) => r.area === 'employer').length,
  admin: ROUTE_MAP.filter((r) => r.area === 'admin').length,
  staff: ROUTE_MAP.filter((r) => r.area === 'staff').length,
  system: ROUTE_MAP.filter((r) => r.area === 'system').length,
  total: ROUTE_MAP.length,
};
