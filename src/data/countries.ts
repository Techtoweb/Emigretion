import type { CountryGuide } from '../types/domain';

export const DESTINATION_COUNTRIES: CountryGuide[] = [
  {
    slug: 'canada',
    name: 'Canada',
    isoCode: 'CA',
    region: 'North America',
    capital: 'Ottawa',
    currency: 'CAD',
    officialLanguages: ['English', 'French'],
    imageUrl: '/src/assets/images/dest_canada_toronto_1796759663856.jpg',
    summary: 'Employer-sponsored LMIA work permits, provincial nominee streams, and regulated skilled worker programs.',
    overview:
      'Canada operates structured federal and provincial economic pathways administered by Immigration, Refugees and Citizenship Canada (IRCC) alongside Employment and Social Development Canada (ESDC). Employer-specific work permits generally require a positive Labour Market Impact Assessment (LMIA) unless covered by an International Mobility Program exemption.',
    keyCategories: [
      'Healthcare & Nursing',
      'Engineering & Construction',
      'Information Technology',
      'Manufacturing & Skilled Trades',
      'Agriculture & Food Processing',
    ],
    wageGuidanceNote:
      'Minimum and prevailing wages vary by province and National Occupational Classification (NOC) TEER code. Verify current median hourly wages directly through the official Government of Canada Job Bank before accepting any employment offer.',
    workPermitStreams: [
      {
        name: 'Temporary Foreign Worker Program (TFWP)',
        authority: 'IRCC & ESDC',
        summary: 'Employer-specific permit requiring a positive LMIA demonstrating genuine local labour need.',
        sponsorshipRequired: true,
      },
      {
        name: 'Global Talent Stream (GTS)',
        authority: 'ESDC / IRCC',
        summary: 'Targeted category for designated high-growth employers recruiting specialized technology and engineering talent.',
        sponsorshipRequired: true,
      },
      {
        name: 'Provincial Nominee Program (PNP)',
        authority: 'Provincial Governments & IRCC',
        summary: 'Province-managed economic streams aligned with regional skill shortages and valid job offers.',
        sponsorshipRequired: true,
      },
    ],
    eligibilityOverview: [
      'Valid written job offer aligned with the relevant NOC occupation code (where employer-sponsored).',
      'Educational Credential Assessment (ECA) or provincial licensing where the occupation is regulated.',
      'Approved language test results (IELTS General, CELPIP, PTE Core, TEF, or TCF) where required by the stream.',
      'Proof of admissibility including police clearance certificates and panel-physician medical exam.',
    ],
    standardDocuments: [
      'Valid machine-readable passport with sufficient validity period',
      'Signed employment contract and LMIA reference letter (if applicable)',
      'Academic degrees, transcripts, and ECA report (if applicable)',
      'Detailed employment reference letters confirming duties and dates',
      'Approved language proficiency test report',
      'Police clearance certificate and biometrics confirmation',
    ],
    officialReferences: [
      { label: 'Work in Canada — Official IRCC Portal', authority: 'IRCC', url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada.html' },
      { label: 'Canada Job Bank Wage Reports', authority: 'Government of Canada', url: 'https://www.jobbank.gc.ca/trend-analysis/search-wages' },
      { label: 'Verify Authorized Immigration Consultants (CICC)', authority: 'College of Immigration and Citizenship Consultants', url: 'https://college-ic.ca/protecting-the-public/find-an-immigration-consultant' },
    ],
    complianceLimitation:
      'Paid Canadian immigration representation may only be provided by a licensed Regulated Canadian Immigration Consultant (RCIC) in good standing with CICC, a Canadian lawyer, or a Quebec notary. CareerBridge International does not provide unauthorized legal representation and never guarantees LMIA or visa outcomes.',
    faqs: [
      {
        q: 'Can an employer charge a candidate for an LMIA?',
        a: 'Under Canadian federal rules, the LMIA processing fee must be paid by the employer and may not be recovered from the foreign worker.',
      },
      {
        q: 'How do I confirm a Canadian job offer is genuine?',
        a: 'Every vacancy listed on CareerBridge International is checked prior to publication and routed through verified partners. Candidates should also cross-check employer registration and never pay fees for unverified offer letters.',
      },
    ],
    lastVerifiedDate: '2026-12-08',
  },
  {
    slug: 'germany',
    name: 'Germany',
    isoCode: 'DE',
    region: 'Europe',
    capital: 'Berlin',
    currency: 'EUR',
    officialLanguages: ['German'],
    imageUrl: '/src/assets/images/dest_germany_frankfurt_1796759662982.jpg',
    summary: 'EU Blue Card, Skilled Immigration Act pathways, vocational recognition, and Chance Card exploration.',
    overview:
      'Germany’s modernized Skilled Immigration Act (Fachkräfteeinwanderungsgesetz) provides clear employment routes for university graduates and holders of recognized vocational qualifications. Many regulated professions—including nursing and engineering titles—require formal qualification recognition before full practice.',
    keyCategories: [
      'Healthcare & Nursing',
      'Engineering & Construction',
      'Information Technology',
      'Manufacturing & Skilled Trades',
      'Hospitality & Culinary',
    ],
    wageGuidanceNote:
      'EU Blue Card minimum gross annual salary thresholds are updated annually by the German Federal Ministry of the Interior. Check Make it in Germany for current statutory minimum wages and collective agreement scales.',
    workPermitStreams: [
      {
        name: 'EU Blue Card',
        authority: 'German Missions & Federal Employment Agency',
        summary: 'Residence title for graduates and qualifying IT specialists holding a binding job offer meeting the statutory salary threshold.',
        sponsorshipRequired: true,
      },
      {
        name: 'Work Visa for Qualified Professionals',
        authority: 'Auswärtiges Amt / Ausländerbehörde',
        summary: 'For applicants with recognized foreign vocational training or university degrees holding a concrete employment contract.',
        sponsorshipRequired: true,
      },
      {
        name: 'Opportunity Card (Chancenkarte)',
        authority: 'Federal Foreign Office',
        summary: 'Points-based residence permit allowing eligible skilled workers to enter Germany to seek qualified employment.',
        sponsorshipRequired: false,
      },
    ],
    eligibilityOverview: [
      'Recognized academic degree (checked via anabin database) or vocational equivalence notice (Anerkennung).',
      'German language proficiency (typically B1–B2 for healthcare and vocational roles; English accepted in select IT/research roles).',
      'Concrete job contract complying with German working conditions and Federal Employment Agency approval where needed.',
    ],
    standardDocuments: [
      'Valid passport and completed national visa application',
      'Employment contract and Employer Declaration (Erklärung zum Beschäftigungsverhältnis)',
      'Degree/vocational certificates plus anabin or ZAB recognition evidence',
      'Goethe / telc / ÖSD / TestDaF or English language certificate as applicable',
      'CV in tabular format and proof of health insurance upon arrival',
    ],
    officialReferences: [
      { label: 'Make it in Germany — Official Skilled Worker Portal', authority: 'Federal Government of Germany', url: 'https://www.make-it-in-germany.com/en/' },
      { label: 'Anerkennung in Deutschland — Qualification Recognition', authority: 'BMBF', url: 'https://www.anerkennung-in-deutschland.de/html/en/index.php' },
      { label: 'German Embassy Dhaka — Visa Information', authority: 'Federal Foreign Office', url: 'https://dhaka.diplo.de/' },
    ],
    complianceLimitation:
      'Visa decisions are made solely by the competent German diplomatic mission and local immigration authority (Ausländerbehörde). Embassy appointment scheduling in Dhaka follows official mission queues and cannot be bypassed.',
    faqs: [
      {
        q: 'Do I always need German language skills to work in Germany?',
        a: 'Healthcare, caregiving, and most vocational trades require certified German (typically B1 or B2). Some EU Blue Card roles in software engineering and multinational research operate in English.',
      },
    ],
    lastVerifiedDate: '2026-12-08',
  },
  {
    slug: 'japan',
    name: 'Japan',
    isoCode: 'JP',
    region: 'Asia-Pacific',
    capital: 'Tokyo',
    currency: 'JPY',
    officialLanguages: ['Japanese'],
    imageUrl: '/src/assets/images/dest_japan_tokyo_1796759666429.jpg',
    summary: 'Specified Skilled Worker (SSW) categories and Engineer/Specialist in Humanities residence statuses.',
    overview:
      'Japan maintains defined residence statuses governed by the Immigration Services Agency (ISA). For applicants from Bangladesh, bilateral frameworks cover the Specified Skilled Worker (Tokutei Ginou / SSW) system alongside traditional university-graduate engineering and IT sponsorship routes requiring a Certificate of Eligibility (COE).',
    keyCategories: [
      'Information Technology',
      'Caregiving & Social Services',
      'Manufacturing & Skilled Trades',
      'Hospitality & Culinary',
      'Agriculture & Food Processing',
    ],
    wageGuidanceNote:
      'Japanese labour law requires foreign workers under SSW and Engineer visas to receive remuneration equal to or greater than Japanese nationals performing equivalent duties, respecting prefectural minimum wages.',
    workPermitStreams: [
      {
        name: 'Specified Skilled Worker (SSW Type i & ii)',
        authority: 'Immigration Services Agency of Japan',
        summary: 'Sector-specific work residence requiring passage of designated Japanese language (JFT-Basic / JLPT N4) and skill evaluation exams.',
        sponsorshipRequired: true,
      },
      {
        name: 'Engineer / Specialist in Humanities / International Services',
        authority: 'Immigration Services Agency of Japan',
        summary: 'Standard corporate work status for university graduates or experienced specialists hired by Japanese companies.',
        sponsorshipRequired: true,
      },
    ],
    eligibilityOverview: [
      'Certificate of Eligibility (COE) sponsored by the accepting Japanese organization.',
      'JLPT N4 or JFT-Basic plus sector skill test pass for SSW pathways; degree + relevant role match for Engineer status.',
      'Compliance with Bangladesh BMET sending procedures through officially listed sending organizations where applicable.',
    ],
    standardDocuments: [
      'Valid passport and Embassy visa application form',
      'Original or electronic Certificate of Eligibility (COE)',
      'Employment contract and acceptance notification',
      'JLPT / JFT-Basic certificate and skill exam pass certificate (SSW)',
      'University degree & transcripts (for Engineer / Specialist routes)',
    ],
    officialReferences: [
      { label: 'Immigration Services Agency of Japan', authority: 'Ministry of Justice Japan', url: 'https://www.moj.go.jp/isa/index.html' },
      { label: 'Specified Skilled Worker Official Support Portal', authority: 'MOFA / ISA', url: 'https://www.ssw.go.jp/en/' },
      { label: 'BMET Bangladesh Official Portal', authority: 'Bureau of Manpower, Employment and Training', url: 'https://bmet.gov.bd/' },
    ],
    complianceLimitation:
      'Under the Bangladesh–Japan cooperation framework, SSW recruitment and emigration clearance must follow approved sending guidelines and BMET smart-card clearance.',
    faqs: [
      {
        q: 'Which Japanese exam is accepted for SSW?',
        a: 'Applicants generally must pass either the Japan Foundation Test for Basic Japanese (JFT-Basic) or JLPT level N4 or higher, plus the designated occupational skills exam.',
      },
    ],
    lastVerifiedDate: '2026-12-08',
  },
  {
    slug: 'australia',
    name: 'Australia',
    isoCode: 'AU',
    region: 'Asia-Pacific',
    capital: 'Canberra',
    currency: 'AUD',
    officialLanguages: ['English'],
    summary: 'Employer-sponsored Skills in Demand visas, state-nominated skilled pathways, and formal skills assessments.',
    overview:
      'Australia administers skilled and employer-sponsored migration through the Department of Home Affairs. Most skilled pathways require a positive skills assessment from the relevant Australian assessing authority, approved English language scores, and compliance with minimum income thresholds.',
    keyCategories: [
      'Healthcare & Nursing',
      'Engineering & Construction',
      'Information Technology',
      'Manufacturing & Skilled Trades',
      'Hospitality & Culinary',
    ],
    wageGuidanceNote:
      'Employer-sponsored roles must satisfy the Core Skills Income Threshold (or applicable statutory threshold) and align with Australian Market Salary Rate standards.',
    workPermitStreams: [
      {
        name: 'Employer-Sponsored Skilled Visa (Subclass 482)',
        authority: 'Department of Home Affairs',
        summary: 'Allows approved Australian sponsors to address genuine shortages where qualified local workers are unavailable.',
        sponsorshipRequired: true,
      },
      {
        name: 'Employer Nomination Scheme (Subclass 186)',
        authority: 'Department of Home Affairs',
        summary: 'Permanent residence option for eligible skilled workers nominated by an approved Australian employer.',
        sponsorshipRequired: true,
      },
    ],
    eligibilityOverview: [
      'Occupation listed on the applicable Australian skilled occupation list.',
      'Approved skills assessment (e.g., Engineers Australia, ACS, AHPRA/ANMAC, VETASSESS, TRA) where required.',
      'Valid English language test result (IELTS, PTE Academic, OET, TOEFL iBT).',
      'Health, character, and insurance compliance requirements.',
    ],
    standardDocuments: [
      'Valid passport and national identity records',
      'Employer nomination approval details (for sponsored subclasses)',
      'Formal skills assessment outcome letter',
      'English proficiency test report and employment verification references',
      'Police certificates and immigration medical examinations',
    ],
    officialReferences: [
      { label: 'Australian Department of Home Affairs — Working in Australia', authority: 'Government of Australia', url: 'https://immi.homeaffairs.gov.au/visas/working-in-australia' },
      { label: 'OMARA Register of Migration Agents', authority: 'Office of the MARA', url: 'https://www.mara.gov.au/' },
    ],
    complianceLimitation:
      'Paid Australian immigration assistance inside Australia must be delivered by a MARA-registered migration agent or Australian legal practitioner. Verify practitioner registration before engaging regulated representation.',
    faqs: [
      {
        q: 'Is a skills assessment mandatory for every visa?',
        a: 'Requirements depend on the visa subclass, occupation, and passport country. Confirm against current Home Affairs legislative instruments before applying.',
      },
    ],
    lastVerifiedDate: '2026-12-08',
  },
  {
    slug: 'united-kingdom',
    name: 'United Kingdom',
    isoCode: 'GB',
    region: 'Europe',
    capital: 'London',
    currency: 'GBP',
    officialLanguages: ['English'],
    summary: 'Licensed Sponsor Skilled Worker visa and Health and Care Worker routes overseen by UKVI.',
    overview:
      'Employment migration to the United Kingdom requires a Certificate of Sponsorship (CoS) issued by an employer appearing on the official UK Home Office Register of Licensed Sponsors, meeting current occupation code and salary threshold rules.',
    keyCategories: [
      'Healthcare & Nursing',
      'Information Technology',
      'Engineering & Construction',
      'Finance & Business Operations',
    ],
    wageGuidanceNote:
      'Salary requirements follow UKVI going-rate tables for each SOC 2020 occupation code. Always check current GOV.UK Skilled Worker salary rules directly.',
    workPermitStreams: [
      {
        name: 'Skilled Worker Visa',
        authority: 'UK Visas and Immigration (UKVI)',
        summary: 'Points-based work route requiring an eligible job offer from a Home Office licensed sponsor.',
        sponsorshipRequired: true,
      },
      {
        name: 'Health and Care Worker Visa',
        authority: 'UKVI / NHS & Regulated Providers',
        summary: 'Dedicated route for eligible doctors, nurses, and qualified health professionals with approved sponsors.',
        sponsorshipRequired: true,
      },
    ],
    eligibilityOverview: [
      'Verified Certificate of Sponsorship (CoS) number from a licensed UK sponsor.',
      'Secure English Language Test (SELT) at the required CEFR level or approved equivalent.',
      'Tuberculosis (TB) test certificate from a UKVI-approved clinic in Bangladesh.',
      'Criminal record certificate for specified health, care, and education roles.',
    ],
    standardDocuments: [
      'Valid passport and Certificate of Sponsorship reference',
      'Approved SELT English certificate (or OET/IELTS for NMC/GMC)',
      'Approved TB test certificate from designated Bangladesh clinic',
      'Financial maintenance proof (unless certified by the sponsor)',
      'Professional registration evidence where regulated (e.g., NMC, GMC)',
    ],
    officialReferences: [
      { label: 'GOV.UK — Skilled Worker Visa', authority: 'UK Government', url: 'https://www.gov.uk/skilled-worker-visa' },
      { label: 'Register of Licensed Sponsors: Workers', authority: 'UK Home Office', url: 'https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers' },
    ],
    complianceLimitation:
      'Never pay for a Certificate of Sponsorship (CoS). UK immigration rules strictly prohibit sponsors from selling sponsorship or passing the Immigration Skills Charge onto workers.',
    faqs: [
      {
        q: 'How can I verify a UK employer can sponsor visas?',
        a: 'Search the company’s exact legal name on the official GOV.UK Register of Licensed Sponsors before sharing sensitive identity documents.',
      },
    ],
    lastVerifiedDate: '2026-12-08',
  },
  {
    slug: 'uae',
    name: 'United Arab Emirates',
    isoCode: 'AE',
    region: 'Middle East',
    capital: 'Abu Dhabi',
    currency: 'AED',
    officialLanguages: ['Arabic', 'English'],
    summary: 'MOHRE-registered employment offers, standard work permits, and Green Visa skilled categories.',
    overview:
      'Private-sector employment in the UAE mainland is governed by the Ministry of Human Resources and Emiratisation (MOHRE), while free zones operate corresponding authority frameworks. Official job offers must be issued in standardized MOHRE format before entry permit issuance.',
    keyCategories: [
      'Engineering & Construction',
      'Hospitality & Culinary',
      'Logistics & Supply Chain',
      'Healthcare & Nursing',
      'Information Technology',
    ],
    wageGuidanceNote:
      'UAE employment contracts must specify basic salary and allowances clearly in AED. Confirm the exact MOHRE offer letter terms using your passport and offer number prior to departure.',
    workPermitStreams: [
      {
        name: 'Standard Employer-Sponsored Work Permit',
        authority: 'MOHRE / ICP / GDRFA',
        summary: 'Two-year renewable employment permit tied to a registered UAE entity.',
        sponsorshipRequired: true,
      },
      {
        name: 'UAE Green Visa (Skilled Employee)',
        authority: 'Federal Authority for Identity & Citizenship (ICP)',
        summary: 'Five-year self-sponsored residency for qualifying skilled employees meeting ministry salary and degree criteria.',
        sponsorshipRequired: false,
      },
    ],
    eligibilityOverview: [
      'Genuine MOHRE or Free Zone offer letter verified through official channels.',
      'Attested educational degrees where required for skilled classification (Level 1–3).',
      'Medical fitness clearance and BMET emigration clearance for departures from Bangladesh.',
    ],
    standardDocuments: [
      'Valid passport (minimum 6 months validity)',
      'MOHRE standardized job offer letter',
      'Attested academic credentials (MOFA Bangladesh & UAE Embassy where required)',
      'Approved medical examination clearance',
      'BMET emigration clearance card via licensed RL partner',
    ],
    officialReferences: [
      { label: 'UAE MOHRE — Ministry of Human Resources & Emiratisation', authority: 'UAE Government', url: 'https://www.mohre.gov.ae/en/home.aspx' },
      { label: 'Official UAE Government Portal — Work Permits', authority: 'U.ae', url: 'https://u.ae/en/information-and-services/jobs' },
    ],
    complianceLimitation:
      'UAE law prohibits employers and agencies from charging workers recruitment costs that are legally the employer’s obligation. All Bangladesh-origin UAE placements must proceed through a licensed RL recruiting partner with BMET clearance.',
    faqs: [
      {
        q: 'Can I work in the UAE on a visit or tourist visa?',
        a: 'No. Working without an approved work permit or residence visa issued by the relevant UAE authority is illegal and exposes workers to fines and deportation.',
      },
    ],
    lastVerifiedDate: '2026-12-08',
  },
  {
    slug: 'saudi-arabia',
    name: 'Saudi Arabia',
    isoCode: 'SA',
    region: 'Middle East',
    capital: 'Riyadh',
    currency: 'SAR',
    officialLanguages: ['Arabic'],
    summary: 'Qiwa-authenticated contracts, Skill Verification Program (SVP), and regulated BMET departures.',
    overview:
      'Employment contracts in the Kingdom of Saudi Arabia are registered digitally through the Qiwa platform under the Ministry of Human Resources and Social Development (MHRSD). Many technical and trade occupations require passing the Professional Verification / Skill Verification Program (SVP) exam before visa stamping.',
    keyCategories: [
      'Engineering & Construction',
      'Healthcare & Nursing',
      'Manufacturing & Skilled Trades',
      'Hospitality & Culinary',
      'Logistics & Supply Chain',
    ],
    wageGuidanceNote:
      'Review gross pay, housing/transport allowances, overtime policy, and contract duration directly on the Qiwa digital contract before consenting.',
    workPermitStreams: [
      {
        name: 'Standard Employment Work Visa (Iqama Pathway)',
        authority: 'MHRSD / MOFA / Qiwa',
        summary: 'Employer-sponsored block or individual work visa verified via Enjaz/MOFA and Saudi Embassy.',
        sponsorshipRequired: true,
      },
    ],
    eligibilityOverview: [
      'Valid visa block authorization and attested wakala assigned to a licensed Bangladesh RL agency.',
      'GAMCA / Wafid approved medical fitness report.',
      'SVP (Takamol) skill verification certificate for designated trade categories.',
      'Attested professional degrees and SCFHS licensing for healthcare roles.',
    ],
    standardDocuments: [
      'Valid passport and police clearance certificate',
      'Qiwa employment contract and verified visa number',
      'Wafid medical fitness certificate',
      'SVP certificate or attested degree & MOFA attestation',
      'BMET emigration clearance card',
    ],
    officialReferences: [
      { label: 'Qiwa Digital Employment Platform', authority: 'MHRSD Saudi Arabia', url: 'https://www.qiwa.sa/en' },
      { label: 'MOFA Saudi Visa Platform', authority: 'Ministry of Foreign Affairs KSA', url: 'https://visa.mofa.gov.sa/' },
      { label: 'BMET Visa & RL Verification', authority: 'BMET Bangladesh', url: 'https://bmet.gov.bd/' },
    ],
    complianceLimitation:
      'Regulated recruitment from Bangladesh to Saudi Arabia is conducted strictly through BMET-approved RL-licensed recruiting partners adhering to government-prescribed migration cost guidelines.',
    faqs: [
      {
        q: 'What is the Skill Verification Program (SVP)?',
        a: 'SVP assesses practical and theoretical competency for designated trade occupations at authorized test centers prior to Saudi employment visa issuance.',
      },
    ],
    lastVerifiedDate: '2026-12-08',
  },
  {
    slug: 'south-korea',
    name: 'South Korea',
    isoCode: 'KR',
    region: 'Asia-Pacific',
    capital: 'Seoul',
    currency: 'KRW',
    officialLanguages: ['Korean'],
    summary: 'Government-to-government EPS (E-9) guidance and E-7 specialized skilled employment visas.',
    overview:
      'South Korea separates general non-professional employment (E-9 under the Employment Permit System, which in Bangladesh is exclusively managed government-to-government via BOESL and HRD Korea) from employer-sponsored specialized visas such as E-7 for engineers, IT specialists, and qualified technicians.',
    keyCategories: [
      'Information Technology',
      'Engineering & Construction',
      'Manufacturing & Skilled Trades',
    ],
    wageGuidanceNote:
      'South Korea enforces a uniform national statutory minimum hourly wage updated annually; E-7 visas carry higher Gross National Income (GNI) benchmark thresholds.',
    workPermitStreams: [
      {
        name: 'E-7 Specially Designated Activities Visa',
        authority: 'Ministry of Justice Korea (HiKorea)',
        summary: 'Employer-sponsored visa for qualified professionals across designated engineering, IT, and technical codes.',
        sponsorshipRequired: true,
      },
      {
        name: 'EPS E-9 Pathway (Informational Only)',
        authority: 'BOESL & HRD Korea (G2G Exclusive)',
        summary: 'Operated solely through Bangladesh Overseas Employment and Services Limited (BOESL). Private agencies cannot sell EPS visas.',
        sponsorshipRequired: true,
      },
    ],
    eligibilityOverview: [
      'For E-7: Bachelor’s degree + relevant experience (or Master’s in field) plus direct Korean company sponsorship.',
      'For EPS E-9: Direct registration through BOESL and passing EPS-TOPIK administered by HRD Korea.',
    ],
    standardDocuments: [
      'Valid passport and Visa Issuance Confirmation Number (for E-7)',
      'Apostilled/attested university degrees and experience certificates',
      'Signed standard employment contract',
      'TOPIK language certificate (where required)',
    ],
    officialReferences: [
      { label: 'BOESL — Official Bangladesh State Sending Agency', authority: 'Government of Bangladesh', url: 'https://boesl.gov.bd/' },
      { label: 'Employment Permit System (EPS) Portal', authority: 'HRD Korea', url: 'https://www.eps.go.kr/' },
      { label: 'Korea Visa Portal', authority: 'Ministry of Justice Korea', url: 'https://www.visa.go.kr/' },
    ],
    complianceLimitation:
      'IMPORTANT ANTI-FRAUD NOTICE: Private platforms and brokers cannot recruit for or issue South Korea EPS (E-9) visas. CareerBridge International provides informational guidance only for EPS and directs applicants exclusively to BOESL.',
    faqs: [
      {
        q: 'Can CareerBridge get me an EPS E-9 visa for South Korea?',
        a: 'No. EPS E-9 recruitment from Bangladesh is exclusively government-to-government through BOESL. Anyone promising private EPS placement is violating regulations.',
      },
    ],
    lastVerifiedDate: '2026-12-08',
  },
  {
    slug: 'new-zealand',
    name: 'New Zealand',
    isoCode: 'NZ',
    region: 'Asia-Pacific',
    capital: 'Wellington',
    currency: 'NZD',
    officialLanguages: ['English', 'Māori'],
    summary: 'Accredited Employer Work Visa (AEWV) and Green List skilled residence pathways.',
    overview:
      'New Zealand’s employer-assisted work system requires employers to hold active accreditation with Immigration New Zealand (INZ) and pass a Job Check before inviting a foreign national to apply for an Accredited Employer Work Visa (AEWV).',
    keyCategories: [
      'Healthcare & Nursing',
      'Engineering & Construction',
      'Information Technology',
      'Agriculture & Food Processing',
      'Manufacturing & Skilled Trades',
    ],
    wageGuidanceNote:
      'Check current AEWV wage thresholds and ANZSCO skill level rules directly on the Immigration New Zealand website.',
    workPermitStreams: [
      {
        name: 'Accredited Employer Work Visa (AEWV)',
        authority: 'Immigration New Zealand (INZ)',
        summary: 'Three-check system: Employer Accreditation, Job Check approval, and Worker Identity/Qualification check.',
        sponsorshipRequired: true,
      },
      {
        name: 'Green List Straight to Residence',
        authority: 'Immigration New Zealand (INZ)',
        summary: 'Streamlined pathway for Tier 1 shortage roles meeting strict qualification and wage criteria.',
        sponsorshipRequired: true,
      },
    ],
    eligibilityOverview: [
      'Job offer from an INZ-accredited employer with an approved Job Check token.',
      'Relevant qualifications, occupational registration (e.g., Nursing Council, Engineering NZ), and verified work experience.',
      'English language evidence where mandated by skill level.',
    ],
    standardDocuments: [
      'Valid passport and INZ Job Check token reference',
      'Signed employment agreement compliant with NZ labour standards',
      'NZQA International Qualification Assessment (if required)',
      'English proficiency score, police certificate, and eMedical exam',
    ],
    officialReferences: [
      { label: 'Immigration New Zealand — Work Visas', authority: 'MBIE New Zealand', url: 'https://www.immigration.govt.nz/new-zealand-visas/preparing-a-visa-application/working-in-nz' },
      { label: 'Check Accredited Employer Status', authority: 'Immigration New Zealand', url: 'https://www.immigration.govt.nz/new-zealand-visas/preparing-a-visa-application/working-in-nz/check-if-an-employer-is-accredited' },
      { label: 'Immigration Advisers Authority Register (IAA)', authority: 'Government of New Zealand', url: 'https://www.iaa.govt.nz/' },
    ],
    complianceLimitation:
      'New Zealand immigration advice must be provided only by an IAA-licensed immigration adviser or exempt individual (such as a New Zealand lawyer).',
    faqs: [
      {
        q: 'How can I verify a New Zealand employer is accredited?',
        a: 'Use the official free employer accreditation lookup tool hosted on immigration.govt.nz using the employer’s New Zealand Business Number (NZBN) or legal name.',
      },
    ],
    lastVerifiedDate: '2026-12-08',
  },
];

export function getCountryBySlug(slug?: string): CountryGuide | undefined {
  if (!slug) return undefined;
  return DESTINATION_COUNTRIES.find((c) => c.slug === slug.toLowerCase());
}
