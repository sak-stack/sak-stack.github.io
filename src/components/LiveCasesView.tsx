import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, LayoutList, Columns2, Printer } from 'lucide-react';
import { DEFAULT_CONTENT, type ExecutiveContent } from '../data/portfolioData';
import { getLinkedInRecommendationsUrl } from '../lib/linkedinCsv';
import { RichTextView, safeHref, safeTel } from '../lib/richText';
import { MetricStickVignette } from './MetricStickVignette';
import { GlobalFootprintMap } from './GlobalFootprintMap';
import { HeroSketchSpot, SignatureStroke } from './SketchMotion';
import { RollingNumber } from './RollingNumber';
import type { ExternalCaseCommand } from './VoiceNavigator';
import portraitGraphiteCutout from '../assets/images/portrait_graphite_cutout.png';
import portraitGraphiteTransparent from '../assets/images/portrait_graphite_transparent.png';

const DEFAULT_GITHUB_AVATAR_URL = 'https://avatars.githubusercontent.com/u/219034945?v=4';

interface LiveCasesViewProps {
  content: ExecutiveContent;
  dark: boolean;
  motionEnabled: boolean;
  avatarFailed: boolean;
  onAvatarError: () => void;
  onOpenInquiry: () => void;
  ownerMode?: boolean;
  onEditUseCases?: () => void;
  onEditIndustries?: () => void;
  onOpenPrintPreview?: () => void;
  externalCaseCommand?: ExternalCaseCommand | null;
}

