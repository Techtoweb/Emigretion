/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { PublicHeader } from './components/layout/PublicHeader';
import { PublicFooter } from './components/layout/PublicFooter';
import { ADMIN_ROLES, ProtectedRoute, STAFF_ROLES } from './components/layout/PortalLayout';

// Homepage & Public Routes (20 routes)
import { HomePage } from './pages/HomePage';
import { JobDetailPage, JobsPage } from './pages/public/JobsPages';
import { JobApplyPage } from './pages/public/JobApplyPage';
import { CountriesPage, CountryDetailPage } from './pages/public/CountriesPages';
import {
  AboutPage,
  HowItWorksPage,
  ImmigrationServicesPage,
  PartnersPage,
  PricingPage,
  RecruitmentServicesPage,
  SuccessStoriesPage,
  WorkPermitPage,
} from './pages/public/InfoServicePages';
import {
  ConsultationPage,
  ContactPage,
  EmployersPage,
  FaqPage,
  ResourceDetailPage,
  ResourcesPage,
  TrackApplicationPage,
} from './pages/public/EngagementPages';

// Candidate Portal (12 routes)
import {
  CandidateApplicationDetailPage,
  CandidateApplicationsPage,
  CandidateAppointmentsPage,
  CandidateDashboardPage,
  CandidateDocumentsPage,
  CandidateJobsPage,
  CandidateModulePlannedPage,
  CandidateProfilePage,
  CandidateSavedJobsPage,
  CandidateSupportPage,
} from './pages/portals/CandidatePortal';

// Employer Portal (8 routes)
import {
  EmployerApplicantDetailPage,
  EmployerApplicantsPage,
  EmployerCreateJobPage,
  EmployerDashboardPage,
  EmployerJobsPage,
  EmployerModulePlannedPage,
  EmployerProfilePage,
} from './pages/portals/EmployerPortal';

// Admin Panel (20 routes)
import {
  AdminApplicationDetailPage,
  AdminApplicationsPage,
  AdminAppointmentsPage,
  AdminCandidatesPage,
  AdminCountriesPage,
  AdminCreateJobPage,
  AdminDocumentsPage,
  AdminEmployersPage,
  AdminJobsPage,
  AdminModulePlannedPage,
  AdminOverviewPage,
  AdminPartnersPage,
} from './pages/portals/AdminPortal';

// Staff Portal (6 routes)
import {
  StaffDashboardPage,
  StaffModulePlannedPage,
  StaffProfilePage,
} from './pages/portals/StaffPortal';

