import React from 'react';
import type { JobApplication } from '../../types/domain';

interface DossierRow {
  label: string;
  value?: string | number | null;
  mono?: boolean;
}

function DossierGrid({ title, rows }: { title: string; rows: DossierRow[] }) {
  const populated = rows.filter(
    (r) => r.value !== undefined && r.value !== null && String(r.value).trim() !== '',
  );
  if (populated.length === 0) return null;

  return (
    <div className="pt-5 border-t border-[#EEF2F6]">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-[#5C6F85] mb-3">
        {title}
      </h2>
      <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3 text-xs">
        {populated.map((row) => (
          <div key={row.label} className="bg-[#F5F7FA] border border-[#EEF2F6] p-3">
            <dt className="text-[#5C6F85]">{row.label}</dt>
            <dd
              className={`mt-1 font-medium text-[#10243A] break-words ${
                row.mono ? 'font-mono-data' : ''
              }`}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function ApplicationDossierSection({ app }: { app: JobApplication }) {
  return (
    <div className="space-y-5">
      <DossierGrid
        title="01 · Personal & Contact Details"
        rows={[
          { label: 'Full Name (as on Passport)', value: app.candidateName },
          { label: 'Email Address', value: app.applicantEmail },
          { label: 'Phone / WhatsApp', value: app.applicantPhone, mono: true },
          { label: 'Date of Birth', value: app.dateOfBirth, mono: true },
          { label: 'Nationality', value: app.nationality },
          { label: 'Current City & Country', value: app.currentLocation },
        ]}
      />

      <DossierGrid
        title="02 · Passport Details"
        rows={[
          { label: 'Passport Number', value: app.passportNumber, mono: true },
          { label: 'Issuing Country', value: app.passportIssuingCountry },
          { label: 'Passport Expiry Date', value: app.passportExpiryDate, mono: true },
        ]}
      />

      <DossierGrid
        title="03 · Academic Qualification"
        rows={[
          { label: 'Highest Education Level', value: app.highestEducation },
          { label: 'Degree / Certificate Title', value: app.degreeTitle },
          { label: 'Institution / Board', value: app.institutionName },
          { label: 'Graduation Year', value: app.graduationYear, mono: true },
        ]}
      />

      <DossierGrid
        title="04 · Experience, Language & Availability"
        rows={[
          {
            label: 'Total Experience',
            value:
              typeof app.yearsExperience === 'number'
                ? `${app.yearsExperience} ${app.yearsExperience === 1 ? 'year' : 'years'}`
                : undefined,
            mono: true,
          },
          { label: 'Current / Most Recent Role', value: app.currentJobTitle },
          { label: 'Language Proficiency', value: app.languageProficiency },
          { label: 'Availability / Notice Period', value: app.availability },
          { label: 'Key Skills & Trade Competencies', value: app.skills },
        ]}
      />

      {app.attachedDocuments && app.attachedDocuments.length > 0 && (
        <div className="pt-5 border-t border-[#EEF2F6]">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#5C6F85] mb-3">
            05 · Attached Documents Registered in Private Vault
          </h2>
          <ul className="space-y-2 text-xs">
            {app.attachedDocuments.map((docSummary, idx) => (
              <li
                key={idx}
                className="bg-[#F5F7FA] border border-[#DCE3EC] px-3.5 py-2.5 text-[#10243A] font-mono-data"
              >
                {docSummary}
              </li>
            ))}
          </ul>
        </div>
      )}

      {app.coverNote && (
        <div className="pt-5 border-t border-[#EEF2F6]">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#5C6F85] mb-2">
            Cover Note / Additional Details
          </h2>
          <p className="text-sm text-[#3B4E64] leading-relaxed whitespace-pre-line">
            {app.coverNote}
          </p>
        </div>
      )}
    </div>
  );
}
