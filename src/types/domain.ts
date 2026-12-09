/**
 * CareerBridge International — Domain & Database Type Definitions
 * Modular TypeScript interfaces structured for Firestore MVP
 * and clean portability to PostgreSQL in future phases.
 */

export type UserRole =
  | 'super_admin'
  | 'operations_manager'
  | 'recruitment_officer'
  | 'immigration_consultant'
  | 'document_officer'
  | 'finance_manager'
  | 'support_agent'
  | 'employer'
  | 'candidate';

export type PortalArea = 'public' | 'candidate' | 'employer' | 'admin' | 'staff' | 'system';

export type PhaseNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type RouteImplementationState = 'implemented' | 'core_ready' | 'planned';

export interface RouteMeta {
  id: number;
  path: string;
  label: string;
  title: string;
  description: string;
  area: PortalArea;
  phase: PhaseNumber;
  state: RouteImplementationState;
  allowedRoles?: UserRole[];
  isDynamic?: boolean;
  examplePath?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  phone?: string;
  nationality?: string;
  currentCity?: string;
  educationLevel?: string;
  yearsExperience?: number;
  languages?: string[];
  preferredCountries?: string[];
  preferredCategories?: string[];
  skills?: string[];
  passportNumberLast4?: string;
  passportExpiryYear?: number;
  companyName?: string;
  companyRegistrationNo?: string;
  companyCountry?: string;
  companyWebsite?: string;
  accountStatus: 'active' | 'pending_verification' | 'suspended';
  emailVerified: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RecruitingPartner {
  id: string;
  legalName: string;
  rlLicenceNumber: string;
  licenceStatus: 'verified_active' | 'under_review' | 'expired' | 'suspended';
  validUntil: string;
  verificationSource: string;
  verificationUrl?: string;
  lastVerifiedDate: string;
  authorizedActivities: string[];
  officeCity: string;
  contactEmail?: string;
  agreementStatus: 'active' | 'pending' | 'terminated';
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type JobStatus =
  | 'draft'
  | 'pending_approval'
  | 'published'
  | 'rejected'
  | 'closed'
  | 'expired'
  | 'archived';

export type EmploymentType = 'full_time' | 'contract' | 'seasonal' | 'fixed_term';

export interface JobPosting {
  id: string;
  slug: string;
  title: string;
  employerId: string;
  employerName: string;
  employerBrand?: string;
  hotelSubBrand?: string;
  hotelProperty?: string;
  department?: string;
  partnerId: string;
  partnerName: string;
  partnerRlNumber: string;
  countrySlug: string;
  countryName: string;
  city: string;
  category: string;
  employmentType: EmploymentType;
  employmentScheduleLabel?: string;
  vacancies: number;
  salaryMin: number;
  salaryMax: number;
  salaryCurrency: string;
  salaryPeriod: 'monthly' | 'annual' | 'hourly';
  salaryDisplay?: string;
  plannedStartDate?: string;
  workingScheduleNotes?: string[];
  experienceMinYears: number;
  educationRequirement: string;
  languageRequirement: string;
  visaSponsorshipDetails: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  requiredDocuments: string[];
  deadline: string;
  featured: boolean;
  status: JobStatus;
  verifiedDate?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ApplicationStatus =
  | 'submitted'
  | 'under_screening'
  | 'documents_pending'
  | 'shortlisted'
  | 'interview_scheduled'
  | 'offer_issued'
  | 'visa_processing'
  | 'approved'
  | 'withdrawn'
  | 'rejected';

export interface JobApplication {
  id: string;
  referenceCode: string;
  candidateUid: string;
  candidateName: string;
  applicantEmail?: string;
  applicantPhone?: string;
  dateOfBirth?: string;
  nationality?: string;
  currentLocation?: string;
  passportNumber?: string;
  passportIssuingCountry?: string;
  passportExpiryDate?: string;
  highestEducation?: string;
  degreeTitle?: string;
  institutionName?: string;
  graduationYear?: string;
  yearsExperience?: number;
  currentJobTitle?: string;
  languageProficiency?: string;
  skills?: string;
  availability?: string;
  attachedDocuments?: string[];
  jobId: string;
  jobTitle: string;
  employerId: string;
  employerName: string;
  partnerRlNumber: string;
  countryName: string;
  status: ApplicationStatus;
  assignedStaffUid?: string;
  coverNote?: string;
  consentSharedWithEmployer: boolean;
  nextStepNote?: string;
  interviewDate?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type DocumentStatus = 'uploaded' | 'pending' | 'verified' | 'rejected' | 'expired';

export type DocumentCategory =
  | 'passport'
  | 'cv'
  | 'education'
  | 'experience'
  | 'language'
  | 'police_clearance'
  | 'medical'
  | 'other';

export interface CandidateDocument {
  id: string;
  ownerUid: string;
  category: DocumentCategory;
  fileName: string;
  fileSizeKb: number;
  mimeType: string;
  status: DocumentStatus;
  expiryDate?: string;
  reviewNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ConsultationBooking {
  id: string;
  referenceCode: string;
  userUid?: string;
  fullName: string;
  email: string;
  phone: string;
  countrySlug: string;
  serviceType: 'recruitment' | 'immigration' | 'work_permit' | 'cv_career' | 'employer_hiring';
  preferredDate: string;
  preferredTime: string;
  message: string;
  status: 'requested' | 'confirmed' | 'rescheduled' | 'completed' | 'cancelled';
  meetingLink?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactInquiry {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'new' | 'in_review' | 'resolved';
  createdAt?: unknown;
}

export interface EmployerProposal {
  id: string;
  companyName: string;
  registrationNumber: string;
  country: string;
  contactName: string;
  workEmail: string;
  phone: string;
  rolesNeeded: string;
  estimatedHeadcount: number;
  targetStartMonth: string;
  notes?: string;
  status: 'submitted' | 'verification_pending' | 'approved' | 'declined';
  createdAt?: unknown;
}

export interface SupportTicket {
  id: string;
  ticketCode: string;
  ownerUid: string;
  category: 'application' | 'documents' | 'payments' | 'immigration' | 'account' | 'complaint';
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SuccessStory {
  id: string;
  candidateInitialsOrName: string;
  rolePlaced: string;
  countrySlug: string;
  countryName: string;
  partnerRlNumber: string;
  outcomeSummary: string;
  verifiedConsentDate: string;
  publishedDate: string;
  status: 'draft' | 'published';
  createdBy: string;
  createdAt?: unknown;
}

export interface SavedJobRecord {
  id: string;
  jobId: string;
  jobSlug: string;
  jobTitle: string;
  countryName: string;
  employerName: string;
  ownerUid: string;
  createdAt?: unknown;
}

export interface CountryGuide {
  slug: string;
  name: string;
  isoCode: string;
  region: 'North America' | 'Europe' | 'Asia-Pacific' | 'Middle East';
  capital: string;
  currency: string;
  officialLanguages: string[];
  imageUrl?: string;
  summary: string;
  overview: string;
  keyCategories: string[];
  wageGuidanceNote: string;
  workPermitStreams: {
    name: string;
    authority: string;
    summary: string;
    sponsorshipRequired: boolean;
  }[];
  eligibilityOverview: string[];
  standardDocuments: string[];
  officialReferences: {
    label: string;
    authority: string;
    url: string;
  }[];
  complianceLimitation: string;
  faqs: {
    q: string;
    a: string;
  }[];
  lastVerifiedDate: string;
}

export interface ResourceArticle {
  slug: string;
  title: string;
  category: 'Work Permits' | 'Compliance & Safety' | 'Career Preparation' | 'Country Guides' | 'Employer Insights';
  author: string;
  authorRole: string;
  publishedDate: string;
  updatedDate: string;
  readMinutes: number;
  featured?: boolean;
  excerpt: string;
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  officialReferences: {
    label: string;
    url: string;
  }[];
}
