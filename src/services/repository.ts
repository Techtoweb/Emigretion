import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  generateReferenceCode,
  sanitizeMultiline,
  sanitizeString,
  slugify,
  VALIDATION_LIMITS,
} from '../lib/validation';
import { RADISSON_JOBS } from '../data/radissonJobs';
import type {
  ApplicationStatus,
  CandidateDocument,
  ConsultationBooking,
  ContactInquiry,
  DocumentCategory,
  EmployerProposal,
  JobApplication,
  JobPosting,
  JobStatus,
  RecruitingPartner,
  SavedJobRecord,
  SuccessStory,
  SupportTicket,
  UserProfile,
} from '../types/domain';

/* ============================================================================
 * PUBLIC READS (Bounded with limit, zero PII exposed)
 * ============================================================================ */

export async function listPublishedJobs(maxItems = 50): Promise<JobPosting[]> {
  const path = 'jobs';
  let firestoreJobs: JobPosting[] = [];
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      limit(Math.min(maxItems, 100)),
    );
    const snap = await getDocs(q);
    firestoreJobs = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<JobPosting, 'id'>) }));
  } catch {
    // Fall back cleanly to curated verified catalog if Firestore list query is unavailable
    firestoreJobs = [];
  }

  const seenSlugs = new Set(firestoreJobs.map((j) => j.slug));
  const merged = [
    ...firestoreJobs,
    ...RADISSON_JOBS.filter((j) => !seenSlugs.has(j.slug)),
  ];
  return merged.slice(0, maxItems);
}

export async function getPublishedJobBySlug(slug: string): Promise<JobPosting | null> {
  const path = 'jobs';
  const cleanSlug = sanitizeString(slug.toLowerCase(), VALIDATION_LIMITS.slugMaxLength);
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      where('slug', '==', cleanSlug),
      limit(1),
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      const first = snap.docs[0];
      return { id: first.id, ...(first.data() as Omit<JobPosting, 'id'>) };
    }
  } catch {
    // Check curated Radisson catalog below
  }
  return RADISSON_JOBS.find((j) => j.slug === cleanSlug) || null;
}

