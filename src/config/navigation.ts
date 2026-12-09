export interface NavChildItem {
  label: string;
  to: string;
  description?: string;
}

export interface PrimaryNavGroup {
  id: string;
  label: string;
  to?: string;
  children?: NavChildItem[];
  columns?: number;
}

/**
 * Exactly 7 Primary Navigation Menu Groups as specified.
 */
export const PRIMARY_NAV_GROUPS: PrimaryNavGroup[] = [
  {
    id: 'home',
    label: 'Home',
    to: '/',
  },
  {
    id: 'find-jobs',
    label: 'Find Jobs',
    children: [
      { label: 'All Jobs', to: '/jobs', description: 'Browse all verified open roles' },
      { label: 'Featured Jobs', to: '/jobs?featured=true', description: 'Priority admin-approved openings' },
      { label: 'Jobs by Country', to: '/countries', description: 'Explore roles by destination corridor' },
      { label: 'Jobs by Category', to: '/jobs?view=categories', description: 'Filter by industry and skill sector' },
    ],
  },
  {
    id: 'destinations',
    label: 'Destinations',
    columns: 2,
    children: [
      { label: 'Canada', to: '/countries/canada' },
      { label: 'Australia', to: '/countries/australia' },
      { label: 'United Kingdom', to: '/countries/united-kingdom' },
      { label: 'Germany', to: '/countries/germany' },
      { label: 'UAE', to: '/countries/uae' },
      { label: 'Saudi Arabia', to: '/countries/saudi-arabia' },
      { label: 'Japan', to: '/countries/japan' },
      { label: 'South Korea', to: '/countries/south-korea' },
      { label: 'New Zealand', to: '/countries/new-zealand' },
      { label: 'View All Countries', to: '/countries' },
    ],
  },
  {
    id: 'services',
    label: 'Services',
    children: [
      { label: 'Recruitment Services', to: '/services/recruitment', description: 'Screening and RL-partner placement' },
      { label: 'Immigration Consultancy', to: '/services/immigration', description: 'Authorized pathway & document guidance' },
      { label: 'Work Permit Guidance', to: '/work-permit', description: 'Sponsorship & permit checklists' },
      { label: 'CV & Career Services', to: '/services/recruitment#cv-services', description: 'International CV standards & prep' },
      { label: 'Employer Solutions', to: '/employers', description: 'Verified hiring pipelines for employers' },
    ],
  },
  {
    id: 'how-it-works',
    label: 'How It Works',
    to: '/how-it-works',
  },
  {
    id: 'about-us',
    label: 'About Us',
    children: [
      { label: 'Our Company', to: '/about', description: 'Mission, governance & transparency' },
      { label: 'Our Partners', to: '/partners', description: 'Verified RL-licensed partner agencies' },
      { label: 'Success Stories', to: '/success-stories', description: 'Consent-verified candidate outcomes' },
    ],
  },
  {
    id: 'resources',
    label: 'Resources',
    children: [
      { label: 'Blog', to: '/resources', description: 'Official-reference updates & briefs' },
      { label: 'FAQ', to: '/faq', description: 'Answers on licensing, visas & fees' },
      { label: 'Career Guides', to: '/resources?category=Career+Preparation', description: 'Interview, CV & readiness handbooks' },
    ],
  },
];

/**
 * Exactly 4 Footer Columns as specified.
 */
export const FOOTER_COLUMNS = [
  {
    heading: 'Company',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'Our Partners', to: '/partners' },
      { label: 'Success Stories', to: '/success-stories' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  {
    heading: 'Opportunities',
    links: [
      { label: 'Find Jobs', to: '/jobs' },
      { label: 'Countries', to: '/countries' },
      { label: 'Job Categories', to: '/jobs?view=categories' },
      { label: 'How It Works', to: '/how-it-works' },
    ],
  },
  {
    heading: 'Services',
    links: [
      { label: 'Recruitment', to: '/services/recruitment' },
      { label: 'Immigration', to: '/services/immigration' },
      { label: 'Work Permit', to: '/work-permit' },
      { label: 'CV Services', to: '/services/recruitment#cv-services' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Blog', to: '/resources' },
      { label: 'FAQ', to: '/faq' },
      { label: 'Career Guides', to: '/resources?category=Career+Preparation' },
      { label: 'Privacy Policy', to: '/privacy-policy' },
      { label: 'Terms', to: '/terms-and-conditions' },
      { label: 'Refund Policy', to: '/refund-policy' },
      { label: 'Anti-Fraud Policy', to: '/anti-fraud-policy' },
    ],
  },
] as const;

export const JOB_CATEGORIES = [
  'Hospitality & Culinary',
  'Property Safety & Security',
  'Finance & Business Operations',
  'Engineering & Construction',
  'Healthcare & Nursing',
  'Information Technology',
  'Manufacturing & Skilled Trades',
  'Logistics & Supply Chain',
  'Agriculture & Food Processing',
  'Caregiving & Social Services',
] as const;
