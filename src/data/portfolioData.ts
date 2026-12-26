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

export const PROFILE = {
  name: 'Srinivas Arun Komandoor',
  initials: 'SAK',
  handle: 'sak-stack.github.io',
  role: 'Senior IT Consultant · Transformation Leader · Enterprise Architect',
  headlineLead: 'Connecting business ambition to',
  headlineEmphasis: 'executable change.',
  summary:
    'Consulting-oriented transformation leader with 20+ years translating complex business priorities into practical technology strategies, client propositions, and delivery approaches. International, cross-industry experience spanning advisory, solution shaping, enterprise modernization, and stakeholder alignment.',
  location: 'Europe & Global Mandates',
  experienceYears: '25+ Years',
  focus: 'Advisory & Modernization',
  languages: 'English',
  email: 'komandooru.arun@gmail.com',
  phones: [
    { region: 'Poland', number: '+48 798 000 106' },
    { region: 'India', number: '+91 961 129 2019' },
  ],
  linkedin: 'https://www.linkedin.com/in/srinivasarunkomandoor/',
  github: 'https://github.com/sak-stack',
  website: 'https://sak-stack.github.io',
  heroImage: `${import.meta.env.BASE_URL}src/assets/images/hero_architecture_atrium_1798298266932.jpg`,
  ctaTitle: 'Ready to shape your next transformation?',
  ctaSubtitle:
    'Available for enterprise architecture advisory, modernization strategy, client proposition shaping, and executive technology leadership.',
  marquee: [
    'Enterprise Modernization',
    'Executive IT Advisory',
    'Solution Shaping',
    'Multi-Cloud Architecture',
    'Stakeholder Alignment',
    'Target Operating Models',
    'Delivery Confidence',
    'Lasting Business Outcomes',
  ],
};

export interface ImpactMetric {
  value: string;
  label: string;
  detail: string;
}

export const IMPACT_METRICS: ImpactMetric[] = [
  {
    value: '$180M+',
    label: 'Transformation Value',
    detail: 'Cumulative business impact delivered',
  },
  {
    value: '28+',
    label: 'Enterprise Programs',
    detail: 'Global banking, retail & telecom leaders',
  },
  {
    value: '99.99%',
    label: 'Platform Availability',
    detail: 'Across regulated multi-cloud estates',
  },
  {
    value: '40%',
    label: 'Avg. Cloud Savings',
    detail: 'Through FinOps & workload rightsizing',
  },
];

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

export const ARCHITECTURE_LAYERS: ArchitectureLayer[] = [
  {
    id: 'strategy',
    index: '01',
    title: 'Digital Transformation Strategy',
    shortTitle: 'Strategy & TOM',
    domain: 'Executive Layer',
    description:
      'Aligning C-suite roadmaps, legacy modernization sequencing, target operating models, and vendor ecosystems directly to measurable P&L outcomes.',
    deliverables: [
      'Board-ready modernization blueprints',
      'Target operating models & pod design',
      'M&A technical due diligence',
      'Multi-year program governance',
    ],
    linkedCaseId: 'retail-composable',
    linkedCaseLabel: 'ERP-to-Composable Cloud Platform',
    elevationIndex: 3,
  },
  {
    id: 'ai-data',
    index: '02',
    title: 'AI-Ready Data & Integration',
    shortTitle: 'Data & Event Mesh',
    domain: 'Intelligence Layer',
    description:
      'Architecting event-driven API meshes, federated data products, and enterprise GenAI foundations governed by strict auditability and latency SLAs.',
    deliverables: [
      'Federated data mesh contracts',
      'Lakehouse & streaming pipelines',
      'Governed LLM retrieval gateways',
      'Domain API & event gateways',
    ],
    linkedCaseId: 'telecom-datamesh',
    linkedCaseLabel: 'AI-Ready Enterprise Data Mesh',
    elevationIndex: 2,
  },
  {
    id: 'governance',
    index: '03',
    title: 'Security, Governance & FinOps',
    shortTitle: 'Zero-Trust & FinOps',
    domain: 'Control Plane',
    description:
      'Embedding zero-trust guardrails, ISO 27001 and EU DORA compliance automation, and real-time unit-economics governance across engineering organizations.',
    deliverables: [
      'Policy-as-code guardrails',
      'EU DORA & SOC 2 readiness',
      'Executive FinOps Centers of Excellence',
      'Federated enterprise IAM',
    ],
    linkedCaseId: 'energy-landingzone',
    linkedCaseLabel: 'Zero-Trust Hybrid Landing Zone',
    elevationIndex: 1,
  },
  {
    id: 'cloud',
    index: '04',
    title: 'Enterprise Cloud Architecture',
    shortTitle: 'Multi-Cloud Core',
    domain: 'Foundation Layer',
    description:
      'Designing resilient AWS, Azure, and GCP landing zones, hybrid connectivity, disaster recovery, and regulated workload migration blueprints.',
    deliverables: [
      'Active-active AWS & Azure estates',
      'Automated Terraform landing zones',
      '6R migration wave factories',
      'Multi-region disaster recovery',
    ],
    linkedCaseId: 'banking-multicloud',
    linkedCaseLabel: 'Global Multi-Cloud Core Modernization',
    elevationIndex: 0,
  },
];