export async function listVerifiedPartners(maxItems = 50): Promise<RecruitingPartner[]> {
  const path = 'partners';
  try {
    const q = query(
      collection(db, path),
      where('licenceStatus', '==', 'verified_active'),
      limit(Math.min(maxItems, 100)),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RecruitingPartner, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listPublishedStories(maxItems = 24): Promise<SuccessStory[]> {
  const path = 'success_stories';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      limit(Math.min(maxItems, 50)),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SuccessStory, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/* ============================================================================
 * PUBLIC WRITE-ONLY SUBMISSIONS (Strict defensive constraints + serverTimestamp)
 * ============================================================================ */

export async function createConsultationBooking(input: {
  userUid?: string;
  fullName: string;
  email: string;
  phone: string;
  countrySlug: string;
  serviceType: ConsultationBooking['serviceType'];
  preferredDate: string;
  preferredTime: string;
  message: string;
}): Promise<{ id: string; referenceCode: string }> {
  const path = 'consultations';
  const referenceCode = generateReferenceCode('CON');
  try {
    const payload: Record<string, unknown> = {
      referenceCode,
      fullName: sanitizeString(input.fullName, VALIDATION_LIMITS.nameMaxLength),
      email: sanitizeString(input.email.toLowerCase(), VALIDATION_LIMITS.emailMaxLength),
      phone: sanitizeString(input.phone, VALIDATION_LIMITS.phoneMaxLength),
      countrySlug: sanitizeString(input.countrySlug, 80),
      serviceType: input.serviceType,
      preferredDate: sanitizeString(input.preferredDate, 20),
      preferredTime: sanitizeString(input.preferredTime, 20),
      message: sanitizeMultiline(input.message, VALIDATION_LIMITS.messageMaxLength),
      status: 'requested',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (input.userUid) {
      payload.userUid = sanitizeString(input.userUid, VALIDATION_LIMITS.idMaxLength);
    }
    const ref = await addDoc(collection(db, path), payload);
    return { id: ref.id, referenceCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createContactInquiry(input: {
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}): Promise<string> {
  const path = 'contact_inquiries';
  try {
    const payload: Record<string, unknown> = {
      fullName: sanitizeString(input.fullName, VALIDATION_LIMITS.nameMaxLength),
      email: sanitizeString(input.email.toLowerCase(), VALIDATION_LIMITS.emailMaxLength),
      subject: sanitizeString(input.subject, VALIDATION_LIMITS.titleMaxLength),
      message: sanitizeMultiline(input.message, VALIDATION_LIMITS.messageMaxLength),
      status: 'new',
      createdAt: serverTimestamp(),
    };
    if (input.phone && input.phone.trim()) {
      payload.phone = sanitizeString(input.phone, VALIDATION_LIMITS.phoneMaxLength);
    }
    const ref = await addDoc(collection(db, path), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createEmployerProposal(input: {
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
}): Promise<string> {
  const path = 'employer_proposals';
  try {
    const payload: Record<string, unknown> = {
      companyName: sanitizeString(input.companyName, VALIDATION_LIMITS.titleMaxLength),
      registrationNumber: sanitizeString(input.registrationNumber, 80),
      country: sanitizeString(input.country, 80),
      contactName: sanitizeString(input.contactName, VALIDATION_LIMITS.nameMaxLength),
      workEmail: sanitizeString(input.workEmail.toLowerCase(), VALIDATION_LIMITS.emailMaxLength),
      phone: sanitizeString(input.phone, VALIDATION_LIMITS.phoneMaxLength),
      rolesNeeded: sanitizeMultiline(input.rolesNeeded, 500),
      estimatedHeadcount: Math.max(1, Math.min(5000, Math.floor(input.estimatedHeadcount || 1))),
      targetStartMonth: sanitizeString(input.targetStartMonth, 20),
      status: 'submitted',
      createdAt: serverTimestamp(),
    };
    if (input.notes && input.notes.trim()) {
      payload.notes = sanitizeMultiline(input.notes, VALIDATION_LIMITS.messageMaxLength);
    }
    const ref = await addDoc(collection(db, path), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function subscribeNewsletter(email: string, source = 'homepage'): Promise<string> {
  const path = 'newsletter_subscribers';
  try {
    const ref = await addDoc(collection(db, path), {
      email: sanitizeString(email.toLowerCase(), VALIDATION_LIMITS.emailMaxLength),
      source: sanitizeString(source, 60),
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/* ============================================================================
 * USER PROFILE & CANDIDATE OPERATIONS (Strictly UID-scoped)
 * ============================================================================ */

export async function updateOwnProfile(
  uid: string,
  updates: Partial<
    Pick<
      UserProfile,
      | 'displayName'
      | 'phone'
      | 'nationality'
      | 'currentCity'
      | 'educationLevel'
      | 'yearsExperience'
      | 'languages'
      | 'preferredCountries'
      | 'preferredCategories'
      | 'skills'
      | 'companyName'
      | 'companyRegistrationNo'
      | 'companyCountry'
      | 'companyWebsite'
    >
  >,
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.displayName !== undefined) clean.displayName = sanitizeString(updates.displayName, VALIDATION_LIMITS.nameMaxLength);
    if (updates.phone !== undefined) clean.phone = sanitizeString(updates.phone, VALIDATION_LIMITS.phoneMaxLength);
    if (updates.nationality !== undefined) clean.nationality = sanitizeString(updates.nationality, 80);
    if (updates.currentCity !== undefined) clean.currentCity = sanitizeString(updates.currentCity, 80);
    if (updates.educationLevel !== undefined) clean.educationLevel = sanitizeString(updates.educationLevel, 120);
    if (updates.yearsExperience !== undefined) {
      clean.yearsExperience = Math.max(0, Math.min(60, Number(updates.yearsExperience) || 0));
    }
    if (updates.languages !== undefined) {
      clean.languages = updates.languages.map((s) => sanitizeString(s, 40)).filter(Boolean).slice(0, VALIDATION_LIMITS.maxArrayItems);
    }
    if (updates.preferredCountries !== undefined) {
      clean.preferredCountries = updates.preferredCountries.map((s) => sanitizeString(s, 60)).filter(Boolean).slice(0, VALIDATION_LIMITS.maxArrayItems);
    }
    if (updates.preferredCategories !== undefined) {
      clean.preferredCategories = updates.preferredCategories.map((s) => sanitizeString(s, 80)).filter(Boolean).slice(0, VALIDATION_LIMITS.maxArrayItems);
    }
    if (updates.skills !== undefined) {
      clean.skills = updates.skills.map((s) => sanitizeString(s, 60)).filter(Boolean).slice(0, VALIDATION_LIMITS.maxArrayItems);
    }
    if (updates.companyName !== undefined) clean.companyName = sanitizeString(updates.companyName, VALIDATION_LIMITS.titleMaxLength);
    if (updates.companyRegistrationNo !== undefined) clean.companyRegistrationNo = sanitizeString(updates.companyRegistrationNo, 80);
    if (updates.companyCountry !== undefined) clean.companyCountry = sanitizeString(updates.companyCountry, 80);
    if (updates.companyWebsite !== undefined) clean.companyWebsite = sanitizeString(updates.companyWebsite, VALIDATION_LIMITS.urlMaxLength);

    await updateDoc(doc(db, 'users', uid), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listSavedJobs(uid: string): Promise<SavedJobRecord[]> {
  const path = `users/${uid}/saved_jobs`;
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SavedJobRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveJobForCandidate(uid: string, job: JobPosting): Promise<void> {
  const path = `users/${uid}/saved_jobs/${job.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'saved_jobs', job.id), {
      jobId: job.id,
      jobSlug: job.slug,
      jobTitle: sanitizeString(job.title, VALIDATION_LIMITS.titleMaxLength),
      countryName: sanitizeString(job.countryName, 80),
      employerName: sanitizeString(job.employerName, VALIDATION_LIMITS.titleMaxLength),
      ownerUid: uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeSavedJob(uid: string, jobId: string): Promise<void> {
  const path = `users/${uid}/saved_jobs/${jobId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'saved_jobs', jobId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitJobApplication(input: {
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
  job: JobPosting;
  coverNote?: string;
  consentSharedWithEmployer: boolean;
}): Promise<{ id: string; referenceCode: string }> {
  const path = 'applications';
  const referenceCode = generateReferenceCode('APP');
  try {
    const payload: Record<string, unknown> = {
      referenceCode,
      candidateUid: input.candidateUid,
      candidateName: sanitizeString(input.candidateName, VALIDATION_LIMITS.nameMaxLength),
      jobId: input.job.id,
      jobTitle: sanitizeString(input.job.title, VALIDATION_LIMITS.titleMaxLength),
      employerId: input.job.employerId,
      employerName: sanitizeString(input.job.employerName, VALIDATION_LIMITS.titleMaxLength),
      partnerRlNumber: sanitizeString(input.job.partnerRlNumber, VALIDATION_LIMITS.rlNumberMaxLength),
      countryName: sanitizeString(input.job.countryName, 80),
      status: 'submitted',
      consentSharedWithEmployer: Boolean(input.consentSharedWithEmployer),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (input.applicantEmail && input.applicantEmail.trim()) {
      payload.applicantEmail = sanitizeString(input.applicantEmail, VALIDATION_LIMITS.emailMaxLength);
    }
    if (input.applicantPhone && input.applicantPhone.trim()) {
      payload.applicantPhone = sanitizeString(input.applicantPhone, VALIDATION_LIMITS.phoneMaxLength);
    }
    if (input.dateOfBirth && input.dateOfBirth.trim()) {
      payload.dateOfBirth = sanitizeString(input.dateOfBirth, 20);
    }
    if (input.nationality && input.nationality.trim()) {
      payload.nationality = sanitizeString(input.nationality, 80);
    }
    if (input.currentLocation && input.currentLocation.trim()) {
      payload.currentLocation = sanitizeString(input.currentLocation, 120);
    }
    if (input.passportNumber && input.passportNumber.trim()) {
      payload.passportNumber = sanitizeString(
        input.passportNumber.toUpperCase().replace(/\s+/g, ''),
        24,
      );
    }
    if (input.passportIssuingCountry && input.passportIssuingCountry.trim()) {
      payload.passportIssuingCountry = sanitizeString(input.passportIssuingCountry, 80);
    }
    if (input.passportExpiryDate && input.passportExpiryDate.trim()) {
      payload.passportExpiryDate = sanitizeString(input.passportExpiryDate, 20);
    }
    if (input.highestEducation && input.highestEducation.trim()) {
      payload.highestEducation = sanitizeString(input.highestEducation, 120);
    }
    if (input.degreeTitle && input.degreeTitle.trim()) {
      payload.degreeTitle = sanitizeString(input.degreeTitle, 160);
    }
    if (input.institutionName && input.institutionName.trim()) {
      payload.institutionName = sanitizeString(input.institutionName, 160);
    }
    if (input.graduationYear && input.graduationYear.trim()) {
      payload.graduationYear = sanitizeString(input.graduationYear, 10);
    }
    if (typeof input.yearsExperience === 'number' && !Number.isNaN(input.yearsExperience)) {
      payload.yearsExperience = Math.max(0, Math.min(60, Math.round(input.yearsExperience)));
    }
    if (input.currentJobTitle && input.currentJobTitle.trim()) {
      payload.currentJobTitle = sanitizeString(input.currentJobTitle, 160);
    }
    if (input.languageProficiency && input.languageProficiency.trim()) {
      payload.languageProficiency = sanitizeString(input.languageProficiency, 200);
    }
    if (input.skills && input.skills.trim()) {
      payload.skills = sanitizeString(input.skills, 400);
    }
    if (input.availability && input.availability.trim()) {
      payload.availability = sanitizeString(input.availability, 60);
    }
    if (input.attachedDocuments && input.attachedDocuments.length > 0) {
      payload.attachedDocuments = input.attachedDocuments
        .map((item) => sanitizeString(item, 240))
        .filter(Boolean)
        .slice(0, VALIDATION_LIMITS.maxArrayItems);
    }
    if (input.coverNote && input.coverNote.trim()) {
      payload.coverNote = sanitizeMultiline(input.coverNote, VALIDATION_LIMITS.messageMaxLength);
    }
    const ref = await addDoc(collection(db, path), payload);
    return { id: ref.id, referenceCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listCandidateApplications(uid: string): Promise<JobApplication[]> {
  const path = 'applications';
  try {
    const q = query(collection(db, path), where('candidateUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<JobApplication, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getApplicationById(id: string): Promise<JobApplication | null> {
  const path = `applications/${id}`;
  try {
    const snap = await getDoc(doc(db, 'applications', id));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<JobApplication, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function lookupOwnApplicationByRef(
  uid: string,
  referenceCode: string,
): Promise<JobApplication | null> {
  const path = 'applications';
  try {
    const cleanRef = sanitizeString(referenceCode.toUpperCase(), VALIDATION_LIMITS.refCodeMaxLength);
    const q = query(
      collection(db, path),
      where('candidateUid', '==', uid),
      where('referenceCode', '==', cleanRef),
      limit(1),
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const first = snap.docs[0];
    return { id: first.id, ...(first.data() as Omit<JobApplication, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listCandidateDocuments(uid: string): Promise<CandidateDocument[]> {
  const path = 'documents';
  try {
    const q = query(collection(db, path), where('ownerUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CandidateDocument, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function registerCandidateDocument(input: {
  ownerUid: string;
  category: DocumentCategory;
  fileName: string;
  fileSizeKb: number;
  mimeType: string;
  expiryDate?: string;
}): Promise<string> {
  const path = 'documents';
  try {
    const payload: Record<string, unknown> = {
      ownerUid: input.ownerUid,
      category: input.category,
      fileName: sanitizeString(input.fileName, 180),
      fileSizeKb: Math.max(1, Math.min(VALIDATION_LIMITS.maxFileSizeKb, Math.ceil(input.fileSizeKb))),
      mimeType: sanitizeString(input.mimeType, 120),
      status: 'uploaded',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (input.expiryDate && input.expiryDate.trim()) {
      payload.expiryDate = sanitizeString(input.expiryDate, 20);
    }
    const ref = await addDoc(collection(db, path), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listCandidateConsultations(uid: string): Promise<ConsultationBooking[]> {
  const path = 'consultations';
  try {
    const q = query(collection(db, path), where('userUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ConsultationBooking, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listUserSupportTickets(uid: string): Promise<SupportTicket[]> {
  const path = 'support_tickets';
  try {
    const q = query(collection(db, path), where('ownerUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SupportTicket, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createSupportTicket(input: {
  ownerUid: string;
  category: SupportTicket['category'];
  subject: string;
  message: string;
}): Promise<{ id: string; ticketCode: string }> {
  const path = 'support_tickets';
  const ticketCode = generateReferenceCode('TKT');
  try {
    const ref = await addDoc(collection(db, path), {
      ticketCode,
      ownerUid: input.ownerUid,
      category: input.category,
      subject: sanitizeString(input.subject, VALIDATION_LIMITS.titleMaxLength),
      message: sanitizeMultiline(input.message, VALIDATION_LIMITS.messageMaxLength),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: ref.id, ticketCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/* ============================================================================
 * EMPLOYER OPERATIONS (Scoped to employerId == uid; jobs require Admin approval)
 * ============================================================================ */

export async function listEmployerJobs(employerUid: string): Promise<JobPosting[]> {
  const path = 'jobs';
  try {
    const q = query(collection(db, path), where('employerId', '==', employerUid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<JobPosting, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listEmployerApplicants(employerUid: string): Promise<JobApplication[]> {
  const path = 'applications';
  try {
    const q = query(
      collection(db, path),
      where('employerId', '==', employerUid),
      where('consentSharedWithEmployer', '==', true),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<JobApplication, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createJobPosting(
  input: Omit<JobPosting, 'id' | 'slug' | 'status' | 'createdAt' | 'updatedAt' | 'featured'> & {
    status: 'pending_approval' | 'published';
    featured?: boolean;
  },
): Promise<{ id: string; slug: string }> {
  const path = 'jobs';
  const baseSlug = slugify(`${input.title}-${input.countrySlug}`) || 'verified-role';
  const uniqueSuffix = Math.random().toString(36).slice(2, 6);
  const slug = `${baseSlug.slice(0, 108)}-${uniqueSuffix}`;
  try {
    const payload: Record<string, unknown> = {
      slug,
      title: sanitizeString(input.title, VALIDATION_LIMITS.titleMaxLength),
      employerId: sanitizeString(input.employerId, VALIDATION_LIMITS.idMaxLength),
      employerName: sanitizeString(input.employerName, VALIDATION_LIMITS.titleMaxLength),
      partnerId: sanitizeString(input.partnerId, VALIDATION_LIMITS.idMaxLength),
      partnerName: sanitizeString(input.partnerName, VALIDATION_LIMITS.titleMaxLength),
      partnerRlNumber: sanitizeString(input.partnerRlNumber.toUpperCase(), VALIDATION_LIMITS.rlNumberMaxLength),
      countrySlug: sanitizeString(input.countrySlug, 80),
      countryName: sanitizeString(input.countryName, 80),
      city: sanitizeString(input.city, 80),
      category: sanitizeString(input.category, 120),
      employmentType: input.employmentType,
      vacancies: Math.max(1, Math.min(500, Math.floor(input.vacancies || 1))),
      salaryMin: Math.max(0, Number(input.salaryMin) || 0),
      salaryMax: Math.max(0, Number(input.salaryMax) || 0),
      salaryCurrency: sanitizeString(input.salaryCurrency.toUpperCase(), 12),
      salaryPeriod: input.salaryPeriod,
      experienceMinYears: Math.max(0, Math.min(40, Number(input.experienceMinYears) || 0)),
      educationRequirement: sanitizeString(input.educationRequirement, 240),
      languageRequirement: sanitizeString(input.languageRequirement, 240),
      visaSponsorshipDetails: sanitizeMultiline(input.visaSponsorshipDetails, 1000),
      description: sanitizeMultiline(input.description, VALIDATION_LIMITS.descriptionMaxLength),
      responsibilities: input.responsibilities.map((s) => sanitizeString(s, 220)).filter(Boolean).slice(0, 12),
      requirements: input.requirements.map((s) => sanitizeString(s, 220)).filter(Boolean).slice(0, 12),
      benefits: input.benefits.map((s) => sanitizeString(s, 220)).filter(Boolean).slice(0, 12),
      requiredDocuments: input.requiredDocuments.map((s) => sanitizeString(s, 180)).filter(Boolean).slice(0, 12),
      deadline: sanitizeString(input.deadline, 20),
      featured: Boolean(input.featured),
      status: input.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (input.verifiedDate) {
      payload.verifiedDate = sanitizeString(input.verifiedDate, 20);
    }
    const ref = await addDoc(collection(db, path), payload);
    return { id: ref.id, slug };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/* ============================================================================
 * ADMIN OPERATIONS (Protected server-side by firestore.rules isAdmin())
 * ============================================================================ */

export async function getAdminOverviewCounts(): Promise<{
  users: number;
  jobs: number;
  applications: number;
  partners: number;
  consultations: number;
  proposals: number;
  inquiries: number;
}> {
  try {
    const [users, jobs, applications, partners, consultations, proposals, inquiries] =
      await Promise.all([
        getCountFromServer(collection(db, 'users')),
        getCountFromServer(collection(db, 'jobs')),
        getCountFromServer(collection(db, 'applications')),
        getCountFromServer(collection(db, 'partners')),
        getCountFromServer(collection(db, 'consultations')),
        getCountFromServer(collection(db, 'employer_proposals')),
        getCountFromServer(collection(db, 'contact_inquiries')),
      ]);
    return {
      users: users.data().count,
      jobs: jobs.data().count,
      applications: applications.data().count,
      partners: partners.data().count,
      consultations: consultations.data().count,
      proposals: proposals.data().count,
      inquiries: inquiries.data().count,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_overview_counts');
  }
}

export async function adminListAllJobs(maxItems = 50): Promise<JobPosting[]> {
  const path = 'jobs';
  try {
    const q = query(collection(db, path), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<JobPosting, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminUpdateJobStatus(
  jobId: string,
  status: JobStatus,
  actorUid: string,
  verifiedDate?: string,
): Promise<void> {
  const path = `jobs/${jobId}`;
  try {
    const patch: Record<string, unknown> = { status, updatedAt: serverTimestamp() };
    if (verifiedDate) patch.verifiedDate = verifiedDate;
    await updateDoc(doc(db, 'jobs', jobId), patch);
    await writeAuditLog({
      actorUid,
      action: `job_status_${status}`,
      targetCollection: 'jobs',
      targetId: jobId,
      summary: `Updated job status to ${status}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminListAllPartners(maxItems = 50): Promise<RecruitingPartner[]> {
  const path = 'partners';
  try {
    const q = query(collection(db, path), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RecruitingPartner, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminCreatePartner(
  input: Omit<RecruitingPartner, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const path = 'partners';
  try {
    const payload: Record<string, unknown> = {
      legalName: sanitizeString(input.legalName, VALIDATION_LIMITS.titleMaxLength),
      rlLicenceNumber: sanitizeString(input.rlLicenceNumber.toUpperCase(), VALIDATION_LIMITS.rlNumberMaxLength),
      licenceStatus: input.licenceStatus,
      validUntil: sanitizeString(input.validUntil, 20),
      verificationSource: sanitizeString(input.verificationSource, 240),
      lastVerifiedDate: sanitizeString(input.lastVerifiedDate, 20),
      authorizedActivities: input.authorizedActivities.map((s) => sanitizeString(s, 140)).filter(Boolean).slice(0, 12),
      officeCity: sanitizeString(input.officeCity, 80),
      agreementStatus: input.agreementStatus,
      createdBy: input.createdBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (input.verificationUrl && input.verificationUrl.trim()) {
      payload.verificationUrl = sanitizeString(input.verificationUrl, VALIDATION_LIMITS.urlMaxLength);
    }
    const ref = await addDoc(collection(db, path), payload);
    await writeAuditLog({
      actorUid: input.createdBy,
      action: 'partner_created',
      targetCollection: 'partners',
      targetId: ref.id,
      summary: `Added partner ${payload.legalName} (${payload.rlLicenceNumber})`,
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminListConsultations(maxItems = 50): Promise<ConsultationBooking[]> {
  const path = 'consultations';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ConsultationBooking, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminUpdateConsultationStatus(
  id: string,
  status: ConsultationBooking['status'],
): Promise<void> {
  const path = `consultations/${id}`;
  try {
    await updateDoc(doc(db, 'consultations', id), { status, updatedAt: serverTimestamp() });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminListApplications(maxItems = 50): Promise<JobApplication[]> {
  const path = 'applications';
  try {
    const q = query(collection(db, path), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<JobApplication, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminUpdateApplicationStatus(
  id: string,
  status: ApplicationStatus,
  nextStepNote: string,
  actorUid: string,
): Promise<void> {
  const path = `applications/${id}`;
  try {
    await updateDoc(doc(db, 'applications', id), {
      status,
      nextStepNote: sanitizeString(nextStepNote, 500),
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actorUid,
      action: `application_status_${status}`,
      targetCollection: 'applications',
      targetId: id,
      summary: `Updated application status to ${status}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminListProposals(maxItems = 50): Promise<EmployerProposal[]> {
  const path = 'employer_proposals';
  try {
    const q = query(collection(db, path), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EmployerProposal, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminListUsers(maxItems = 50): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, path), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as UserProfile), uid: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminListDocuments(maxItems = 50): Promise<CandidateDocument[]> {
  const path = 'documents';
  try {
    const q = query(collection(db, path), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CandidateDocument, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminUpdateDocumentStatus(
  id: string,
  status: CandidateDocument['status'],
  reviewNote: string,
): Promise<void> {
  const path = `documents/${id}`;
  try {
    await updateDoc(doc(db, 'documents', id), {
      status,
      reviewNote: sanitizeString(reviewNote, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminListInquiries(maxItems = 50): Promise<ContactInquiry[]> {
  const path = 'contact_inquiries';
  try {
    const q = query(collection(db, path), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactInquiry, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function writeAuditLog(input: {
  actorUid: string;
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
}): Promise<void> {
  const path = 'audit_logs';
  try {
    await addDoc(collection(db, path), {
      actorUid: sanitizeString(input.actorUid, VALIDATION_LIMITS.idMaxLength),
      action: sanitizeString(input.action, 120),
      targetCollection: sanitizeString(input.targetCollection, 80),
      targetId: sanitizeString(input.targetId, VALIDATION_LIMITS.idMaxLength),
      summary: sanitizeString(input.summary, 500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