export function LiveCasesView({
  content,
  dark,
  motionEnabled,
  avatarFailed,
  onAvatarError,
  onOpenInquiry,
  ownerMode = false,
  onEditUseCases,
  onEditIndustries,
  onOpenPrintPreview,
  externalCaseCommand = null,
}: LiveCasesViewProps) {
  const useCases = useMemo(
    () =>
      Array.isArray(content.useCases) && content.useCases.length > 0
        ? content.useCases
        : (DEFAULT_CONTENT.useCases ?? []),
    [content.useCases]
  );

  const [selectedId, setSelectedId] = useState<string>(() => useCases[0]?.id ?? '');
  const [mobileOpenId, setMobileOpenId] = useState<string | null>(null);
  const [studioMode, setStudioMode] = useState<'focus' | 'matrix'>('focus');
  const [expandedSector, setExpandedSector] = useState<string | null>(null);
  const [expandedIndustry, setExpandedIndustry] = useState<string | null>(null);
  const [industriesOpen, setIndustriesOpen] = useState(false);
  const [expandedHonorIdx, setExpandedHonorIdx] = useState<number | null>(null);
  const [showAllCerts, setShowAllCerts] = useState(false);
  const [showFullRole, setShowFullRole] = useState(false);

  const profile = content.profile;
  const activeCase = useMemo(
    () => useCases.find((item) => item.id === selectedId) ?? useCases[0] ?? null,
    [useCases, selectedId]
  );

  const linkedCareer = useMemo(
    () =>
      activeCase && activeCase.careerMatch
        ? content.career.find((c) =>
            c.company.toLowerCase().includes(activeCase.careerMatch.toLowerCase())
          ) ?? null
        : null,
    [content.career, activeCase]
  );

  const matchedMandates = useMemo(
    () =>
      activeCase
        ? content.mandates.filter((m) => activeCase.mandateIndices.includes(m.index))
        : [],
    [content.mandates, activeCase]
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

  const industrySummary = useMemo(() => {
    const entries = Array.from(clientsBySector.entries()).map(([sector, clients]) => ({
      sector,
      clients,
      programs: useCases.filter((u) => u.sectors.includes(sector)),
    }));
    entries.sort((a, b) => b.clients.length - a.clients.length);
    return entries;
  }, [clientsBySector, useCases]);

  const maxIndustryCount = useMemo(
    () => industrySummary.reduce((max, item) => Math.max(max, item.clients.length), 1),
    [industrySummary]
  );

  const featuredCerts = useMemo(
    () => content.certifications.filter((c) => c.featured),
    [content.certifications]
  );

  const certsByGroup = useMemo(() => {
    const map = new Map<string, typeof content.certifications>();
    for (const cert of content.certifications) {
      const list = map.get(cert.group) ?? [];
      list.push(cert);
      map.set(cert.group, list);
    }
    return Array.from(map.entries());
  }, [content.certifications]);

  const activeCaseLocations = useMemo(
    () =>
      activeCase?.location
        ? activeCase.location
            .split(',')
            .map((part) => part.trim())
            .filter(Boolean)
        : [],
    [activeCase]
  );

  const jumpToUseCase = (caseId: string) => {
    setStudioMode('focus');
    setSelectedId(caseId);
    setMobileOpenId(caseId);
    setExpandedSector(null);
    setShowFullRole(false);
    window.requestAnimationFrame(() => {
      const isMobile =
        typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches;
      if (isMobile) {
        const row = document.getElementById(`use-case-row-${caseId}`);
        if (row) {
          row.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      document.getElementById('use-cases')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const verifiedListHref = safeHref(getLinkedInRecommendationsUrl(profile.linkedin));
  const linkedinHref = safeHref(profile.linkedin);
  const githubHref = safeHref(profile.github);
  const customAvatarHref = safeHref(profile.avatarUrl);

  const handleSelectCase = (
    id: string,
    targetEl?: HTMLElement | null,
    options?: { forceOpen?: boolean }
  ) => {
    const isMobile =
      typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches;

    if (isMobile && !options?.forceOpen && mobileOpenId === id) {
      setMobileOpenId(null);
      return;
    }

    setSelectedId(id);
    setMobileOpenId(id);
    setExpandedSector(null);
    setShowFullRole(false);
    if (isMobile && targetEl) {
      window.requestAnimationFrame(() => {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  useEffect(() => {
    if (!externalCaseCommand) return;
    const isMobile =
      typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches;

    if (externalCaseCommand.action === 'matrix') {
      setStudioMode('matrix');
      if (externalCaseCommand.scroll) {
        document.getElementById('use-cases')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    if (externalCaseCommand.action === 'focus') {
      setStudioMode('focus');
      if (externalCaseCommand.scroll) {
        document.getElementById('use-cases')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    if (externalCaseCommand.action === 'collapse') {
      setMobileOpenId(null);
      return;
    }

    if (externalCaseCommand.action === 'select' && externalCaseCommand.caseId) {
      const targetId = externalCaseCommand.caseId;
      setStudioMode('focus');
      setSelectedId(targetId);
      setMobileOpenId(targetId);
      setExpandedSector(null);
      setShowFullRole(false);
      if (externalCaseCommand.scroll) {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            if (isMobile) {
              const row = document.getElementById(`use-case-row-${targetId}`);
              if (row) {
                row.scrollIntoView({ behavior: 'smooth', block: 'start' });
                return;
              }
            }
            document.getElementById('use-cases')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        });
      }
    }
  }, [externalCaseCommand]);

  const renderCaseDetail = (compact = false) => {
    if (!activeCase) return null;
    return (
      <article
        key={`${activeCase.id}-${compact ? 'mobile' : 'desktop'}`}
        className={`animate-fade-in border border-[var(--border)] bg-[var(--surface)] ${
          compact ? 'mt-0 border-x-0 border-t-0 px-4 py-5' : 'lg:col-span-8 p-6 md:p-7'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-4">
          <div className="font-mono-tabular text-[11.5px] text-[var(--accent)]">
            Use Case {activeCase.index} · {activeCase.company} ({activeCase.period})
          </div>
          <div className="font-mono-tabular flex items-center gap-2 text-[11px] text-[var(--ink-muted)]">
            <span>{activeCase.location}</span>
            {activeCaseLocations.length > 0 && (
              <a
                href="#footprint"
                className="border-b border-[var(--border-strong)] text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
              >
                Map
              </a>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)] uppercase">
              Business Challenge
            </p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
              {activeCase.useCasePrompt}
            </p>
          </div>
          <div className="md:col-span-7 md:border-l md:border-[var(--border)] md:pl-5">
            <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)] uppercase">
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
          <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)] uppercase">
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
            <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)] uppercase">
              Aligned Mandate Pillars
            </p>
            <ul className="mt-2 space-y-1.5 text-[13px] text-[var(--ink)]">
              {matchedMandates.map((m) => (
                <li key={m.index} className="flex items-baseline gap-2">
                  <span className="font-mono-tabular text-[11px] text-[var(--accent)]">
                    {m.index}
                  </span>
                  <span>{m.title}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)] uppercase">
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
                      <span className="inline-flex items-center gap-1 font-mono-tabular text-[11px] text-[var(--ink-muted)]">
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
    );
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="relative z-10 mx-auto max-w-[1200px] px-6 md:px-10 animate-fade-in focus:outline-none"
    >
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {activeCase
          ? `Showing Use Case ${activeCase.index}: ${activeCase.programTitle} at ${activeCase.company}`
          : ''}
      </div>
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
            <h1 className="mt-3 font-display text-[clamp(1.75rem,2.85vw,2.38rem)] font-medium leading-[1.15] tracking-[-0.015em] text-[var(--ink)] [text-wrap:balance]">
              {profile.headline}
            </h1>
            <RichTextView
              value={profile.executiveSummary}
              className="mt-4 max-w-[64ch] text-[14.5px] leading-[1.7] text-[var(--ink-secondary)]"
            />

            {/* Tight horizontal dossier metadata ledger */}
            <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-[var(--border)] pt-4 text-[12.5px] sm:grid-cols-3">
              <div>
                <dt className="font-mono-tabular text-[11px] text-[var(--ink-muted)] uppercase">
                  Footprint
                </dt>
                <dd className="mt-0.5 text-[var(--ink)]">{profile.location}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-mono-tabular text-[11px] text-[var(--ink-muted)] uppercase">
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
                  {(() => {
                    const useCustomAvatar =
                      Boolean(customAvatarHref) &&
                      profile.avatarUrl !== DEFAULT_GITHUB_AVATAR_URL &&
                      !avatarFailed;
                    if (useCustomAvatar && customAvatarHref) {
                      return (
                        <img
                          src={customAvatarHref}
                          alt={profile.name}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          onError={onAvatarError}
                          className="h-full w-full object-cover object-center grayscale-[18%] contrast-[1.03]"
                        />
                      );
                    }
                    return (
                      <img
                        src={dark ? portraitGraphiteCutout : portraitGraphiteTransparent}
                        alt={profile.name}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="h-full w-full object-cover object-center"
                      />
                    );
                  })()}
                </div>
              </div>
              <div className="hidden sm:block">
                <HeroSketchSpot enabled={motionEnabled} />
              </div>
            </div>

            <div className="border-y border-[var(--border)] py-4">
              <div className="grid grid-cols-2 gap-x-5 gap-y-4">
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
                    <span className="font-display text-[1.95rem] font-medium leading-none tracking-[-0.02em] text-[var(--accent)]">
                      <RollingNumber
                        value={metric.value}
                        enabled={motionEnabled}
                        durationMs={1050 + idx * 140}
                      />
                    </span>
                    <span className="mt-1 text-[12px] font-semibold leading-tight text-[var(--ink)]">
                      {metric.label}
                    </span>
                  </div>
                ))}
              </div>

              <a
                href="#industries"
                onClick={() => setIndustriesOpen(true)}
                className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-[var(--border)]/70 pt-3 text-[12px] transition-colors hover:text-[var(--accent)]"
              >
                <span className="font-mono-tabular text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Industry Exposure
                </span>
                <span className="inline-flex items-baseline gap-2.5 text-[var(--ink)]">
                  <span>
                    <strong className="font-display text-[1.2rem] font-medium text-[var(--accent)]">
                      <RollingNumber value={industrySummary.length} enabled={motionEnabled} durationMs={950} />
                    </strong>{' '}
                    <span className="text-[var(--ink-secondary)]">industries</span>
                  </span>
                  <span aria-hidden="true" className="text-[var(--border-strong)]">·</span>
                  <span>
                    <strong className="font-display text-[1.2rem] font-medium text-[var(--accent)]">
                      <RollingNumber value={content.clients.length} enabled={motionEnabled} durationMs={1350} />
                    </strong>{' '}
                    <span className="text-[var(--ink-secondary)]">clients</span>
                  </span>
                  <span aria-hidden="true" className="text-[var(--border-strong)]">·</span>
                  <span>
                    <strong className="font-display text-[1.2rem] font-medium text-[var(--accent)]">
                      <RollingNumber value={useCases.length} enabled={motionEnabled} durationMs={1100} />
                    </strong>{' '}
                    <span className="text-[var(--ink-secondary)]">programs</span>
                  </span>
                </span>
              </a>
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
              Use Case ↔ Realized Programs
            </p>
            <h2 className="mt-1.5 font-display text-[clamp(1.85rem,3vw,2.55rem)] font-medium leading-[1.08] tracking-[-0.015em] text-[var(--ink)] [text-wrap:balance]">
              Executive mandates paired with delivered proof.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
            {ownerMode && onEditUseCases && (
              <button
                type="button"
                onClick={onEditUseCases}
                className="no-print cursor-pointer border-b border-[var(--accent)] pb-0.5 text-[12px] font-medium text-[var(--accent)] whitespace-nowrap"
              >
                Edit use cases
              </button>
            )}
            <div
              role="tablist"
              aria-label="Use case display mode"
              className="inline-flex shrink-0 items-center border border-[var(--border)] bg-[var(--surface)] p-0.5 text-[12px]"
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
        </div>

        {studioMode === 'focus' ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Left Rail: Clickable Use Cases (inline accordion on < lg) */}
            <div className="lg:col-span-4 border-t border-[var(--border)]">
              <p className="py-2.5 font-mono-tabular text-[11px] text-[var(--ink-muted)] uppercase">
                Select a Use Case
              </p>
              <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
                {useCases.map((item) => {
                  const isDesktopActive = activeCase?.id === item.id;
                  const isMobileOpen = mobileOpenId === item.id;
                  return (
                    <li key={item.id} id={`use-case-row-${item.id}`} className="scroll-mt-20">
                      <button
                        type="button"
                        aria-expanded={isMobileOpen}
                        onClick={(e) => handleSelectCase(item.id, e.currentTarget.parentElement)}
                        className={`group flex w-full cursor-pointer items-start justify-between gap-3 border-l-2 py-3.5 pl-3.5 pr-2.5 text-left transition-colors ${
                          isMobileOpen
                            ? 'border-l-[var(--accent)] bg-[var(--bg-subtle)]/75 text-[var(--ink)]'
                            : 'border-l-transparent hover:bg-[var(--bg-subtle)]/40 text-[var(--ink-secondary)]'
                        } ${
                          isDesktopActive
                            ? 'lg:border-l-[var(--accent)] lg:bg-[var(--bg-subtle)]/75 lg:text-[var(--ink)]'
                            : 'lg:border-l-transparent lg:bg-transparent lg:text-[var(--ink-secondary)] lg:hover:bg-[var(--bg-subtle)]/40'
                        }`}
                      >
                        <span className="flex min-w-0 items-start gap-3">
                          <span
                            className={`font-mono-tabular mt-0.5 text-[11px] shrink-0 ${
                              isMobileOpen ? 'text-[var(--accent)] font-medium' : 'text-[var(--ink-muted)]'
                            } ${
                              isDesktopActive ? 'lg:text-[var(--accent)] lg:font-medium' : 'lg:text-[var(--ink-muted)] lg:font-normal'
                            }`}
                          >
                            {item.index}
                          </span>
                          <span className="min-w-0">
                            <span
                              className={`block text-[14px] leading-snug ${
                                isMobileOpen
                                  ? 'font-semibold text-[var(--ink)]'
                                  : 'font-medium group-hover:text-[var(--ink)]'
                              } ${
                                isDesktopActive
                                  ? 'lg:font-semibold lg:text-[var(--ink)]'
                                  : 'lg:font-medium lg:text-[var(--ink-secondary)] lg:group-hover:text-[var(--ink)]'
                              }`}
                            >
                              {item.useCaseLabel}
                            </span>
                            <span className="mt-1 block font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                              {item.company} · {item.period}
                            </span>
                          </span>
                        </span>
                        <ChevronDown
                          className={`mt-1 h-4 w-4 shrink-0 transition-transform duration-200 lg:hidden ${
                            isMobileOpen ? 'rotate-180 text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {/* Mobile/Tablet Inline Detail Panel — opens right beneath the tapped row */}
                      {isMobileOpen && activeCase?.id === item.id && (
                        <div className="lg:hidden">
                          {renderCaseDetail(true)}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Desktop Right Stage: Live Realized Program Detail */}
            <div className="hidden lg:col-span-8 lg:block">
              {renderCaseDetail(false)}
            </div>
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
                {useCases.map((item) => (
                  <tr
                    key={item.id}
                    tabIndex={0}
                    role="button"
                    aria-label={`Open Use Case ${item.index}: ${item.useCaseLabel}`}
                    onClick={() => {
                      handleSelectCase(item.id, null, { forceOpen: true });
                      setStudioMode('focus');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectCase(item.id, null, { forceOpen: true });
                        setStudioMode('focus');
                      }
                    }}
                    className="cursor-pointer transition-colors hover:bg-[var(--bg-subtle)]/65 focus-visible:bg-[var(--bg-subtle)]/65"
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
          BAND 3 — Horizontal Credentials Ledger + Full-Width Global Footprint
          ================================================================ */}
      <section id="ledger" className="scroll-mt-20 border-t border-[var(--border)] py-10 md:py-12 space-y-10">
        {/* Full-Width 3-Column Recognition & Credentials Ledger */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <p className="font-mono-tabular text-[11.5px] text-[var(--ink-muted)]">
              Recognition &amp; Credentials
            </p>
            <ul className="mt-3 divide-y divide-[var(--border)] border-t border-[var(--border)] text-[13px]">
              {content.honors.map((h, i) => {
                const isOpen = expandedHonorIdx === i;
                const honorHref = safeHref(h.url);
                const hasExpandable = Boolean(h.detail || honorHref);
                return (
                  <li key={i} className="py-2.5">
                    {hasExpandable ? (
                      <>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setExpandedHonorIdx((prev) => (prev === i ? null : i))}
                          className="group flex w-full cursor-pointer items-start justify-between gap-2 text-left transition-colors hover:text-[var(--accent)]"
                        >
                          <div className="min-w-0">
                            <div className={`font-medium ${isOpen ? 'text-[var(--accent)]' : 'text-[var(--ink)] group-hover:text-[var(--accent)]'}`}>
                              {h.award}
                            </div>
                            <div className="mt-0.5 font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                              {h.issuer} · {h.period}
                            </div>
                          </div>
                          <ChevronDown
                            className={`mt-1 h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        {isOpen && (
                          <div className="animate-fade-in mt-2 border-l border-[var(--border-strong)] pl-3 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                            {h.detail && <RichTextView value={h.detail} />}
                            {honorHref && (
                              <a
                                href={honorHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2 inline-flex items-center gap-1 font-mono-tabular text-[11px] font-medium text-[var(--accent)] hover:underline underline-offset-4"
                              >
                                <span>View recognition</span>
                                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <div className="font-medium text-[var(--ink)]">{h.award}</div>
                        <div className="mt-0.5 font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                          {h.issuer} · {h.period}
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)] uppercase">
              {showAllCerts
                ? `All Certifications (${content.certifications.length})`
                : `Featured Certifications (${content.certifications.length} total)`}
            </p>
            {!showAllCerts ? (
              <ul className="mt-3 space-y-1.5 border-t border-[var(--border)] pt-3 text-[13px] text-[var(--ink-secondary)]">
                {featuredCerts.map((cert, i) => (
                  <li key={i} className="flex items-baseline gap-2">
                    <span aria-hidden="true" className="h-[1px] w-2.5 shrink-0 bg-[var(--rule-bronze)]" />
                    <span>{cert.name}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="animate-fade-in mt-3 space-y-3 border-t border-[var(--border)] pt-3">
                {certsByGroup.map(([group, certs]) => (
                  <div key={group}>
                    <p className="font-mono-tabular text-[10.5px] uppercase tracking-[0.06em] text-[var(--accent)]">
                      {group} ({certs.length})
                    </p>
                    <ul className="mt-1 space-y-1 text-[12.5px] text-[var(--ink-secondary)]">
                      {certs.map((cert, idx) => (
                        <li key={idx} className="flex items-baseline justify-between gap-2">
                          <span className="flex items-baseline gap-2">
                            <span aria-hidden="true" className="h-[1px] w-2 shrink-0 bg-[var(--rule-bronze)]/70" />
                            <span className={cert.featured ? 'font-medium text-[var(--ink)]' : ''}>
                              {cert.name}
                            </span>
                          </span>
                          <span className="shrink-0 font-mono-tabular text-[10.5px] text-[var(--ink-muted)]">
                            {cert.issuer}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
            {content.certifications.length > featuredCerts.length && (
              <button
                type="button"
                aria-expanded={showAllCerts}
                onClick={() => setShowAllCerts((prev) => !prev)}
                className="no-print mt-3 inline-flex cursor-pointer items-center gap-1.5 font-mono-tabular text-[11px] font-medium text-[var(--accent)] transition-colors hover:underline underline-offset-4"
              >
                <span>
                  {showAllCerts
                    ? 'Show featured only'
                    : `View all ${content.certifications.length} certifications`}
                </span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-200 ${
                    showAllCerts ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>

          <div className="lg:col-span-3">
            <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)] uppercase">
              Education
            </p>
            <ul className="mt-3 divide-y divide-[var(--border)]/60 border-t border-[var(--border)] text-[12.5px]">
              {content.education.map((edu, i) => (
                <li key={i} className="py-2.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-medium text-[var(--ink)]">{edu.degree}</span>
                    <span className="font-mono-tabular text-[11px] shrink-0 text-[var(--ink-muted)]">
                      {edu.year}
                    </span>
                  </div>
                  {edu.institution && (
                    <div className="mt-0.5 text-[11.5px] text-[var(--ink-muted)]">
                      {edu.institution}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Full-Width: Collapsible Industry Exposure + Global Footprint Map + Primary Poland Contact + Direct Actions */}
        <div id="footprint" className="scroll-mt-20 space-y-5 border-t border-[var(--border)] pt-10">
          <div
            id="industries"
            className="scroll-mt-20 border border-[var(--border)] bg-[var(--surface)]"
          >
            <div className="flex items-stretch">
              <button
                type="button"
                aria-expanded={industriesOpen}
                aria-controls="industries-panel"
                onClick={() => setIndustriesOpen((prev) => !prev)}
                className="flex min-w-0 flex-1 cursor-pointer flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 py-3 text-left transition-colors hover:bg-[var(--bg-subtle)]/50"
              >
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <span className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
                    Industry Exposure &amp; Programs
                  </span>
                  <span className="text-[12px] text-[var(--ink-muted)]">
                    {industriesOpen ? 'Click to collapse' : 'View sectors, counts & programs'}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[11.5px] text-[var(--ink-secondary)]">
                    <span>
                      <strong className="font-display text-[1.15rem] font-medium leading-none text-[var(--accent)]">
                        <RollingNumber value={industrySummary.length} enabled={motionEnabled} durationMs={950} />
                      </strong>{' '}
                      industries
                    </span>
                    <span aria-hidden="true" className="text-[var(--border-strong)]">·</span>
                    <span>
                      <strong className="font-display text-[1.15rem] font-medium leading-none text-[var(--accent)]">
                        <RollingNumber value={content.clients.length} enabled={motionEnabled} durationMs={1300} />
                      </strong>{' '}
                      clients
                    </span>
                    <span aria-hidden="true" className="text-[var(--border-strong)]">·</span>
                    <span>
                      <strong className="font-display text-[1.15rem] font-medium leading-none text-[var(--accent)]">
                        <RollingNumber value={useCases.length} enabled={motionEnabled} durationMs={1050} />
                      </strong>{' '}
                      programs
                    </span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                      industriesOpen ? 'rotate-180 text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                    }`}
                    aria-hidden="true"
                  />
                </div>
              </button>
              {ownerMode && onEditIndustries && (
                <button
                  type="button"
                  onClick={onEditIndustries}
                  className="no-print shrink-0 cursor-pointer border-l border-[var(--border)] px-3.5 py-2 text-[12px] font-medium text-[var(--accent)] whitespace-nowrap transition-colors hover:bg-[var(--bg-subtle)]/50"
                >
                  Edit industries
                </button>
              )}
            </div>

            {industriesOpen && (
              <div
                id="industries-panel"
                className="animate-fade-in border-t border-[var(--border)] px-4 py-5"
              >
                <div className="grid grid-cols-1 gap-x-7 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                  {industrySummary.map((entry) => {
                    const sharePct = Math.round((entry.clients.length / maxIndustryCount) * 100);
                    const isOpen = expandedIndustry === entry.sector;
                    return (
                      <div
                        key={entry.sector}
                        className="flex flex-col border-t border-[var(--border)] pt-3"
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="text-[13.5px] font-semibold text-[var(--ink)]">
                            {entry.sector}
                          </h3>
                          <span className="font-display text-[1.5rem] font-medium leading-none text-[var(--accent)]">
                            <RollingNumber value={entry.clients.length} enabled={motionEnabled} durationMs={950} />
                          </span>
                        </div>

                        <div
                          aria-hidden="true"
                          className="mt-1.5 h-[1.5px] w-full bg-[var(--border)]"
                        >
                          <div
                            className="h-full bg-[var(--rule-bronze)] transition-[width] duration-700 ease-out"
                            style={{ width: `${sharePct}%` }}
                          />
                        </div>

                        {entry.programs.length > 0 && (
                          <div className="mt-2.5">
                            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                              Aligned Programs
                            </p>
                            <ul className="mt-1 space-y-1 text-[12px] leading-snug text-[var(--ink-secondary)]">
                              {entry.programs.map((prog) => (
                                <li key={`${entry.sector}-${prog.id}`}>
                                  <button
                                    type="button"
                                    onClick={() => jumpToUseCase(prog.id)}
                                    className="cursor-pointer text-left transition-colors hover:text-[var(--accent)]"
                                  >
                                    <span className="font-mono-tabular mr-1.5 text-[11px] text-[var(--accent)]">
                                      {prog.index}
                                    </span>
                                    <span>{prog.programTitle}</span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="mt-2 pt-1">
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() =>
                              setExpandedIndustry((prev) => (prev === entry.sector ? null : entry.sector))
                            }
                            className="inline-flex cursor-pointer items-center gap-1.5 font-mono-tabular text-[11px] text-[var(--ink-muted)] transition-colors hover:text-[var(--accent)]"
                          >
                            <span>
                              {isOpen ? 'Hide clients' : `View ${entry.clients.length} clients`}
                            </span>
                            <ChevronDown
                              className={`h-3 w-3 transition-transform duration-200 ${
                                isOpen ? 'rotate-180 text-[var(--accent)]' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                          {isOpen && (
                            <p className="animate-fade-in mt-1.5 border-l border-[var(--border-strong)] pl-2.5 text-[11.5px] leading-relaxed text-[var(--ink-secondary)]">
                              {entry.clients.join(' · ')}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <GlobalFootprintMap
            dark={dark}
            motionEnabled={motionEnabled}
            highlightedCountryNames={activeCaseLocations}
            highlightedCaseLabel={activeCase ? `Use Case ${activeCase.index}` : undefined}
            useCases={useCases}
            onSelectUseCase={jumpToUseCase}
          />

          {profile.phones && profile.phones.length > 0 && (() => {
            const sortedPhones = [...profile.phones].sort((a, b) => {
              const aPl = a.region.toLowerCase().includes('poland') ? 0 : 1;
              const bPl = b.region.toLowerCase().includes('poland') ? 0 : 1;
              return aPl - bPl;
            });
            const primaryPhone = sortedPhones[0];
            const secondaryPhones = sortedPhones.slice(1);
            const primaryRegion = primaryPhone.region
              .replace(/\s*[—–-]\s*primary$/i, '')
              .trim();
            const primaryTel = safeTel(primaryPhone.number);
            return (
              <div
                data-allow-copy="true"
                className="allow-select flex flex-col justify-between gap-2 border-l-2 border-[var(--accent)] pl-3.5 text-[12.5px] sm:flex-row sm:items-center"
              >
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <span className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--accent)]">
                    Primary Contact
                  </span>
                  <span className="text-[var(--ink-muted)]">{primaryRegion}</span>
                  {primaryTel ? (
                    <a
                      href={`tel:${primaryTel}`}
                      className="font-mono-tabular font-semibold text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                    >
                      {primaryPhone.number}
                    </a>
                  ) : (
                    <span className="font-mono-tabular font-semibold text-[var(--ink)]">
                      {primaryPhone.number}
                    </span>
                  )}
                </div>
                {secondaryPhones.length > 0 && (
                  <div className="flex flex-wrap items-baseline gap-x-2 text-[11.5px] text-[var(--ink-muted)]">
                    {secondaryPhones.map((p) => {
                      const secTel = safeTel(p.number);
                      return (
                        <span key={p.number} className="inline-flex items-baseline gap-1.5">
                          <span>{p.region.replace(/\s*[—–-]\s*primary$/i, '').trim()}:</span>
                          {secTel ? (
                            <a
                              href={`tel:${secTel}`}
                              className="font-mono-tabular text-[var(--ink-secondary)] hover:text-[var(--accent)]"
                            >
                              {p.number}
                            </a>
                          ) : (
                            <span className="font-mono-tabular text-[var(--ink-secondary)]">
                              {p.number}
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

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
                onClick={() => (onOpenPrintPreview ? onOpenPrintPreview() : window.print())}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-sm border border-[var(--border-strong)] px-4 py-2 text-[13px] font-medium text-[var(--ink)] whitespace-nowrap transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Print (2-Page)</span>
              </button>
              {linkedinHref && (
                <a
                  href={linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-1 text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--accent)]"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              {githubHref && (
                <a
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-1 text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--accent)]"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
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
            rel="noopener noreferrer"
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