export interface SkillGroup {
  title: string;
  items: string[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    title: 'Cloud & Infrastructure',
    items: [
      'AWS Solutions',
      'Microsoft Azure',
      'Google Cloud',
      'Kubernetes / AKS / EKS',
      'Terraform / IaC',
      'Landing Zones',
      'Multi-Region DR',
    ],
  },
  {
    title: 'Strategy & Frameworks',
    items: [
      'TOGAF 10',
      'Enterprise Architecture',
      'ITIL 4',
      'FinOps Foundation',
      'SAFe / Agile Scaling',
      'M&A Tech Due Diligence',
      'Target Operating Models',
    ],
  },
  {
    title: 'Security, Data & APIs',
    items: [
      'Zero-Trust Architecture',
      'ISO 27001 & SOC 2',
      'DORA Compliance',
      'API Gateway & Mesh',
      'Snowflake / Databricks',
      'Event-Driven Systems',
      'Enterprise GenAI',
    ],
  },
];

export interface CaseStudy {
  id: string;
  index: string;
  category: 'Cloud' | 'Transformation' | 'Governance' | 'AI & Data';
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

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'banking-multicloud',
    index: 'Plate 01',
    category: 'Cloud',
    metric: '$42M Saved / yr',
    client: 'Tier-1 European Bank',
    title: 'Global Multi-Cloud Core Modernization',
    summary:
      'Transformed a rigid mainframe-adjacent banking estate into an active-active AWS & Azure platform while maintaining strict regulatory uptime.',
    challenge:
      'Aging infrastructure caused escalating licensing fees, 9-month feature lead times, and growing regulatory scrutiny around single-vendor concentration risk.',
    approach:
      'Co-authored the board-level Cloud Exit & Dual-Vendor Blueprint, deployed automated landing zones with policy-as-code, sequenced 140+ applications using a 6R wave factory, and built real-time FinOps telemetry per business unit.',
    outcomes: [
      '$42M annualized infrastructure and legacy licensing cost reduction achieved 5 months ahead of plan.',
      'Deployment lead time dropped from 14 weeks to under 3 days across core digital channels.',
      'Zero customer-facing P1 outages during 22 consecutive migration waves.',
    ],
    disciplines: ['AWS', 'Azure', 'Terraform', 'FinOps', 'DORA'],
    image: `${import.meta.env.BASE_URL}src/assets/images/case_banking_monolith_1798298267701.jpg`,
    imageAlt: 'Granite and brushed steel European institutional colonnade in overcast daylight',
    plateNote: 'European Financial District · Multi-Cloud Core',
  },
  {
    id: 'retail-composable',
    index: 'Plate 02',
    category: 'Transformation',
    metric: '6x Release Speed',
    client: 'Global Omnichannel Retailer',
    title: 'ERP-to-Composable Cloud Platform',
    summary:
      'Decoupled a 17-year-old monolithic ERP into a resilient event-driven commerce architecture ahead of peak international expansion.',
    challenge:
      'Tightly coupled legacy customizations froze seasonal releases and caused costly checkout slowdowns during high-traffic campaigns across 12 countries.',
    approach:
      'Introduced a strangler-fig API gateway layer, decoupled inventory, pricing, and orders into domain microservices, established joint business-IT product pods, and led executive change management across 220 stakeholders.',
    outcomes: [
      'Handled 85,000 peak orders per minute with 99.99% availability during Black Friday.',
      '6x increase in release velocity enabling weekly regional launches.',
      '18% uplift in digital conversion rate attributed to sub-200ms API response times.',
    ],
    disciplines: ['Composable Architecture', 'API Mesh', 'Operating Model', 'Event-Driven'],
    image: `${import.meta.env.BASE_URL}src/assets/images/case_retail_geometry_1798298268958.jpg`,
    imageAlt: 'Modular limestone and timber architectural pavilion with parallel skylight geometry',
    plateNote: '12 Markets · Composable Commerce Topology',
  },
  {
    id: 'energy-landingzone',
    index: 'Plate 03',
    category: 'Governance',
    metric: '4 hrs vs 6 wks',
    client: 'Multinational Energy Group',
    title: 'Zero-Trust Hybrid Landing Zone',
    summary:
      'Unified 14 regional cloud environments under a single automated security, identity, and compliance control plane.',
    challenge:
      'Fragmented regional IT teams spun up inconsistent cloud accounts, creating shadow IT risk, ballooning egress fees, and slow audit cycles.',
    approach:
      'Engineered a golden-path landing zone framework with centralized identity, micro-segmented networking, immutable audit logging, and self-service guardrails for 40+ engineering teams.',
    outcomes: [
      'Reduced compliant environment provisioning time from 6 weeks to 4 hours.',
      'Achieved 100% automated policy compliance coverage across 1,400+ cloud accounts.',
      'Passed external ISO 27001 & SOC 2 Type II audits with zero major non-conformities.',
    ],
    disciplines: ['Zero-Trust', 'Landing Zones', 'ISO 27001', 'IAM'],
    image: `${import.meta.env.BASE_URL}src/assets/images/case_energy_horizon_1798298266983.jpg`,
    imageAlt: 'Linear concrete causeway and offshore energy transmission towers in misty sea dawn',
    plateNote: '14 Regions · Unified Control Plane',
  },
  {
    id: 'telecom-datamesh',
    index: 'Plate 04',
    category: 'AI & Data',
    metric: '$19M Uplift',
    client: 'Fortune 500 Telecom',
    title: 'AI-Ready Enterprise Data Mesh',
    summary:
      'Consolidated 11 siloed analytical warehouses into a governed data product platform powering predictive churn and GenAI copilot workflows.',
    challenge:
      'Data teams spent 70% of capacity reconciling inconsistent batch extracts, stalling executive AI initiatives and delaying commercial pricing decisions.',
    approach:
      'Defined federated data ownership contracts, deployed lakehouse architecture with automated lineage and PII masking, and launched a governed LLM retrieval gateway for customer-service operations.',
    outcomes: [
      'Generated $19M incremental annual revenue through real-time churn prevention models.',
      'Cut executive reporting latency from 72 hours to near-real-time streaming.',
      'Reduced average support handle time by 28% with audited AI-assisted knowledge search.',
    ],
    disciplines: ['Data Mesh', 'Snowflake', 'GenAI Governance', 'Streaming'],
    image: `${import.meta.env.BASE_URL}src/assets/images/case_telecom_prism_1798298268613.jpg`,
    imageAlt: 'Precision stacked borosilicate glass plates and dark anodized aluminum fins',
    plateNote: '11 Warehouses Consolidated · Governed Mesh',
  },
];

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

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'apex',
    role: 'Principal IT Consultant — Cloud & Transformation',
    company: 'Apex Global Advisory',
    location: 'International',
    period: '2022 — Present',
    summary:
      'Lead advisor owning multi-year digital modernization portfolios for international financial services, energy, and telecom enterprises ($15M–$65M program budgets).',
    bullets: [
      'Spearheaded a 3-year core banking cloud migration across AWS & Azure, retiring 140+ legacy servers and unlocking $42M in annualized operational savings.',
      'Established an executive FinOps Center of Excellence adopted by 18 product lines, cutting non-production cloud spend by 38% inside two quarters.',
      'Guided C-suite steering committees on EU DORA operational resilience, reducing critical audit findings from 19 to 0 ahead of regulatory deadline.',
      'Mentored a cross-functional practice of 26 solutions architects and delivery leads across Europe.',
    ],
    focusAreas: ['AWS & Azure', 'Executive Advisory', 'FinOps', 'DORA'],
  },
  {
    id: 'meridian',
    role: 'Lead Enterprise Cloud Architect',
    company: 'Meridian Digital Consulting',
    location: 'EMEA / Hybrid',
    period: '2018 — 2022',
    summary:
      'Directed technical architecture, pre-sales discovery, and post-merger platform consolidation for Fortune 500 transformation engagements across EMEA.',
    bullets: [
      'Architected a unified hybrid landing zone spanning 14 global regions with automated policy-as-code, slashing new environment provisioning from 6 weeks to 4 hours.',
      'Led technical due diligence for 4 cross-border acquisitions valued at $1.2B+, mapping integration risk, licensing synergies, and 100-day stabilization plans.',
      'Transitioned monolithic retail ERP workloads to a composable API-first architecture supporting 85K peak orders per minute with 99.99% uptime.',
    ],
    focusAreas: ['Hybrid Cloud', 'M&A Tech DD', 'TOGAF', 'Composable ERP'],
  },
  {
    id: 'northstar',
    role: 'Senior Solutions Architect',
    company: 'Northstar Systems Group',
    location: 'UK & Europe',
    period: '2015 — 2018',
    summary:
      'Designed enterprise integration platforms, cloud-native data pipelines, and DevSecOps automation standards for regulated insurance and healthcare clients.',
    bullets: [
      'Migrated 45 mission-critical customer servicing applications to containerized cloud workloads, improving release frequency by 6x and cutting rollback incidents by 72%.',
      'Built an automated compliance-and-security blueprint aligned to ISO 27001, accelerating external client onboarding cycles by 55%.',
      'Partnered directly with VP Engineering leaders to coach 90+ developers and ops engineers on cloud resilience and observability.',
    ],
    focusAreas: ['Kubernetes', 'DevSecOps', 'ISO 27001', 'Integration'],
  },
  {
    id: 'vanguard',
    role: 'IT Infrastructure & Integration Consultant',
    company: 'Vanguard Tech Partners',
    location: 'International',
    period: '2012 — 2015',
    summary:
      'Delivered data center consolidations, identity modernization, and high-availability network designs for public-sector and banking institutions.',
    bullets: [
      'Consolidated 5 legacy data centers into 2 active-active facilities with zero unplanned downtime, reducing annual colocation costs by £3.1M.',
      'Implemented federated enterprise IAM and SSO across 18,000 employees and third-party contractors.',
    ],
    focusAreas: ['Data Center', 'Enterprise IAM', 'High Availability'],
  },
];

