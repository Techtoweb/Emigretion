import type { ResourceArticle } from '../types/domain';

export const CORE_SERVICES = [
  {
    index: '01',
    title: 'International Recruitment',
    slug: '/services/recruitment',
    summary:
      'End-to-end candidate screening, competency verification, employer coordination, and departure briefing routed exclusively through RL-licensed Bangladesh partner agencies.',
    deliverables: [
      'Pre-screening against verified employer specifications',
      'Structured employer interview coordination',
      'Licensed RL-partner handoff for regulated clearance',
    ],
  },
  {
    index: '02',
    title: 'Immigration Consultancy',
    slug: '/services/immigration',
    summary:
      'Pathway research, document organization, and referral to jurisdiction-authorized consultants (RCIC, MARA, IAA, or regulated lawyers where legally required).',
    deliverables: [
      'Honest eligibility review using published official criteria',
      'Document attestation & translation checklist planning',
      'Clear jurisdictional boundary disclosure before payment',
    ],
  },
  {
    index: '03',
    title: 'Work Permit Guidance',
    slug: '/work-permit',
    summary:
      'Country-specific checklists explaining employer sponsorship rules, LMIA/CoS/COE/Qiwa documentation, and how to detect unauthorized offers.',
    deliverables: [
      'Official sponsor registry verification steps',
      'Contract clause & wage-floor cross-check guidance',
      'Medical, police clearance, and embassy readiness prep',
    ],
  },
  {
    index: '04',
    title: 'CV & Career Services',
    slug: '/services/recruitment#cv-services',
    summary:
      'Region-adapted CV formatting (European Europass, Canadian/UK concise resumes, Japanese rirekisho orientation) and structured interview readiness.',
    deliverables: [
      'ATS-readable international CV restructuring',
      'Occupation-code & credential mapping review',
      'Mock technical and behavioural interview coaching',
    ],
  },
] as const;

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Profile & Eligibility Assessment',
    description:
      'Create a private candidate account or book an advisory session. We evaluate your qualifications, verified experience, and language level against published destination requirements.',
    duration: 'Initial review',
  },
  {
    step: '02',
    title: 'Private Document Verification',
    description:
      'Organize academic transcripts, experience certificates, language scores, and passport records inside a restricted vault. Sensitive identity files are never published publicly.',
    duration: 'Document stage',
  },
  {
    step: '03',
    title: 'Verified Vacancy Matching',
    description:
      'Apply only to admin-approved job requisitions that clearly display the legal employer entity and the responsible BMET-registered RL-licensed recruiting partner.',
    duration: 'Matching stage',
  },
  {
    step: '04',
    title: 'Employer Interviews & Contract Review',
    description:
      'Attend direct interviews with the overseas employer. Before signing, review gross compensation, deductions, accommodation terms, and return-ticket provisions.',
    duration: 'Selection stage',
  },
  {
    step: '05',
    title: 'RL-Partner Processing & Departure',
    description:
      'Regulated visa processing, BMET smart-card clearance, medical checks, and pre-departure orientation are completed strictly by the authorized licensed recruiting agency.',
    duration: 'Deployment stage',
  },
] as const;

export interface PricingServiceItem {
  id: string;
  category: 'Advisory & Career' | 'Immigration Guidance' | 'Regulated Recruitment' | 'Employer Solutions';
  name: string;
  feeStructure: string;
  targetAudience: string;
  inclusions: string[];
  exclusions: string[];
  refundNote: string;
}

