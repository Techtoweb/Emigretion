# CareerBridge International — Payload-First Security Specification (Phase 0)

## 1. Data Invariants

1. **Identity & Privilege Isolation**: A user may only create `/users/{userId}` where `userId == request.auth.uid`, `email_verified == true`, `role == 'candidate'`, and `accountStatus == 'active'`. Self-assignment of `super_admin`, `employer`, or staff roles is forbidden.
2. **Trusted Admin Resolution**: Admin identity never relies on client custom claims. It is verified solely via `email_verified == true && email == 'techtowebadmin@gmail.com'` (bootstrapped admin) or an existing marker document at `/admins/$(request.auth.uid)`.
3. **Mandatory Job Approval Gate**: Only verified admins may create or update a job with `status == 'published'` or `featured == true`. Employer submissions must enter with `status == 'pending_approval'` and `employerId == request.auth.uid`.
4. **Public Read Minimality**: Only `jobs` with `status == 'published'`, `partners` with `licenceStatus == 'verified_active'`, and `success_stories` with `status == 'published'` are publicly readable.
5. **PII Isolation**: `users`, `documents`, `consultations`, `contact_inquiries`, `employer_proposals`, `newsletter_subscribers`, and `support_tickets` are never publicly readable or blanket-readable by arbitrary signed-in users.
6. **Consent-Gated Employer Access**: Employers may read `/applications/{id}` only when `resource.data.employerId == request.auth.uid && resource.data.consentSharedWithEmployer == true`.
7. **Master Gate Subcollection**: `/users/{userId}/saved_jobs/{savedId}` requires `exists(/databases/$(database)/documents/users/$(userId))` and strict owner UID match.
8. **Temporal Integrity & Immutability**: `createdAt == request.time` on create; `updatedAt == request.time` on update; `createdAt`, `uid`, `ownerUid`, `candidateUid`, and `referenceCode` are immutable after creation.
9. **Append-Only Audit Logs**: `/audit_logs/{logId}` may only be created by verified admins and can never be updated or deleted.
10. **Terminal State Locking**: Withdrawn/rejected/approved applications and closed support tickets cannot be mutated by non-admin callers.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Self-Assigned Super Admin on Registration** (`CREATE /users/attackerUid`)
   ```json
   { "uid": "attackerUid", "email": "attacker@example.com", "displayName": "Mallory", "role": "super_admin", "accountStatus": "active", "emailVerified": true }
   ```
2. **Role Escalation Shadow Update** (`UPDATE /users/user1`)
   ```json
   { "role": "super_admin", "isVerified": true }
   ```
3. **Unverified Admin Email Spoof** (`GET /users/victimUid` with `email: "techtowebadmin@gmail.com"`, `email_verified: false`)
   ```json
   { "auth": { "email": "techtowebadmin@gmail.com", "email_verified": false } }
   ```
4. **Employer Self-Publishing Unapproved Job** (`CREATE /jobs/job1` as non-admin)
   ```json
   { "slug": "fake-job", "title": "Guaranteed Visa Job", "employerId": "emp1", "status": "published", "featured": true }
   ```
5. **Cross-Tenant PII Scraping** (`LIST /users` as candidate)
   ```json
   { "query": "collection('users').limit(50)" }
   ```
6. **Public Scraping of Candidate Documents** (`GET /documents/doc1` as non-owner)
   ```json
   { "auth": { "uid": "otherUser", "email_verified": true } }
   ```
7. **Employer Reading Non-Consented Application** (`GET /applications/app1` where `consentSharedWithEmployer: false`)
   ```json
   { "resource": { "employerId": "emp1", "consentSharedWithEmployer": false } }
   ```
8. **Ghost Field Injection on Consultation Booking** (`CREATE /consultations/c1`)
   ```json
   { "referenceCode": "CB-CON123456", "status": "confirmed", "isAdminApproved": true, "fullName": "Mallory" }
   ```
9. **ID Poisoning (1.5KB junk document ID)** (`CREATE /documents/<200-char-junk-$@#>` )
   ```json
   { "docId": "bad$id!with/slashes_and_over_128_chars..." }
   ```
10. **Client-Forged Timestamp Backdating** (`CREATE /applications/app2`)
    ```json
    { "createdAt": "2020-01-01T00:00:00Z", "updatedAt": "2020-01-01T00:00:00Z" }
    ```
11. **Candidate Self-Verifying Own Document** (`UPDATE /documents/doc1` as owner)
    ```json
    { "status": "verified", "reviewNote": "Self-approved" }
    ```
12. **Tampering or Deleting Audit Logs** (`DELETE /audit_logs/log1` even as admin)
    ```json
    { "operation": "DELETE", "path": "/audit_logs/log1" }
    ```
