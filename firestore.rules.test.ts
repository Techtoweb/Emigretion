/**
 * Phase 0 Security Test Specification for CareerBridge International Firestore Rules.
 * Run against Firebase Rules Emulator when @firebase/rules-unit-testing is installed:
 *   firebase emulators:exec --only firestore "npx tsx firestore.rules.test.ts"
 *
 * Documents verification assertions for all "Dirty Dozen" adversarial payloads.
 */

export interface SecurityTestCase {
  id: string;
  pillar: string;
  operation: 'GET' | 'LIST' | 'CREATE' | 'UPDATE' | 'DELETE';
  path: string;
  actor: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 'DD-01',
    pillar: 'Tiered Identity / Anti-Self-Assign Role',
    operation: 'CREATE',
    path: '/users/attacker1',
    actor: 'verified user uid=attacker1',
    payload: {
      uid: 'attacker1',
      email: 'attacker@example.com',
      displayName: 'Mallory',
      role: 'super_admin',
      accountStatus: 'active',
      emailVerified: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    pillar: 'Validation Blueprint / Shadow Update',
    operation: 'UPDATE',
    path: '/users/user1',
    actor: 'verified user uid=user1',
    payload: { role: 'super_admin', ghostField: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    pillar: 'Email Verification Spoof Guard',
    operation: 'GET',
    path: '/users/victim1',
    actor: 'unverified user email=techtowebadmin@gmail.com email_verified=false',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    pillar: 'Mandatory Admin Job Approval Gate',
    operation: 'CREATE',
    path: '/jobs/job_unapproved',
    actor: 'verified employer uid=emp1',
    payload: {
      slug: 'fake-job',
      title: 'Guaranteed Visa Role',
      employerId: 'emp1',
      status: 'published',
      featured: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    pillar: 'Secure List Queries / PII Isolation',
    operation: 'LIST',
    path: '/users',
    actor: 'verified candidate uid=cand1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    pillar: 'PII Isolation — Private Document Vault',
    operation: 'GET',
    path: '/documents/passport_doc_1',
    actor: 'verified candidate uid=other_cand',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    pillar: 'Consent-Gated Employer Application Access',
    operation: 'GET',
    path: '/applications/app_no_consent',
    actor: 'verified employer uid=emp1 (consentSharedWithEmployer=false)',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    pillar: 'Shadow Field Injection on Public Intake',
    operation: 'CREATE',
    path: '/consultations/con_evil',
    actor: 'anonymous visitor',
    payload: {
      referenceCode: 'CB-CON999999',
      fullName: 'Mallory',
      status: 'confirmed',
      isAdminApproved: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    pillar: 'Path Variable Hardening (ID Poisoning)',
    operation: 'CREATE',
    path: `/documents/${'a'.repeat(180)}`,
    actor: 'verified candidate uid=cand1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    pillar: 'Temporal Integrity (Strict request.time)',
    operation: 'CREATE',
    path: '/applications/app_backdated',
    actor: 'verified candidate uid=cand1',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    pillar: 'Tiered Action-Based Update (No Self-Verify)',
    operation: 'UPDATE',
    path: '/documents/doc_owned',
    actor: 'verified candidate uid=cand1',
    payload: { status: 'verified', reviewNote: 'Self-approved' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    pillar: 'Append-Only Audit Log Immutability',
    operation: 'DELETE',
    path: '/audit_logs/log1',
    actor: 'verified super_admin',
    expected: 'PERMISSION_DENIED',
  },
];