export const PRICING_CATALOGUE: PricingServiceItem[] = [
  {
    id: 'initial-consultation',
    category: 'Advisory & Career',
    name: 'Initial Career & Pathway Consultation (45 min)',
    feeStructure: 'Published prior to booking confirmation · Quote on request',
    targetAudience: 'Candidates exploring target countries & eligibility',
    inclusions: [
      '45-minute structured session with an advisor',
      'Written summary citing official government portal links',
      'Gap analysis covering language, credentials, and licensing',
    ],
    exclusions: [
      'Does not include a job offer or visa filing',
      'Does not substitute for regulated legal advice where restricted',
    ],
    refundNote: 'Full refund or free reschedule with 24+ hours written notice before the session.',
  },
  {
    id: 'cv-readiness',
    category: 'Advisory & Career',
    name: 'International CV & Document Formatting Pack',
    feeStructure: 'Fixed written quote after document scope review',
    targetAudience: 'Skilled candidates preparing for overseas employer screening',
    inclusions: [
      'Destination-compliant CV restructuring (CA/UK/EU/JP formats)',
      'Cover letter template tailored to verified job categories',
      'Document completeness & attestation checklist',
    ],
    exclusions: [
      'Third-party translation, notarization, or MOFA attestation fees',
      'Educational Credential Assessment (ECA) authority fees',
    ],
    refundNote: 'Pro-rata refund if cancelled before first draft delivery.',
  },
  {
    id: 'immigration-coordination',
    category: 'Immigration Guidance',
    name: 'Document Coordination & Authorized Consultant Referral',
    feeStructure: 'Milestone-based written engagement agreement',
    targetAudience: 'Applicants pursuing formal work permit or skilled streams',
    inclusions: [
      'Written service agreement defining exact permitted scope',
      'Direct referral to authorized RCIC / MARA / IAA practitioner where required',
      'Structured milestone checklist inside the Candidate Portal',
    ],
    exclusions: [
      'Government visa application, biometrics, and embassy fees (paid directly to authorities)',
      'Panel-physician medical exam and police clearance charges',
    ],
    refundNote: 'Unstarted milestone fees remain refundable per our Refund Policy.',
  },
  {
    id: 'regulated-recruitment',
    category: 'Regulated Recruitment',
    name: 'Overseas Employment Placement (Via Licensed RL Partner)',
    feeStructure: 'Governed by statutory BMET caps & destination zero-fee laws',
    targetAudience: 'Candidates selected for verified international vacancies',
    inclusions: [
      'Written disclosure of the exact RL-licensed recruiting partner',
      'Official receipt for every permitted charge—no cash without receipt',
      'Zero illegal recruitment fee charging for employer-paid jurisdictions',
    ],
    exclusions: [
      'CareerBridge International never charges fees for unverified job offers or LMIA/CoS issuance',
    ],
    refundNote: 'Subject to statutory Bangladesh migration laws and written RL-partner terms.',
  },
  {
    id: 'employer-hiring',
    category: 'Employer Solutions',
    name: 'International Employer Recruitment Mandate',
    feeStructure: 'Custom corporate proposal after company verification',
    targetAudience: 'Verified overseas employers hiring skilled cohorts',
    inclusions: [
      'Corporate compliance verification & RL-partner agreement setup',
      'Structured candidate sourcing, shortlisting, and skills checks',
      'Interview scheduling portal & deployment tracking',
    ],
    exclusions: [
      'Government sponsorship fees paid directly by the employer (e.g., LMIA, ISC)',
    ],
    refundNote: 'Defined in the countersigned Employer Master Services Agreement.',
  },
];

