import rawContent from './content.json';

export type EditionId = 'mineral' | 'basalt' | 'oxblood';

export interface EditionMeta {
  id: EditionId;
  label: string;
  swatchPrimary: string;
  swatchCanvas: string;
  description: string;
}

export const EDITIONS: EditionMeta[] = [
  {
    id: 'mineral',
    label: 'Chalk & Verdigris',
    swatchCanvas: '#f1f3ef',
    swatchPrimary: '#0a5c4d',
    description: 'Daylight mineral limestone with deep malachite-teal',
  },
  {
    id: 'basalt',
    label: 'Basalt & Celadon',
    swatchCanvas: '#0b100f',
    swatchPrimary: '#7ec7b9',
    description: 'Volcanic green-black slate with glacial celadon',
  },
  {
    id: 'oxblood',
    label: 'Vellum & Oxblood',
    swatchCanvas: '#f4f0e8',
    swatchPrimary: '#7d1f2b',
    description: 'Archival rag paper with kiln-fired oxblood',
  },
];

export interface PhoneEntry {
  region: string;
  number: string;
}

export interface ProfileData {
  name: string;
  initials: string;
  handle: string;
  role: string;
  headlineLead: string;
  headlineEmphasis: string;
  summary: string;
  location: string;
  experienceYears: string;
  focus: string;
  languages: string;
  email: string;
  phones: PhoneEntry[];
  linkedin: string;
  github: string;
  website: string;
  heroImage: string;
  ctaTitle: string;
  ctaSubtitle: string;
  marquee: string[];
}

export interface ImpactMetric {
  value: string;
  label: string;
  detail: string;
}

export interface ArchitectureLayer {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  domain: string;
  description: string;
  deliverables: string[];
  linkedCaseId: string;
  linkedCaseLabel: string;
  elevationIndex: number;
}

export interface SkillGroup {
  title: string;
  items: string[];
}

export type CaseCategory = 'Cloud' | 'Transformation' | 'Governance' | 'AI & Data';

export interface CaseStudy {
  id: string;
  index: string;
  category: CaseCategory;
  metric: string;
  client: string;
  title: string;
  summary: string;
  challenge: string;
  approach: string;
  outcomes: string[];
  disciplines: string[];
  image: string;
  imageAlt: string;
  plateNote: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  summary: string;
  bullets: string[];
  focusAreas: string[];
}

export interface Certification {
  code: string;
  name: string;
  issuer: string;
  year: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  title: string;
  organization: string;
}

export interface PortfolioContent {
  profile: ProfileData;
  impactMetrics: ImpactMetric[];
  architectureLayers: ArchitectureLayer[];
  skillGroups: SkillGroup[];
  caseStudies: CaseStudy[];
  experience: ExperienceItem[];
  certifications: Certification[];
  industries: string[];
  testimonials: Testimonial[];
}

export const DEFAULT_CONTENT: PortfolioContent = rawContent as PortfolioContent;

export function resolveAssetUrl(path: string): string {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/i.test(path)) {
    return path;
  }
  const clean = path.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${clean}`;
}
