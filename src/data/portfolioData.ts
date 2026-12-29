import rawContent from './content.json';

export interface PhoneEntry {
  region: string;
  number: string;
}

export interface ProfileData {
  name: string;
  initials: string;
  avatarUrl: string;
  briefPdfUrl: string;
  handle: string;
  kicker: string;
  headline: string;
  valueProposition: string;
  executiveSummary: string;
  location: string;
  credentialLine: string;
  industries: string[];
  languages: string[];
  email: string;
  phones: PhoneEntry[];
  linkedin: string;
  github: string;
  website: string;
  ctaTitle: string;
  ctaSubtitle: string;
}

export interface MetricItem {
  value: string;
  label: string;
  detail: string;
}

export interface MandateItem {
  index: string;
  title: string;
  summary: string;
}

export interface MandateLensItem {
  id: string;
  label: string;
  headline: string;
  summary: string;
  focus: string[];
  mandateIndices: string[];
}

export interface CareerItem {
  id: string;
  period: string;
  company: string;
  role: string;
  location: string;
  summary: string;
  highlights: string[];
  highlightsRich?: string;
}

export interface HonorItem {
  award: string;
  issuer: string;
  period: string;
  detail: string;
  url?: string;
  linkLabel?: string;
}

export interface CertificationItem {
  name: string;
  issuer: string;
  group: string;
  featured: boolean;
}

export interface EducationItem {
  year: string;
  degree: string;
  institution: string;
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

export interface RecommendationItem {
  id: string;
  author: string;
  role: string;
  company: string;
  relationship?: string;
  date?: string;
  quote: string;
  url?: string;
}

export interface UseCaseProgram {
  id: string;
  index: string;
  useCaseLabel: string;
  useCasePrompt: string;
  programTitle: string;
  company: string;
  period: string;
  location: string;
  careerMatch: string;
  mandateIndices: string[];
  sectors: string[];
  executionPoints: string[];
  outcomeSignal: string;
}

export interface ExecutiveContent {
  profile: ProfileData;
  metrics: MetricItem[];
  mandates: MandateItem[];
  mandateLenses?: MandateLensItem[];
  useCases?: UseCaseProgram[];
  career: CareerItem[];
  honors: HonorItem[];
  certifications: CertificationItem[];
  education: EducationItem[];
  clients: ClientItem[];
  recommendations?: RecommendationItem[];
}

export const DEFAULT_CONTENT: ExecutiveContent = rawContent as ExecutiveContent;