export interface FaqItem {
  id: string;
  category: 'Recruitment' | 'Jobs' | 'Documents' | 'Payments' | 'Immigration';
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-rl-licence',
    category: 'Recruitment',
    question: 'Is CareerBridge International itself a licensed recruiting agency?',
    answer:
      'No. CareerBridge International is an independent recruitment platform and consultancy (working name, not associated with Teck To Web). Regulated overseas recruitment activities in Bangladesh—including demand attestation, visa processing, and BMET emigration clearance—are conducted strictly through verified, BMET-registered partner agencies holding valid RL licences. Every verified vacancy names the responsible RL partner.',
  },
  {
    id: 'faq-verify-jobs',
    category: 'Jobs',
    question: 'Why might the job board show few or no vacancies initially?',
    answer:
      'We maintain a strict zero-fabrication policy. Unlike directories that scrape expired or unverified ads, every job posted on CareerBridge International must be submitted by a verified employer, linked to an active RL-licensed partner, and approved by our Admin compliance team before appearing publicly.',
  },
  {
    id: 'faq-guarantee',
    category: 'Immigration',
    question: 'Do you guarantee job offers, work permits, or visa approvals?',
    answer:
      'Never. Hiring decisions belong solely to the overseas employer, and work permit or visa decisions belong exclusively to the destination country’s government authorities. Any person or agent claiming a 100% guaranteed visa should be treated as a fraud risk.',
  },
  {
    id: 'faq-fees-transparency',
    category: 'Payments',
    question: 'How are service fees handled and what receipts do I receive?',
    answer:
      'Every paid advisory or career service requires a written fee schedule stating inclusions, exclusions, and refund conditions before payment. For employer-paid jurisdictions (such as Canadian LMIA or UK Certificate of Sponsorship fees), candidates are never charged prohibited employer costs. Every transaction receives an official invoice and receipt.',
  },
  {
    id: 'faq-document-privacy',
    category: 'Documents',
    question: 'Are my passport or National ID documents ever made public?',
    answer:
      'No. Candidate identity documents, passport numbers, contact details, and private application files are never exposed via public URLs or unauthenticated tracking pages. Access is strictly isolated by role-based access control (RBAC) and requires explicit candidate consent before sharing with a prospective employer.',
  },
  {
    id: 'faq-employer-approval',
    category: 'Jobs',
    question: 'Can overseas employers publish job ads immediately after signing up?',
    answer:
      'No. All employer-submitted requisitions enter a mandatory Pending Approval queue. Our Admin team verifies corporate registration, wage alignment, sponsorship legality, and RL-partner assignment before any vacancy becomes public.',
  },
  {
    id: 'faq-immigration-scope',
    category: 'Immigration',
    question: 'Who is allowed to give paid immigration advice for Canada, Australia, or New Zealand?',
    answer:
      'Regulated immigration advice is restricted by law in those jurisdictions to licensed practitioners—such as CICC-regulated RCICs (Canada), MARA-registered agents (Australia), IAA-licensed advisers (New Zealand), or qualified lawyers. Our platform publishes general official guidance and routes regulated representation strictly to authorized professionals.',
  },
  {
    id: 'faq-eps-korea',
    category: 'Recruitment',
    question: 'Can I apply for the South Korea EPS (E-9) visa through CareerBridge?',
    answer:
      'No. South Korea’s EPS (E-9) program in Bangladesh is exclusively government-to-government through BOESL (boesl.gov.bd). Private agencies cannot sell or broker EPS slots. We provide free official links so candidates avoid fraudulent intermediaries.',
  },
  {
    id: 'faq-doc-statuses',
    category: 'Documents',
    question: 'What do the document verification statuses mean in the Candidate Portal?',
    answer:
      'Documents move through five transparent states: Uploaded (metadata registered by candidate), Pending (assigned for officer review), Verified (confirmed legible and complete against checklist), Rejected (requires correction or re-upload with written reason), and Expired (validity date passed, e.g., passport or language test).',
  },
  {
    id: 'faq-refunds',
    category: 'Payments',
    question: 'What happens if a visa is refused by an embassy?',
    answer:
      'Government visa application fees, biometrics charges, medical exams, and police clearance costs paid to third parties are governed by those authorities’ policies and are normally non-refundable. Our advisory fee refund conditions are stated explicitly in our Refund Policy and signed engagement terms.',
  },
];

