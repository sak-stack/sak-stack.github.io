import rawContent from './content.json';

export type EditionId = 'opaline' | 'nocturne' | 'mirage';

export interface EditionMeta {
  id: EditionId;
  label: string;
  swatchA: string;
  swatchB: string;
  swatchC: string;
  description: string;
}

export const EDITIONS: EditionMeta[] = [
  {
    id: 'opaline',
    label: 'Ivory Executive',
    swatchA: '#f7f7f5',
    swatchB: '#0f1f3d',
    swatchC: '#8b6a2f',
    description: 'Crisp architectural ivory with Oxford navy & burnished brass',
  },
  {
    id: 'nocturne',
    label: 'Midnight Slate',
    swatchA: '#0a0f1a',
    swatchB: '#1e293b',
    swatchC: '#d4b16a',
    description: 'Deep boardroom slate with ice typography & champagne brass',
  },
  {
    id: 'mirage',
    label: 'Sovereign Sage',
    swatchA: '#f4f6f3',
    swatchB: '#133a30',
    swatchC: '#8a6534',
    description: 'Mineral stone paper with deep forest green & warm bronze',
  },
];

export interface PhoneEntry {
  region: string;
  number: string;
}

export interface ProfileData {
  name: string;
  initials: string;
  avatarUrl?: string;
  handle: string;
  title: string;
  role: string;
  headlineLead: string;
  headlineEmphasis: string;
  summary: string;
  location: string;
  experienceYears: string;
  focus: string;
  languages: string[];
  email: string;
  phones: PhoneEntry[];
  linkedin: string;
  github: string;
  website: string;
  ctaTitle: string;
  ctaSubtitle: string;
  marquee: string[];
}

export interface MetricItem {
  value: string;
  label: string;
  detail: string;
}

export interface DomainItem {
  id: string;
  index: string;
  shortLabel: string;
  title: string;
  summary: string;
  highlights: string[];
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  location: string;
  progression: string[];
  summary: string;
  highlights: string[];
  disciplines: string[];
}

export type ClientSector =
  | 'Banking & Insurance'
  | 'Aviation & Logistics'
  | 'Energy & Industry'
  | 'Telecom & Media'
  | 'Consumer & Retail'
  | 'Healthcare & Life Sciences';

export interface ClientItem {
  name: string;
  sector: ClientSector;
}

export interface CertificationItem {
  name: string;
  issuer: string;
  group: string;
  featured: boolean;
}

export interface AwardItem {
  year: string;
  title: string;
  org: string;
}

export interface EducationItem {
  year: string;
  degree: string;
  institution: string;
}

export interface PortfolioContent {
  profile: ProfileData;
  metrics: MetricItem[];
  domains: DomainItem[];
  experience: ExperienceItem[];
  clients: ClientItem[];
  certifications: CertificationItem[];
  awards: AwardItem[];
  education: EducationItem[];
}

export const DEFAULT_CONTENT: PortfolioContent = rawContent as PortfolioContent;