// System, Legal & Architecture Routes (8 + 3 + 1)
import {
  ArchitectureMapPage,
  ForgotPasswordPage,
  LegalDocumentPage,
  LoginPage,
  NotFoundPage,
  RegisterPage,
  UnauthorizedPage,
  VerifyEmailPage,
} from './pages/system/SystemPages';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-[#10243A]">
      <PublicHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* ===============================================================
             * A. PUBLIC WEBSITE (20 ROUTES) + SYSTEM/LEGAL ROUTES
             * ============================================================= */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/jobs" element={<JobsPage />} />
              <Route path="/jobs/:slug" element={<JobDetailPage />} />
              <Route path="/jobs/:slug/apply" element={<JobApplyPage />} />
              <Route path="/countries" element={<CountriesPage />} />
              <Route path="/countries/:slug" element={<CountryDetailPage />} />
              <Route path="/services/recruitment" element={<RecruitmentServicesPage />} />
              <Route path="/services/immigration" element={<ImmigrationServicesPage />} />
              <Route path="/work-permit" element={<WorkPermitPage />} />
              <Route path="/employers" element={<EmployersPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/success-stories" element={<SuccessStoriesPage />} />
              <Route path="/partners" element={<PartnersPage />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/consultation" element={<ConsultationPage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/resources/:slug" element={<ResourceDetailPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/track-application" element={<TrackApplicationPage />} />

              {/* F. System & Additional Legal Routes (8 + 3) */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />
              <Route path="/privacy-policy" element={<LegalDocumentPage docKey="privacy" />} />
              <Route path="/terms-and-conditions" element={<LegalDocumentPage docKey="terms" />} />
              <Route path="/refund-policy" element={<LegalDocumentPage docKey="refund" />} />
              <Route path="/anti-fraud-policy" element={<LegalDocumentPage docKey="antifraud" />} />
              <Route path="/data-deletion" element={<LegalDocumentPage docKey="deletion" />} />
              <Route path="/architecture" element={<ArchitectureMapPage />} />
              <Route path="/not-found" element={<NotFoundPage />} />
            </Route>

            {/* ===============================================================
             * B. CANDIDATE PORTAL (12 PROTECTED ROUTES)
             * ============================================================= */}
            <Route
              path="/candidate/dashboard"
              element={
                <ProtectedRoute allowedRoles={['candidate', 'super_admin']}>
                  <CandidateDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/candidate/profile"
              element={
                <ProtectedRoute allowedRoles={['candidate', 'super_admin']}>
                  <CandidateProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/candidate/documents"
              element={
                <ProtectedRoute allowedRoles={['candidate', 'super_admin']}>
                  <CandidateDocumentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/candidate/jobs"
              element={
                <ProtectedRoute allowedRoles={['candidate', 'super_admin']}>
                  <CandidateJobsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/candidate/saved-jobs"
              element={
                <ProtectedRoute allowedRoles={['candidate', 'super_admin']}>
                  <CandidateSavedJobsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/candidate/applications"
              element={
                <ProtectedRoute allowedRoles={['candidate', 'super_admin']}>
                  <CandidateApplicationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/candidate/applications/:id"
              element={
                <ProtectedRoute allowedRoles={['candidate', 'super_admin']}>
                  <CandidateApplicationDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/candidate/immigration"
              element={
                <ProtectedRoute allowedRoles={['candidate', 'super_admin']}>
                  <CandidateModulePlannedPage
                    title="Immigration Cases"
                    phase={7}
                    description="No active immigration case files are assigned. Case checklists, authorized consultant details (RCIC/MARA/IAA), milestones, and official reference tracking are scheduled in Phase 7."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/candidate/appointments"
              element={
                <ProtectedRoute allowedRoles={['candidate', 'super_admin']}>
                  <CandidateAppointmentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/candidate/payments"
              element={
                <ProtectedRoute allowedRoles={['candidate', 'super_admin']}>
                  <CandidateModulePlannedPage
                    title="Payments & Invoices"
                    phase={8}
                    description="No invoices or payment transactions exist on your account. Automated itemized invoicing, numbered receipts, and refund tracking launch in Phase 8."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/candidate/notifications"
              element={
                <ProtectedRoute allowedRoles={['candidate', 'super_admin']}>
                  <CandidateModulePlannedPage
                    title="Notifications"
                    phase={8}
                    description="You have zero unread alerts. Real-time application, document review, interview, and payment notifications expand in Phase 8."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/candidate/support"
              element={
                <ProtectedRoute allowedRoles={['candidate', 'super_admin']}>
                  <CandidateSupportPage />
                </ProtectedRoute>
              }
            />

            {/* ===============================================================
             * C. EMPLOYER PORTAL (8 PROTECTED ROUTES)
             * ============================================================= */}
            <Route
              path="/employer/dashboard"
              element={
                <ProtectedRoute allowedRoles={['employer', 'super_admin']}>
                  <EmployerDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/employer/profile"
              element={
                <ProtectedRoute allowedRoles={['employer', 'super_admin']}>
                  <EmployerProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/employer/verification"
              element={
                <ProtectedRoute allowedRoles={['employer', 'super_admin']}>
                  <EmployerModulePlannedPage
                    title="Employer Verification"
                    phase={6}
                    description="Upload corporate trade licence and sponsor registration documents once Phase 6 private file signing is enabled. Pending approval history will display here."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/employer/jobs"
              element={
                <ProtectedRoute allowedRoles={['employer', 'super_admin']}>
                  <EmployerJobsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/employer/jobs/new"
              element={
                <ProtectedRoute allowedRoles={['employer', 'super_admin']}>
                  <EmployerCreateJobPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/employer/applicants"
              element={
                <ProtectedRoute allowedRoles={['employer', 'super_admin']}>
                  <EmployerApplicantsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/employer/applicants/:id"
              element={
                <ProtectedRoute allowedRoles={['employer', 'super_admin']}>
                  <EmployerApplicantDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/employer/interviews"
              element={
                <ProtectedRoute allowedRoles={['employer', 'super_admin']}>
                  <EmployerModulePlannedPage
                    title="Interview Management"
                    phase={6}
                    description="No candidate interviews are scheduled yet. Meeting link scheduling, rescheduling, and outcome scoring expand in Phase 6."
                  />
                </ProtectedRoute>
              }
            />

            {/* ===============================================================
             * D. ADMIN PANEL (20 PROTECTED ROUTES)
             * ============================================================= */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                  <AdminOverviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/candidates"
              element={
                <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                  <AdminCandidatesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/candidates/:id"
              element={
                <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                  <AdminModulePlannedPage
                    title="Candidate Dossier"
                    phase={5}
                    description="Detailed candidate profile inspection, officer assignment, and audit trail history expand in Phase 5."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/jobs"
              element={
                <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                  <AdminJobsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/jobs/new"
              element={
                <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                  <AdminCreateJobPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/applications"
              element={
                <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                  <AdminApplicationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/applications/:id"
              element={
                <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                  <AdminApplicationDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/employers"
              element={
                <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                  <AdminEmployersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/employers/:id"
              element={
                <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                  <AdminModulePlannedPage
                    title="Employer Dossier"
                    phase={6}
                    description="Corporate verification records, bilateral contracts, and job history expand in Phase 6."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/immigration"
              element={
                <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                  <AdminModulePlannedPage
                    title="Immigration Case Management"
                    phase={7}
                    description="Consultant assignment, checklist verification, and destination-specific case milestones expand in Phase 7."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/documents"
              element={
                <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                  <AdminDocumentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/partners"
              element={
                <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                  <AdminPartnersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/countries"
              element={
                <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                  <AdminCountriesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/appointments"
              element={
                <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                  <AdminAppointmentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/interviews"
              element={
                <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                  <AdminModulePlannedPage
                    title="Interview Management"
                    phase={6}
                    description="Centralized candidate-employer interview calendar, outcomes, and officer notes expand in Phase 6."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/staff"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <AdminModulePlannedPage
                    title="Staff & RBAC Management"
                    phase={5}
                    description="Provision and revoke internal roles across Super Admin, Operations Manager, Recruitment Officer, Immigration Consultant, Document Officer, Finance Manager, and Support Agent in Phase 5."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/finance"
              element={
                <ProtectedRoute allowedRoles={['super_admin', 'finance_manager']}>
                  <AdminModulePlannedPage
                    title="Finance Management"
                    phase={8}
                    description="Invoices, payment gateway reconciliations, numbered receipts, and refund approval workflows expand in Phase 8."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                  <AdminModulePlannedPage
                    title="Reports & Analytics"
                    phase={8}
                    description="Exportable candidate, country, partner licence expiry, and financial compliance reports expand in Phase 8."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/cms"
              element={
                <ProtectedRoute allowedRoles={ADMIN_ROLES}>
                  <AdminModulePlannedPage
                    title="CMS Management"
                    phase={7}
                    description="Editorial management for consent-verified stories, official resource articles, FAQs, and footer disclosures expands in Phase 7."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <AdminModulePlannedPage
                    title="System Settings"
                    phase={10}
                    description="Verified office address, official phone/WhatsApp lines, MFA enforcement, backup configuration, and payment keys expand in Phase 10."
                  />
                </ProtectedRoute>
              }
            />

            {/* ===============================================================
             * E. STAFF PORTAL (6 PROTECTED ROUTES)
             * ============================================================= */}
            <Route
              path="/staff/dashboard"
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES}>
                  <StaffDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/staff/tasks"
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES}>
                  <StaffModulePlannedPage
                    title="Assigned Tasks"
                    description="Prioritized screening, document verification, and compliance follow-up tasks assigned to your account."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/staff/candidates"
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES}>
                  <StaffModulePlannedPage
                    title="My Candidates"
                    description="Least-privilege view listing strictly the candidates explicitly assigned to you."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/staff/applications"
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES}>
                  <StaffModulePlannedPage
                    title="My Applications"
                    description="Authorized recruitment files assigned to you for screening and interview coordination."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/staff/appointments"
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES}>
                  <StaffModulePlannedPage
                    title="My Appointments"
                    description="Assigned advisory consultation sessions and meeting schedules."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/staff/profile"
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES}>
                  <StaffProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Catch-all 404 */}
            <Route element={<PublicLayout />}>
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
