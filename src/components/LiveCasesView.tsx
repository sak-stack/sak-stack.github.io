import { useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, LayoutList, Columns2, Printer } from 'lucide-react';
import type { ExecutiveContent } from '../data/portfolioData';
import { getLinkedInRecommendationsUrl } from '../lib/linkedinCsv';
import { RichTextView, safeHref } from '../lib/richText';
import { MetricStickVignette } from './MetricStickVignette';
import { GlobalFootprintMap } from './GlobalFootprintMap';
import { HeroSketchSpot, SignatureStroke } from './SketchMotion';

interface LiveCasesViewProps {
  content: ExecutiveContent;
  dark: boolean;
  motionEnabled: boolean;
  avatarFailed: boolean;
  onAvatarError: () => void;
  onOpenInquiry: () => void;
}

interface UseCaseProgram {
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

const USE_CASE_PROGRAMS: UseCaseProgram[] = [
  {
    id: 'idp-engineering-home',
    index: '01',
    useCaseLabel: 'Developer Experience & IDP',
    useCasePrompt: 'Teams face cognitive load, fragmented CI/CD, and manual environment tickets.',
    programTitle: 'Engineering Home & Backstage Developer Portal',
    company: 'Kyndryl',
    period: '2021 —> Present',
    location: 'Poland, Lithuania, India',
    careerMatch: 'Kyndryl',
    mandateIndices: ['01', '03'],
    sectors: ['Banking & Insurance', 'Telecom & Media'],
    executionPoints: [
      'Designed and implemented centralized Backstage developer portals with unified service catalogs, software templates, and technical documentation.',
      'Built paved-road self-service workflows allowing developers to provision infrastructure, spin up environments, and deploy without manual tickets.',
      'Standardized CI/CD pipelines (GitHub Actions, ADO) integrated with Infrastructure-as-Code, Kubernetes, policy-as-code, RBAC, and secrets management.',
      'Established client office hours, feedback loops, and DORA metrics (time-to-first-deploy) to coach platform teams for sustained adoption.',
    ],
    outcomeSignal: 'Standardized software delivery & enforced security by default across platform templates.',
  },
  {
    id: 'cloud-erp-tt',
    index: '02',
    useCaseLabel: 'Cloud, SAP & Oracle Transitions',
    useCasePrompt: 'Mission-critical ERP and hybrid workloads need low-risk migration to modern cloud.',
    programTitle: 'Enterprise Transition & Transformation Programs',
    company: 'IBM & Kyndryl',
    period: '2015 —> Present',
    location: 'Poland, Lithuania, India',
    careerMatch: 'IBM',
    mandateIndices: ['01', '03', '04'],
    sectors: ['Energy & Industry', 'Aviation & Logistics', 'Banking & Insurance'],
    executionPoints: [
      'Led complex SAP, Oracle, and strategic outsourced workload migrations across IBM Cloud, AWS, GCP, and on-premises environments.',
      'Operated as primary catalyst between client leadership and delivery teams across every transition phase to protect timelines and quality.',
      'Established standardized transition, transformation, and IT service frameworks connecting blueprint through steady-state acceptance.',
    ],
    outcomeSignal: 'Anchored within ~$3B TCV digital transitions and ERP/cloud transformation governance.',
  },
  {
    id: 'tribe-advisory',
    index: '03',
    useCaseLabel: 'Technical Audits & Roadmaps',
    useCasePrompt: 'CTOs need objective diagnosis of legacy bottlenecks backed by ROI/TCO clarity.',
    programTitle: 'Tribe Lead Assessments & Modernization Roadmaps',
    company: 'Kyndryl',
    period: '2021 —> Present',
    location: 'Poland, Lithuania, India',
    careerMatch: 'Kyndryl',
    mandateIndices: ['01', '05', '06'],
    sectors: ['Banking & Insurance', 'Consumer & Retail'],
    executionPoints: [
      'Led cross-functional squads in deep-dive audits of client architectures, codebases, cloud setups, CI/CD pipelines, and engineering workflows.',
      'Translated diagnostic findings into phased execution roadmaps balancing quick wins with durable architectural foundations and dependency maps.',
      'Advised CTOs, VPs of Engineering, and Product Owners on build-vs.-buy, cloud modernization, and platform evolution framed in ROI and TCO.',
    ],
    outcomeSignal: 'Aligned day-to-day squad sprint goals directly to executive business priorities.',
  },
  {
    id: 'commercial-shaping',
    index: '04',
    useCaseLabel: 'Commercial Shaping & Portfolio',
    useCasePrompt: 'Custom client needs must become repeatable, commercially sound service offerings.',
    programTitle: 'Business Cases, Portfolio Lifecycle & SOW Governance',
    company: 'IBM',
    period: '2015 —> 2021',
    location: 'India',
    careerMatch: 'IBM',
    mandateIndices: ['02', '04', '05'],
    sectors: ['Energy & Industry', 'Consumer & Retail', 'Telecom & Media'],
    executionPoints: [
      'Conducted market, financial, and business analyses to build strategic plans, investment business cases, and senior-management recommendations.',
      'Owned end-to-end solution roadmaps and phase-in/phase-out plans, turning first-of-a-kind custom engagements into repeatable offerings.',
      'Managed Statement of Work (SOW) reviews, matrix resource planning across Project Managers, vendor alignment, and annual operating budgets.',
    ],
    outcomeSignal: 'Delivered within ~$600M consult shaping & ~500-FTE multi-shore portfolio scope.',
  },
  {
    id: 'regulated-ops',
    index: '05',
    useCaseLabel: 'Compliance, Data Centers & IT Ops',
    useCasePrompt: 'Regulated life sciences & clinical systems demand audit readiness and global uptime.',
    programTitle: 'Data Center Ops, Regulatory Validation & HFAT',
    company: 'Synowledge & Mobile Aspects',
    period: '2007 —> 2015',
    location: 'India',
    careerMatch: 'Synowledge',
    mandateIndices: ['04', '06'],
    sectors: ['Healthcare & Life Sciences'],
    executionPoints: [
      'Directed multi-geo data center infrastructure, budgets, vendor management, RFI/RFQ/SOW pre-sales support, and global escalation governance.',
      'Led ISO 27K and 21 CFR Part 11 IT audits alongside IQ & OQ application validation practices for regulated healthcare and life sciences engagements.',
      'Developed automated health-monitoring scripts (HFAT) and executed client infrastructure integrations supporting product development teams.',
    ],
    outcomeSignal: 'Sustained compliant, resilient operations spanning client onboarding and product engineering.',
  },
  {
    id: 'foundations',
    index: '06',
    useCaseLabel: 'Systems & Regulatory Foundations',
    useCasePrompt: 'Complex enterprise delivery relies on deep infrastructure craft and legal rigor.',
    programTitle: 'Multi-Platform Infrastructure & Litigation Drafting',
    company: 'Multiple Projects',
    period: '2000 —> 2007',
    location: 'India, Kuwait',
    careerMatch: 'Multiple Projects',
    mandateIndices: ['05', '06'],
    sectors: ['Healthcare & Life Sciences', 'Energy & Industry'],
    executionPoints: [
      'Administered Novell NetWare/OES, SUSE Linux, Windows, eDirectory, ZENworks, GroupWise, NSS storage, iPrint, and DR backup operations.',
      'Acted as L2/L3 escalation point maintaining uptime, security permissions, and endpoint compliance across distributed environments.',
      'Drafted pleadings, notices, and precedent research under senior advocates — building lasting discipline in contract clarity and risk framing.',
    ],
    outcomeSignal: 'Dual foundation connecting hands-on enterprise systems with structured governance rigor.',
  },
];

export function LiveCasesView({
  content,
  dark,
  motionEnabled,
  avatarFailed,
  onAvatarError,
  onOpenInquiry,
}: LiveCasesViewProps) {
  const [selectedId, setSelectedId] = useState<string>(USE_CASE_PROGRAMS[0].id);
  const [studioMode, setStudioMode] = useState<'focus' | 'matrix'>('focus');
  const [expandedSector, setExpandedSector] = useState<string | null>(null);
  const [showFullRole, setShowFullRole] = useState(false);

  const profile = content.profile;
  const activeCase = useMemo(
    () => USE_CASE_PROGRAMS.find((item) => item.id === selectedId) ?? USE_CASE_PROGRAMS[0],
    [selectedId]
  );

  const linkedCareer = useMemo(
    () =>
      content.career.find((c) =>
        c.company.toLowerCase().includes(activeCase.careerMatch.toLowerCase())
      ) ?? null,
    [content.career, activeCase.careerMatch]
  );

  const matchedMandates = useMemo(
    () => content.mandates.filter((m) => activeCase.mandateIndices.includes(m.index)),
    [content.mandates, activeCase.mandateIndices]
  );

  const clientsBySector = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const c of content.clients) {
      const list = map.get(c.sector) ?? [];
      list.push(c.name);
      map.set(c.sector, list);
    }
    return map;
  }, [content.clients]);

  const featuredCerts = useMemo(
    () => content.certifications.filter((c) => c.featured),
    [content.certifications]
  );

  const verifiedListHref = safeHref(getLinkedInRecommendationsUrl(profile.linkedin));

  const handleSelectCase = (id: string) => {
    setSelectedId(id);
    setExpandedSector(null);
    setShowFullRole(false);
  };

  return (
    <main className="relative z-10 mx-auto max-w-[1200px] px-6 md:px-10 animate-fade-in">
      {/* ================================================================
          BAND 1 — Compact Executive Opening (Everything Fits Above the Fold)
          ================================================================ */}
      <section id="overview" className="scroll-mt-20 pb-8 pt-8 md:pb-10 md:pt-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Left: Kicker + Headline + Summary + Compact Dossier Line */}
          <div className="lg:col-span-7">
            <p className="font-mono-tabular text-[11.5px] tracking-wide text-[var(--accent)]">
              {profile.kicker}
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.25rem,4.1vw,3.35rem)] font-medium leading-[1.06] tracking-[-0.02em] text-[var(--ink)] [text-wrap:balance]">
              {profile.headline}
            </h1>
            <RichTextView
              value={profile.executiveSummary}
              className="mt-4 max-w-[64ch] text-[14.5px] leading-[1.7] text-[var(--ink-secondary)]"
            />

            {/* Tight horizontal dossier metadata ledger */}
            <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-[var(--border)] pt-4 text-[12.5px] sm:grid-cols-3">
              <div>
                <dt className="font-mono-tabular text-[10.5px] text-[var(--ink-muted)] uppercase">
                  Footprint
                </dt>
                <dd className="mt-0.5 text-[var(--ink)]">{profile.location}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-mono-tabular text-[10.5px] text-[var(--ink-muted)] uppercase">
                  Credentials
                </dt>
                <dd className="mt-0.5 text-[var(--ink)]">{profile.credentialLine}</dd>
              </div>
            </dl>
          </div>

          {/* Right: Compact Portrait + 2x2 Proof Strip Grid */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="flex items-end justify-between gap-4">
              <div className="w-[116px] shrink-0 overflow-hidden sm:w-[132px]">
                <div className="aspect-square w-full overflow-hidden">
                  {profile.avatarUrl && !avatarFailed ? (
                    <img
                      src={profile.avatarUrl}
                      alt={profile.name}
                      referrerPolicy="no-referrer"
                      onError={onAvatarError}
                      className="h-full w-full object-cover object-center grayscale-[18%] contrast-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[var(--bg-subtle)]">
                      <span className="font-display text-4xl font-medium italic text-[var(--accent)]">
                        {profile.initials}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div className="hidden sm:block">
                <HeroSketchSpot enabled={motionEnabled} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-5 gap-y-4 border-y border-[var(--border)] py-4">
              {content.metrics.map((metric, idx) => (
                <div key={idx} className="flex flex-col items-start">
                  <div className="no-print mb-1 origin-left scale-[0.78]">
                    <MetricStickVignette
                      metricValue={metric.value}
                      metricLabel={metric.label}
                      index={idx}
                      enabled={motionEnabled}
                    />
                  </div>
                  <span className="font-display text-[1.95rem] font-medium leading-none tracking-[-0.02em] text-[var(--accent)] tabular-nums">
                    {metric.value}
                  </span>
                  <span className="mt-1 text-[12px] font-semibold leading-tight text-[var(--ink)]">
                    {metric.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          BAND 2 — Interactive Studio: Use Case ↔ Realized Programs
          ================================================================ */}
      <section id="use-cases" className="scroll-mt-20 border-t border-[var(--border)] py-10 md:py-12">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono-tabular text-[11.5px] text-[var(--ink-muted)]">
              01. Live Brief · Use Case ↔ Realized Programs
            </p>
            <h2 className="mt-1.5 font-display text-[clamp(1.85rem,3vw,2.55rem)] font-medium leading-[1.08] tracking-[-0.015em] text-[var(--ink)] [text-wrap:balance]">
              Executive mandates paired with delivered proof.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Use case display mode"
            className="inline-flex shrink-0 items-center self-start border border-[var(--border)] bg-[var(--surface)] p-0.5 text-[12px] sm:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={studioMode === 'focus'}
              onClick={() => setStudioMode('focus')}
              className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 px-3 py-1 font-medium transition-colors ${
                studioMode === 'focus'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Interactive</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={studioMode === 'matrix'}
              onClick={() => setStudioMode('matrix')}
              className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 px-3 py-1 font-medium transition-colors ${
                studioMode === 'matrix'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" aria-hidden="true" />
              <span>All Matrix</span>
            </button>
          </div>
        </div>

        {studioMode === 'focus' ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Left Rail: Clickable Use Cases */}
            <div className="lg:col-span-4 border-t border-[var(--border)]">
              <p className="py-2.5 font-mono-tabular text-[10.5px] text-[var(--ink-muted)] uppercase">
                Select a Use Case
              </p>
              <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
                {USE_CASE_PROGRAMS.map((item) => {
                  const isActive = item.id === activeCase.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectCase(item.id)}
                        className={`group flex w-full cursor-pointer items-start gap-3 border-l-2 py-3.5 pl-3.5 pr-2 text-left transition-colors ${
                          isActive
                            ? 'border-l-[var(--accent)] bg-[var(--bg-subtle)]/75 text-[var(--ink)]'
                            : 'border-l-transparent hover:bg-[var(--bg-subtle)]/40 text-[var(--ink-secondary)]'
                        }`}
                      >
                        <span
                          className={`font-mono-tabular mt-0.5 text-[11px] shrink-0 ${
                            isActive ? 'text-[var(--accent)] font-medium' : 'text-[var(--ink-muted)]'
                          }`}
                        >
                          {item.index}
                        </span>
                        <span className="min-w-0">
                          <span
                            className={`block text-[14px] leading-snug ${
                              isActive
                                ? 'font-semibold text-[var(--ink)]'
                                : 'font-medium group-hover:text-[var(--ink)]'
                            }`}
                          >
                            {item.useCaseLabel}
                          </span>
                          <span className="mt-1 block font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                            {item.company} · {item.period}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Right Stage: Live Realized Program Detail */}
            <article
              key={activeCase.id}
              className="animate-fade-in lg:col-span-8 border border-[var(--border)] bg-[var(--surface)] p-6 md:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-4">
                <div className="font-mono-tabular text-[11.5px] text-[var(--accent)]">
                  Use Case {activeCase.index} · {activeCase.company} ({activeCase.period})
                </div>
                <div className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                  {activeCase.location}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-12">
                <div className="md:col-span-5">
                  <p className="font-mono-tabular text-[10.5px] text-[var(--ink-muted)] uppercase">
                    Business Challenge
                  </p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                    {activeCase.useCasePrompt}
                  </p>
                </div>
                <div className="md:col-span-7 md:border-l md:border-[var(--border)] md:pl-5">
                  <p className="font-mono-tabular text-[10.5px] text-[var(--ink-muted)] uppercase">
                    Realized Program
                  </p>
                  <h3 className="mt-1 font-display text-[1.7rem] font-medium leading-[1.15] text-[var(--ink)]">
                    {activeCase.programTitle}
                  </h3>
                  <p className="mt-1.5 text-[13px] font-medium text-[var(--rule-bronze)]">
                    {activeCase.outcomeSignal}
                  </p>
                </div>
              </div>

              {/* Execution Scope */}
              <div className="mt-5 border-t border-[var(--border)] pt-5">
                <p className="font-mono-tabular text-[10.5px] text-[var(--ink-muted)] uppercase">
                  Executed Scope &amp; Deliverables
                </p>
                <ul className="mt-3 space-y-2 text-[13.5px] leading-[1.65] text-[var(--ink-secondary)]">
                  {activeCase.executionPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-[9px] h-[1px] w-3 shrink-0 bg-[var(--rule-bronze)]"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Linked Mandate Pillars + Expandable Sector Clients */}
              <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[var(--border)] pt-5 md:grid-cols-2">
                <div>
                  <p className="font-mono-tabular text-[10.5px] text-[var(--ink-muted)] uppercase">
                    Aligned Mandate Pillars
                  </p>
                  <ul className="mt-2 space-y-1.5 text-[13px] text-[var(--ink)]">
                    {matchedMandates.map((m) => (
                      <li key={m.index} className="flex items-baseline gap-2">
                        <span className="font-mono-tabular text-[10.5px] text-[var(--accent)]">
                          {m.index}
                        </span>
                        <span>{m.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="font-mono-tabular text-[10.5px] text-[var(--ink-muted)] uppercase">
                    Applicable Sectors (click to view clients)
                  </p>
                  <ul className="mt-2 divide-y divide-[var(--border)]/60 border-l-[1.5px] border-[var(--rule-bronze)]/60 pl-3">
                    {activeCase.sectors.map((sector) => {
                      const list = clientsBySector.get(sector) ?? [];
                      const isOpen = expandedSector === sector;
                      return (
                        <li key={sector} className="py-1.5 first:pt-0 last:pb-0">
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() =>
                              setExpandedSector((prev) => (prev === sector ? null : sector))
                            }
                            className="flex w-full cursor-pointer items-center justify-between gap-2 text-left text-[13px] text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                          >
                            <span className={isOpen ? 'font-medium text-[var(--accent)]' : ''}>
                              {sector}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono-tabular text-[10.5px] text-[var(--ink-muted)]">
                              <span>{list.length}</span>
                              <ChevronDown
                                className={`h-3 w-3 transition-transform duration-200 ${
                                  isOpen ? 'rotate-180 text-[var(--accent)]' : ''
                                }`}
                                aria-hidden="true"
                              />
                            </span>
                          </button>
                          {isOpen && list.length > 0 && (
                            <p className="animate-fade-in mt-1.5 border-l border-[var(--border-strong)] pl-2.5 text-[11.5px] leading-relaxed text-[var(--ink-secondary)]">
                              {list.join(' · ')}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              {/* Optional expandable verbatim career record */}
              {linkedCareer && (
                <div className="mt-5 border-t border-[var(--border)] pt-4">
                  <button
                    type="button"
                    aria-expanded={showFullRole}
                    onClick={() => setShowFullRole((prev) => !prev)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-[var(--accent)] hover:underline underline-offset-4"
                  >
                    <span>
                      {showFullRole
                        ? `Hide full ${linkedCareer.company} role record`
                        : `Inspect full ${linkedCareer.company} role record (${linkedCareer.role})`}
                    </span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        showFullRole ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {showFullRole && (
                    <div className="animate-fade-in mt-3 space-y-3 border-l border-[var(--border-strong)] pl-4 text-[13px] leading-[1.65] text-[var(--ink-secondary)]">
                      <RichTextView value={linkedCareer.summary} />
                      {linkedCareer.highlightsRich && (
                        <RichTextView value={linkedCareer.highlightsRich} />
                      )}
                    </div>
                  )}
                </div>
              )}
            </article>
          </div>
        ) : (
          /* All Matrix View — Scannable Side-by-Side Table */
          <div className="animate-fade-in overflow-x-auto border-y border-[var(--border)]">
            <table className="w-full min-w-[700px] border-collapse text-left text-[13.5px]">
              <thead>
                <tr className="border-b border-[var(--border)] font-mono-tabular text-[11px] text-[var(--ink-muted)] uppercase">
                  <th className="py-3 pr-4 font-normal">#</th>
                  <th className="py-3 pr-4 font-normal">Use Case</th>
                  <th className="py-3 pr-4 font-normal">Realized Program</th>
                  <th className="py-3 pr-4 font-normal">Tenure</th>
                  <th className="py-3 font-normal">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {USE_CASE_PROGRAMS.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => {
                      handleSelectCase(item.id);
                      setStudioMode('focus');
                    }}
                    className="cursor-pointer transition-colors hover:bg-[var(--bg-subtle)]/65"
                  >
                    <td className="py-3.5 pr-4 font-mono-tabular text-[11px] text-[var(--accent)]">
                      {item.index}
                    </td>
                    <td className="py-3.5 pr-4 font-medium text-[var(--ink)]">
                      {item.useCaseLabel}
                    </td>
                    <td className="py-3.5 pr-4 text-[var(--ink-secondary)]">
                      {item.programTitle}
                    </td>
                    <td className="py-3.5 pr-4 font-mono-tabular text-[11.5px] whitespace-nowrap text-[var(--ink-muted)]">
                      {item.company} · {item.period}
                    </td>
                    <td className="py-3.5 text-[12.5px] text-[var(--rule-bronze)]">
                      {item.outcomeSignal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ================================================================
          BAND 3 — Balanced Ledger: Honors & Credentials ↔ Global Footprint
          ================================================================ */}
      <section id="ledger" className="scroll-mt-20 border-t border-[var(--border)] py-10 md:py-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left: Compact Honors, Featured Credentials & Education */}
          <div className="lg:col-span-5 space-y-7">
            <div>
              <p className="font-mono-tabular text-[11.5px] text-[var(--ink-muted)]">
                02. Recognition &amp; Credentials
              </p>
              <ul className="mt-3 divide-y divide-[var(--border)] border-t border-[var(--border)] text-[13px]">
                {content.honors.map((h, i) => (
                  <li key={i} className="py-2.5">
                    <div className="font-medium text-[var(--ink)]">{h.award}</div>
                    <div className="mt-0.5 font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                      {h.issuer} · {h.period}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-mono-tabular text-[10.5px] text-[var(--ink-muted)] uppercase">
                Featured Certifications ({content.certifications.length} total)
              </p>
              <ul className="mt-2 space-y-1 text-[13px] text-[var(--ink-secondary)]">
                {featuredCerts.map((cert, i) => (
                  <li key={i} className="flex items-baseline gap-2">
                    <span aria-hidden="true" className="h-[1px] w-2.5 shrink-0 bg-[var(--rule-bronze)]" />
                    <span>{cert.name}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-mono-tabular text-[10.5px] text-[var(--ink-muted)] uppercase">
                Education
              </p>
              <ul className="mt-2 divide-y divide-[var(--border)]/60 text-[12.5px]">
                {content.education.map((edu, i) => (
                  <li key={i} className="flex items-baseline justify-between gap-3 py-1.5">
                    <span className="text-[var(--ink)]">{edu.degree}</span>
                    <span className="font-mono-tabular text-[11px] shrink-0 text-[var(--ink-muted)]">
                      {edu.year}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: Live Global Footprint Map + Compact Direct Actions */}
          <div id="footprint" className="scroll-mt-20 lg:col-span-7 space-y-5">
            <GlobalFootprintMap dark={dark} motionEnabled={motionEnabled} />
            <div className="flex flex-col justify-between gap-5 border-t border-[var(--border)] pt-5 sm:flex-row sm:items-center">
              <SignatureStroke initials="Srini" enabled={motionEnabled} />
              <div className="no-print flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenInquiry}
                  className="min-h-[42px] cursor-pointer rounded-sm bg-[var(--accent)] px-5 py-2 text-[13.5px] font-medium text-[var(--accent-ink)] whitespace-nowrap transition-colors hover:bg-[var(--accent-hover)]"
                >
                  Schedule a Briefing
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-sm border border-[var(--border-strong)] px-4 py-2 text-[13px] font-medium text-[var(--ink)] whitespace-nowrap transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Print</span>
                </button>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-1 text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--accent)]"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-1 text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--accent)]"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Slim Recommendations Band */}
      {verifiedListHref && (
        <div className="flex flex-col justify-between gap-2 border-t border-[var(--border)] py-5 text-[13px] text-[var(--ink-secondary)] sm:flex-row sm:items-center">
          <span>
            {content.recommendations && content.recommendations.length > 0
              ? `${content.recommendations.length} verified peer & executive endorsements published.`
              : 'Verified peer, client, and executive recommendations are published on LinkedIn.'}
          </span>
          <a
            href={verifiedListHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
          >
            <span>Read recommendations on LinkedIn</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      )}
    </main>
  );
}
