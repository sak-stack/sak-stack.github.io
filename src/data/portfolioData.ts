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
    label: 'Opaline Drift',
    swatchA: '#f6f6fa',
    swatchB: '#f5a8c6',
    swatchC: '#91e0e8',
    description: 'Airy iridescent daylight with rose-quartz, glacier-aqua & deep indigo',
  },
  {
    id: 'nocturne',
    label: 'Nocturne Aurora',
    swatchA: '#080b12',
    swatchB: '#69c3d4',
    swatchC: '#7a62c4',
    description: 'Deep obsidian canvas with glacial teal & muted violet light',
  },
  {
    id: 'mirage',
    label: 'Botanical Mirage',
    swatchA: '#f3f6f4',
    swatchB: '#9adac8',
    swatchC: '#f2e2b4',
    description: 'Porcelain mineral canvas with celadon, sunlit mist & verdigris',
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