export interface Certification {
  code: string;
  name: string;
  issuer: string;
  year: string;
}

export const CERTIFICATIONS: Certification[] = [
  { code: 'AWS', name: 'Solutions Architect — Professional', issuer: 'Amazon Web Services', year: '2025' },
  { code: 'AZ', name: 'Azure Solutions Architect Expert', issuer: 'Microsoft', year: '2025' },
  { code: 'EA', name: 'TOGAF® 10 Certified Enterprise Architect', issuer: 'The Open Group', year: '2024' },
  { code: 'GCP', name: 'Professional Cloud Architect', issuer: 'Google Cloud', year: '2024' },
  { code: 'SEC', name: 'CISSP — Information Systems Security', issuer: 'ISC2', year: '2023' },
  { code: 'FIN', name: 'FinOps Certified Practitioner', issuer: 'FinOps Foundation', year: '2024' },
];

export const INDUSTRIES = [
  'Banking & FinTech',
  'Energy & Utilities',
  'Global Retail',
  'Telecommunications',
  'Healthcare & Life Sciences',
  'Public Sector',
];

export interface Testimonial {
  quote: string;
  name: string;
  title: string;
  organization: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      'Srinivas brings rare clarity to boardroom complexity. Within six weeks, we had an actionable modernization roadmap that delivered measurable value and earned immediate executive confidence.',
    name: 'Elena Rostova',
    title: 'Group Chief Information Officer',
    organization: 'Tier-1 European Bank',
  },
  {
    quote:
      'Unlike typical slide-deck consultants, Srinivas bridges executive strategy and hard architectural trade-offs effortlessly. Our delivery stability and transformation velocity completely changed.',
    name: 'Marcus Chen',
    title: 'SVP Engineering & Platforms',
    organization: 'Global Omnichannel Retailer',
  },
  {
    quote:
      'Srinivas combines architectural credibility with an unwavering focus on client outcomes. Every complex stakeholder group left aligned and confident in the execution path.',
    name: 'Priya Nair',
    title: 'Chief Information Security Officer',
    organization: 'Multinational Energy Group',
  },
];