export const RESOURCE_ARTICLES: ResourceArticle[] = [
  {
    slug: 'verify-bangladesh-rl-licence-bmet',
    title: 'How to Verify a Bangladesh Recruiting Agency RL Licence Before Paying Any Fee',
    category: 'Compliance & Safety',
    author: 'Compliance & Standards Desk',
    authorRole: 'CareerBridge Editorial Team',
    publishedDate: '2026-11-18',
    updatedDate: '2026-12-08',
    readMinutes: 5,
    featured: true,
    excerpt:
      'A practical step-by-step guide to checking Recruiting Licence (RL) status, demand letter attestation, and emigration clearance through official BMET channels.',
    sections: [
      {
        heading: 'Why RL Licence Verification Comes First',
        paragraphs: [
          'Under Bangladesh’s Overseas Employment and Migrants Act, regulated recruitment for overseas employment must be performed by entities holding an active Recruiting Licence (RL) issued by the Ministry of Expatriates’ Welfare and Overseas Employment, or through authorized state agencies such as BOESL.',
          'Before surrendering your original passport or paying any deposit, verify the legal agency name, exact RL number, office address, and active validity status directly via official government portals.',
        ],
      },
      {
        heading: 'Four Verification Steps Every Candidate Should Complete',
        paragraphs: [
          'Do not rely solely on photocopied wall certificates or social media screenshots. Perform each check independently:',
        ],
        bullets: [
          'Look up the four-digit RL number on the official BMET portal (bmet.gov.bd) and confirm the status is Active—not suspended, cancelled, or expired.',
          'Confirm the person speaking with you works at the registered office address listed in BMET records, rather than an unregistered sub-agent.',
          'Request the written employer demand letter and verify whether Bangladesh mission attestation applies to your destination country.',
          'Insist on itemized bank transfers or official numbered receipts showing the legal agency name and RL number.',
        ],
      },
      {
        heading: 'Red Flags of Unauthorized Recruitment',
        paragraphs: [
          'Walk away immediately if an intermediary guarantees 100% visa approval, asks you to travel on a tourist visa to work later, demands cash fees with no written receipt, or refuses to disclose the employer’s verifiable legal name.',
        ],
      },
    ],
    officialReferences: [
      { label: 'Bureau of Manpower, Employment and Training (BMET)', url: 'https://bmet.gov.bd/' },
      { label: 'Ministry of Expatriates’ Welfare & Overseas Employment', url: 'https://probashi.gov.bd/' },
      { label: 'Bangladesh Overseas Employment & Services Ltd. (BOESL)', url: 'https://boesl.gov.bd/' },
    ],
  },
  {
    slug: 'understanding-employer-sponsored-work-permits',
    title: 'Employer-Sponsored Work Permits Explained: LMIA, CoS, COE, and Qiwa',
    category: 'Work Permits',
    author: 'Global Mobility Research Unit',
    authorRole: 'CareerBridge Editorial Team',
    publishedDate: '2026-11-26',
    updatedDate: '2026-12-08',
    readMinutes: 6,
    featured: true,
    excerpt:
      'Comparing the four most common official authorization documents overseas employers must secure before a candidate can apply for a work visa.',
    sections: [
      {
        heading: 'A Job Offer Alone Is Not a Work Permit',
        paragraphs: [
          'A private PDF offer letter from a company does not automatically grant permission to cross a border and work. In almost all regulated destinations, the employer must first obtain a government-issued authorization proving the business is eligible to sponsor foreign talent.',
        ],
      },
      {
        heading: 'Key Sponsorship Instruments by Destination',
        paragraphs: [
          'Understanding the exact document required for your target country protects you from fabricated templates:',
        ],
        bullets: [
          'Canada — LMIA (Labour Market Impact Assessment): Issued by ESDC to the Canadian employer unless the position qualifies under an LMIA-exempt program.',
          'United Kingdom — CoS (Certificate of Sponsorship): An electronic reference number generated by a Home Office-licensed sponsor, never a paper certificate for sale.',
          'Japan — COE (Certificate of Eligibility): Applied for inside Japan by the accepting company through the Immigration Services Agency before embassy visa filing.',
          'Saudi Arabia — Qiwa Contract & Enjaz/MOFA Visa Authorization: Digitally registered contract authenticated through MHRSD’s Qiwa portal.',
        ],
      },
    ],
    officialReferences: [
      { label: 'IRCC Work Permit Official Portal (Canada)', url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada.html' },
      { label: 'GOV.UK Licensed Sponsor Register', url: 'https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers' },
      { label: 'Immigration Services Agency of Japan', url: 'https://www.moj.go.jp/isa/index.html' },
      { label: 'Qiwa Official Platform (Saudi Arabia)', url: 'https://www.qiwa.sa/en' },
    ],
  },
  {
    slug: 'preparing-international-standard-cv',
    title: 'Preparing an International-Standard CV: Regional Rules for Europe, Canada, and Japan',
    category: 'Career Preparation',
    author: 'Candidate Readiness Desk',
    authorRole: 'CareerBridge Editorial Team',
    publishedDate: '2026-12-01',
    updatedDate: '2026-12-08',
    readMinutes: 4,
    excerpt:
      'How photo policies, date formats, occupation keywords, and document length expectations differ across major overseas hiring markets.',
    sections: [
      {
        heading: 'One CV Template Rarely Fits Every Corridor',
        paragraphs: [
          'Hiring managers in Toronto, Frankfurt, London, and Tokyo apply very different screening conventions. Sending a five-page biodata document containing family details and marital status can weaken an otherwise strong application in North America or the UK.',
        ],
      },
      {
        heading: 'Essential Adjustments by Region',
        paragraphs: [
          'Adapt structure and personal data carefully before submitting through verified employer portals:',
        ],
        bullets: [
          'Canada, UK, Australia, New Zealand: 2 pages maximum, reverse-chronological, measurable achievements, NO photograph, NO date of birth, NO marital status or religion.',
          'Germany & EU: Clean tabular Lebenslauf (or Europass structure) with exact month/year dates, clear academic recognition note, and certified language CEFR level.',
          'Japan: Standard structured rirekisho plus shokumu-keirekisho detailing technical tools, JLPT/JFT level, and continuous employment dates without unexplained gaps.',
        ],
      },
    ],
    officialReferences: [
      { label: 'Europass Official CV Framework', url: 'https://europa.eu/europass/en' },
      { label: 'Make it in Germany — Application Guide', url: 'https://www.make-it-in-germany.com/en/working-in-germany/job-application' },
    ],
  },
  {
    slug: 'document-checklist-before-overseas-application',
    title: 'Building a Clean Pre-Application Document File: Passport, Education & Experience',
    category: 'Career Preparation',
    author: 'Document Verification Unit',
    authorRole: 'CareerBridge Editorial Team',
    publishedDate: '2026-12-04',
    updatedDate: '2026-12-08',
    readMinutes: 4,
    excerpt:
      'Avoid avoidable embassy delays by aligning name spellings, passport validity, employment reference letters, and attestation sequences early.',
    sections: [
      {
        heading: 'Resolve Name & Date Discrepancies Early',
        paragraphs: [
          'Minor spelling differences between your National ID, SSC/HSC certificates, university transcripts, and machine-readable passport frequently cause delays during credential assessment or embassy verification.',
        ],
      },
      {
        heading: 'What a Strong Employment Reference Letter Contains',
        paragraphs: [
          'Immigration officers generally require more than a one-line experience certificate. Request letters printed on official company letterhead including:',
        ],
        bullets: [
          'Exact job title, start and end dates, and weekly working hours',
          'Bullet list of core day-to-day duties matching your actual occupation',
          'Annual or monthly compensation confirmation where required by stream',
          'Full name, title, verifiable business email/phone, and signature of your supervisor or HR manager',
        ],
      },
    ],
    officialReferences: [
      { label: 'Ministry of Foreign Affairs Bangladesh — Attestation Info', url: 'https://mofa.gov.bd/' },
    ],
  },
];

export const LEGAL_DOCUMENTS: Record<
  string,
  {
    title: string;
    lastUpdated: string;
    summary: string;
    sections: { heading: string; body: string[] }[];
  }
> = {
  privacy: {
    title: 'Privacy Policy',
    lastUpdated: '2026-12-08',
    summary:
      'Explains how CareerBridge International collects, isolates, stores, and deletes candidate, employer, and visitor data.',
    sections: [
      {
        heading: '1. Data Controller & Independent Status',
        body: [
          'CareerBridge International (working name) operates as an independent international recruitment and immigration consultancy platform. It is not affiliated with Teck To Web.',
          'We process only the personal information necessary to deliver candidate readiness, verified job application routing, employer verification, and consultation scheduling.',
        ],
      },
      {
        heading: '2. Strict Isolation of Sensitive Identity Documents',
        body: [
          'Passports, National IDs, academic certificates, police clearances, and medical records are treated as strictly confidential. No identity document is ever assigned a public URL or indexed by search engines.',
          'Application tracking outside an authenticated session never returns personally identifiable details such as phone numbers, email addresses, passport digits, or home addresses.',
        ],
      },
      {
        heading: '3. Consent-Based Employer & Partner Sharing',
        body: [
          'Your application details are shared with a prospective employer or RL-licensed recruiting partner only when you actively submit an application or authorize a case handoff.',
        ],
      },
      {
        heading: '4. Data Retention & Erasure Rights',
        body: [
          'You may request export, correction, or deletion of your account and records at any time via the Data Deletion page (/data-deletion), subject to statutory compliance record-keeping obligations.',
        ],
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    lastUpdated: '2026-12-08',
    summary:
      'Governs access to the CareerBridge International website, candidate portal, employer portal, and advisory services.',
    sections: [
      {
        heading: '1. Platform Role & Regulated Recruiting Partners',
        body: [
          'CareerBridge International does not represent itself as a government authority or as holding a recruiting licence unless explicitly published with verifiable government documentation. Regulated overseas recruitment activities in Bangladesh are executed exclusively through verified RL-licensed partner agencies.',
        ],
      },
      {
        heading: '2. No Guarantee of Employment or Visa Approval',
        body: [
          'All hiring decisions rest exclusively with the verifying overseas employer. All work permit, LMIA, sponsorship, and visa determinations rest solely with the relevant national immigration authority.',
        ],
      },
      {
        heading: '3. Prohibited Conduct',
        body: [
          'Users may not upload forged credentials, submit fabricated job vacancies, misrepresent employment history, charge unauthorized fees to candidates, or attempt unauthorized access to another user’s portal data.',
        ],
      },
    ],
  },
  refund: {
    title: 'Refund Policy',
    lastUpdated: '2026-12-08',
    summary:
      'Transparent refund eligibility criteria for advisory consultations, career services, and third-party authority fees.',
    sections: [
      {
        heading: '1. Written Fee Disclosure Before Payment',
        body: [
          'No fee is due unless accompanied by a written service specification detailing inclusions, exclusions, milestones, and refund terms.',
        ],
      },
      {
        heading: '2. Advisory & Consultation Bookings',
        body: [
          'Paid consultation appointments cancelled or rescheduled at least 24 hours prior to the confirmed time qualify for a full refund or no-fee rebooking. Completed sessions are non-refundable.',
        ],
      },
      {
        heading: '3. Milestone Services & Third-Party Charges',
        body: [
          'Unstarted advisory milestones remain refundable upon written cancellation. Government embassy fees, biometrics charges, credential assessments, language exams, medical fees, and translation costs paid to third parties cannot be refunded by CareerBridge International.',
        ],
      },
    ],
  },
  antifraud: {
    title: 'Anti-Fraud & Ethical Recruitment Policy',
    lastUpdated: '2026-12-08',
    summary:
      'Zero-tolerance policy against fake job offers, prohibited recruitment fees, unauthorized sub-agents, and document forgery.',
    sections: [
      {
        heading: '1. Zero Fabricated Jobs or Offer Letters',
        body: [
          'Every public vacancy must pass Admin review confirming employer legitimacy and an active RL-licensed partner arrangement. Unverified listings are never published.',
        ],
      },
      {
        heading: '2. Prohibited Fees & Receipts',
        body: [
          'We prohibit charging workers employer-obligated sponsorship costs (such as Canadian LMIA fees or UK Immigration Skills Charges). Never pay cash to any individual without an official written invoice and numbered receipt from the named legal entity.',
        ],
      },
      {
        heading: '3. Reporting Suspected Fraud',
        body: [
          'If anyone using the CareerBridge International name offers a guaranteed visa, requests payment to a personal mobile wallet without an invoice, or claims to bypass official embassy queues, report the incident immediately through /contact or your Candidate Support Center.',
        ],
      },
    ],
  },
  deletion: {
    title: 'Data Deletion Request',
    lastUpdated: '2026-12-08',
    summary:
      'Instructions and timeline for permanently deleting your account profile and private document records.',
    sections: [
      {
        heading: '1. How to Request Account & Data Deletion',
        body: [
          'Signed-in users may submit a deletion request via Candidate Support (/candidate/support) under the Account category, or via the Contact page (/contact) using the exact email address linked to their account.',
        ],
      },
      {
        heading: '2. Verification & Processing Window',
        body: [
          'To protect against unauthorized deletion, identity confirmation is required before erasure. Confirmed deletion requests are processed within 14 business days, excluding records strictly required to be retained for statutory audit or anti-fraud compliance.',
        ],
      },
    ],
  },
};
