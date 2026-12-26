import { useEffect, useState, useCallback } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  PenLine,
  Printer,
} from 'lucide-react';
import {
  DEFAULT_CONTENT,
  EDITIONS,
  resolveAssetUrl,
  type CaseStudy,
  type EditionId,
  type PortfolioContent,
} from './data/portfolioData';
import { Header } from './components/Header';
import { ResilientImage } from './components/ResilientImage';
import { ArchitectureExplorer } from './components/ArchitectureExplorer';
import { CaseStudyDrawer } from './components/CaseStudyDrawer';
import { AdvisoryModal } from './components/AdvisoryModal';
import { OwnerEditorDrawer } from './components/OwnerEditorDrawer';

const CASE_FILTERS = ['All', 'Cloud', 'Transformation', 'Governance', 'AI & Data'] as const;
type CaseFilter = (typeof CASE_FILTERS)[number];

const EDITION_STORAGE_KEY = 'sak-mineral-edition';
const CONTENT_STORAGE_KEY = 'sak-monograph-content-v1';
const OWNER_SESSION_KEY = 'sak-monograph-owner';

function getInitialEdition(): EditionId {
  try {
    const saved = window.localStorage.getItem(EDITION_STORAGE_KEY);
    if (saved === 'mineral' || saved === 'basalt' || saved === 'oxblood') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'mineral';
}

function getInitialContent(): { data: PortfolioContent; hasDraft: boolean } {
  try {
    const saved = window.localStorage.getItem(CONTENT_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as PortfolioContent;
      if (parsed && parsed.profile && Array.isArray(parsed.caseStudies)) {
        return { data: parsed, hasDraft: true };
      }
    }
  } catch {
    // Ignore storage/parse errors
  }
  return { data: DEFAULT_CONTENT, hasDraft: false };
}

function checkInitialOwnerMode(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('edit') === '1' || window.location.hash.toLowerCase() === '#admin') {
      window.sessionStorage.setItem(OWNER_SESSION_KEY, '1');
      // Clean ?edit=1 or #admin out of address bar so it isn't accidentally shared
      if (params.get('edit') === '1') {
        params.delete('edit');
        const nextQuery = params.toString();
        const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${
          window.location.hash.toLowerCase() === '#admin' ? '' : window.location.hash
        }`;
        window.history.replaceState({}, '', nextUrl);
      } else if (window.location.hash.toLowerCase() === '#admin') {
        window.history.replaceState(
          {},
          '',
          `${window.location.pathname}${window.location.search}`
        );
      }
      return true;
    }
    return window.sessionStorage.getItem(OWNER_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const [edition, setEdition] = useState<EditionId>(getInitialEdition);
  const [contentState, setContentState] = useState(getInitialContent);
  const [ownerMode, setOwnerMode] = useState<boolean>(checkInitialOwnerMode);
  const [editorOpen, setEditorOpen] = useState<boolean>(false);

  const [activeFilter, setActiveFilter] = useState<CaseFilter>('All');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [expandedRoleId, setExpandedRoleId] = useState<string>(
    () => getInitialContent().data.experience[0]?.id ?? ''
  );
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [copiedContact, setCopiedContact] = useState<string | null>(null);

  const content = contentState.data;
  const profile = content.profile;

  useEffect(() => {
    document.documentElement.setAttribute('data-edition', edition);
    try {
      window.localStorage.setItem(EDITION_STORAGE_KEY, edition);
    } catch {
      // Ignore storage access errors
    }
  }, [edition]);

  // Hidden keyboard shortcut: Ctrl/Cmd + Shift + E toggles Owner Mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setOwnerMode((prev) => {
          const next = !prev;
          try {
            if (next) {
              window.sessionStorage.setItem(OWNER_SESSION_KEY, '1');
            } else {
              window.sessionStorage.removeItem(OWNER_SESSION_KEY);
              setEditorOpen(false);
            }
          } catch {
            // Ignore storage errors
          }
          return next;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleUpdateContent = useCallback((next: PortfolioContent) => {
    setContentState({ data: next, hasDraft: true });
    try {
      window.localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const handleResetContent = useCallback(() => {
    setContentState({ data: DEFAULT_CONTENT, hasDraft: false });
    try {
      window.localStorage.removeItem(CONTENT_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleLockOwner = useCallback(() => {
    setEditorOpen(false);
    setOwnerMode(false);
    try {
      window.sessionStorage.removeItem(OWNER_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const filteredCases =
    activeFilter === 'All'
      ? content.caseStudies
      : content.caseStudies.filter((item) => item.category === activeFilter);

  const selectedCase: CaseStudy | null =
    content.caseStudies.find((item) => item.id === selectedCaseId) ?? null;

  const handleNavigateCase = useCallback(
    (direction: 'prev' | 'next') => {
      if (!selectedCaseId) return;
      const idx = content.caseStudies.findIndex((item) => item.id === selectedCaseId);
      if (idx === -1) return;
      const nextIdx =
        direction === 'next'
          ? (idx + 1) % content.caseStudies.length
          : (idx - 1 + content.caseStudies.length) % content.caseStudies.length;
      setSelectedCaseId(content.caseStudies[nextIdx].id);
    },
    [selectedCaseId, content.caseStudies]
  );

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedContact(key);
      window.setTimeout(() => setCopiedContact(null), 1800);
    } catch {
      setCopiedContact(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div id="top" className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <Header brandName={profile.name} onOpenInquiry={() => setInquiryOpen(true)} />

      <main>
        {/* ================================================================
            HERO: Asymmetric Split Survey Plate
            ================================================================ */}
        <section
          id="practice"
          className="mx-auto max-w-[1280px] px-6 pb-16 pt-12 md:px-10 md:pb-20 md:pt-16"
        >
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Typographic Column */}
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <p className="text-[13px] font-medium text-[var(--ink-muted)]">
                  <span>{profile.role}</span>
                </p>

                <h1 className="mt-6 font-display text-[clamp(2.75rem,5.2vw,4.65rem)] font-medium leading-[1.03] tracking-[-0.02em] text-[var(--ink)] [text-wrap:balance]">
                  {profile.headlineLead}{' '}
                  <em className="font-normal italic text-[var(--accent)]">
                    {profile.headlineEmphasis}
                  </em>
                </h1>

                <p className="mt-7 max-w-[60ch] text-[16px] leading-[1.72] text-[var(--ink-secondary)]">
                  {profile.summary}
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setInquiryOpen(true)}
                    className="min-h-[44px] cursor-pointer rounded-sm bg-[var(--accent)] px-6 py-2.5 text-[14px] font-medium text-[var(--accent-ink)] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[var(--accent-hover)]"
                  >
                    Schedule Briefing
                  </button>
                  <a
                    href="#cases"
                    className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--border-strong)] px-6 py-2.5 text-[14px] font-medium text-[var(--ink)] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <span>Explore Mandates</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Quiet Editorial Metadata & Live Material Edition Switcher */}
              <div className="mt-12 flex flex-col justify-between gap-6 border-t border-[var(--border)] pt-6 sm:flex-row sm:items-end">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[var(--ink-muted)]">
                  <span>{profile.location}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{profile.experienceYears}</span>
                  <span aria-hidden="true">·</span>
                  <span>{profile.focus}</span>
                </div>

                {/* Live Bespoke Material Edition Switcher */}
                <div className="no-print flex flex-col gap-2 sm:items-end">
                  <span className="text-[11px] font-medium text-[var(--ink-muted)]">
                    Color Edition
                  </span>
                  <div
                    className="inline-flex items-center gap-1 border border-[var(--border)] bg-[var(--surface)] p-1"
                    role="group"
                    aria-label="Select visual edition palette"
                  >
                    {EDITIONS.map((item) => {
                      const active = item.id === edition;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setEdition(item.id)}
                          aria-pressed={active}
                          title={item.description}
                          className={`inline-flex min-h-[32px] cursor-pointer items-center gap-2 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap transition-colors duration-150 ${
                            active
                              ? 'bg-[var(--bg-subtle)] text-[var(--ink)]'
                              : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                          }`}
                        >
                          <span
                            className="inline-flex h-3 w-3 shrink-0 rounded-full border border-black/15"
                            style={{
                              background: `linear-gradient(135deg, ${item.swatchCanvas} 48%, ${item.swatchPrimary} 52%)`,
                            }}
                            aria-hidden="true"
                          />
                          <span className="hidden sm:inline">{item.label.split(' ')[0]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Full-Height Architectural Plate */}
            <div className="flex flex-col lg:col-span-5">
              <div
                className="relative flex-1 overflow-hidden border border-[var(--border)] bg-[var(--plate-tint)] min-h-[360px] lg:min-h-[520px]"
                style={{ boxShadow: 'var(--shadow-plate)' }}
              >
                <ResilientImage
                  src={resolveAssetUrl(profile.heroImage)}
                  alt="Monumental pale limestone architectural atrium bathed in overcast daylight"
                  fallbackTitle="Mineral Monograph"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-28"
                  style={{
                    background:
                      'linear-gradient(to top, var(--scrim-from), var(--scrim-via), transparent)',
                  }}
                />
                <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-4 text-white">
                  <div className="text-[12px] leading-snug opacity-90">
                    <p className="font-medium">{profile.handle}</p>
                    <p className="opacity-80">Monograph Edition · Europe</p>
                  </div>
                  <span className="font-display text-2xl font-medium italic tracking-wide">
                    {profile.initials}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-Column Quantified Impact Strip */}
          <div className="mt-12 grid grid-cols-2 gap-x-8 gap-y-8 border-y border-[var(--border)] py-8 md:mt-16 lg:grid-cols-4">
            {content.impactMetrics.map((metric, idx) => (
              <div key={`${metric.label}-${idx}`} className="flex flex-col">
                <span className="font-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-none tracking-tight text-[var(--ink)] tabular-nums">
                  {metric.value}
                </span>
                <span className="mt-2.5 text-[14px] font-semibold text-[var(--ink)]">
                  {metric.label}
                </span>
                <span className="mt-1 text-[13px] text-[var(--ink-muted)]">{metric.detail}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Quiet Editorial Marquee Divider */}
        {profile.marquee.length > 0 && (
          <div
            className="marquee-wrapper overflow-hidden border-y border-[var(--border)] bg-[var(--bg-subtle)] py-4"
            aria-hidden="true"
          >
            <div className="marquee-track flex items-center gap-10">
              {[...profile.marquee, ...profile.marquee].map((phrase, idx) => (
                <div key={`${phrase}-${idx}`} className="flex items-center gap-10">
                  <span className="font-display text-xl italic text-[var(--ink-secondary)] whitespace-nowrap">
                    {phrase}
                  </span>
                  <span className="h-1 w-1 rounded-full bg-[var(--accent)] opacity-70" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================================================================
            01. TRANSFORMATION ARCHITECTURE EXPLORER
            ================================================================ */}
        <section
          id="architecture"
          className="mx-auto max-w-[1280px] px-6 py-20 md:px-10 md:py-24"
        >
          <div className="grid grid-cols-1 gap-6 border-b border-[var(--border)] pb-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-mono-tabular text-[12px] text-[var(--accent)]">01. Practice</p>
              <h2 className="mt-3 font-display text-[clamp(2.15rem,3.8vw,3.3rem)] font-medium leading-[1.06] tracking-tight text-[var(--ink)] [text-wrap:balance]">
                Four strata of{' '}
                <em className="font-normal italic text-[var(--accent)]">durable</em> enterprise
                change.
              </h2>
            </div>
            <p className="max-w-[46ch] text-[15px] leading-[1.7] text-[var(--ink-secondary)] lg:col-span-5 lg:justify-self-end">
              Select any plane in the architectural diagram to inspect the advisory deliverables,
              governance patterns, and proof mandate behind each layer.
            </p>
          </div>

          <div className="mt-12">
            <ArchitectureExplorer
              layers={content.architectureLayers}
              onSelectCase={(id) => setSelectedCaseId(id)}
            />
          </div>

          {/* 3-Column Unboxed Technical Fluency Matrix */}
          <div className="mt-16 grid grid-cols-1 gap-10 border-t border-[var(--border)] pt-12 md:grid-cols-3">
            {content.skillGroups.map((group) => (
              <div key={group.title}>
                <h3 className="text-[14px] font-semibold text-[var(--ink)]">{group.title}</h3>
                <p className="mt-3.5 text-[14px] leading-[1.9] text-[var(--ink-secondary)]">
                  {group.items.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ================================================================
            02. SELECTED MANDATES
            ================================================================ */}
        <section
          id="cases"
          className="border-t border-[var(--border)] bg-[var(--bg-subtle)]/55 py-20 md:py-24"
        >
          <div className="mx-auto max-w-[1280px] px-6 md:px-10">
            <div className="flex flex-col justify-between gap-8 border-b border-[var(--border)] pb-10 lg:flex-row lg:items-end">
              <div>
                <p className="font-mono-tabular text-[12px] text-[var(--accent)]">
                  02. Selected Mandates
                </p>
                <h2 className="mt-3 font-display text-[clamp(2.15rem,3.8vw,3.3rem)] font-medium leading-[1.06] tracking-tight text-[var(--ink)] [text-wrap:balance]">
                  Archival proof of{' '}
                  <em className="font-normal italic text-[var(--accent)]">measured</em> outcomes.
                </h2>
              </div>

              {/* Functional Segmented Filter Tabs */}
              <div
                className="flex flex-wrap items-center gap-1 border border-[var(--border)] bg-[var(--surface)] p-1"
                role="tablist"
                aria-label="Filter case studies by discipline"
              >
                {CASE_FILTERS.map((filter) => {
                  const isActive = filter === activeFilter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveFilter(filter)}
                      className={`min-h-[36px] cursor-pointer px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                        isActive
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {filter}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2">
              {filteredCases.map((study) => (
                <article
                  key={study.id}
                  className="group flex flex-col border border-[var(--border)] bg-[var(--surface)] transition-colors duration-200 hover:border-[var(--accent)]"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedCaseId(study.id)}
                    className="flex h-full cursor-pointer flex-col text-left"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--plate-tint)]">
                      <ResilientImage
                        src={resolveAssetUrl(study.image)}
                        alt={study.imageAlt}
                        fallbackTitle={study.client}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <div
                        className="absolute inset-x-0 bottom-0 h-24"
                        style={{
                          background:
                            'linear-gradient(to top, var(--scrim-from), var(--scrim-via), transparent)',
                        }}
                      />
                      <div className="absolute inset-x-5 bottom-4 flex items-baseline justify-between gap-4 text-white">
                        <span className="font-mono-tabular text-[12px] opacity-90">
                          {study.index}
                        </span>
                        <span className="font-display text-2xl font-medium tabular-nums">
                          {study.metric}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6 md:p-7">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--ink-muted)]">
                          <span>{study.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{study.client}</span>
                        </div>
                        <h3 className="mt-2.5 font-display text-[1.85rem] font-medium leading-[1.12] tracking-tight text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                          {study.title}
                        </h3>
                        <p className="mt-3 text-[14px] leading-[1.68] text-[var(--ink-secondary)]">
                          {study.summary}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between gap-4 border-t border-[var(--border)] pt-4">
                        <span className="text-[12px] text-[var(--ink-muted)] truncate">
                          {study.disciplines.join(' · ')}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--accent)] whitespace-nowrap shrink-0">
                          <span>Read Plate</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </div>
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================
            03. CAREER TRAJECTORY LEDGER
            ================================================================ */}
        <section id="trajectory" className="border-t border-[var(--border)] py-20 md:py-24">
          <div className="mx-auto max-w-[1280px] px-6 md:px-10">
            <div className="grid grid-cols-1 gap-6 pb-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <p className="font-mono-tabular text-[12px] text-[var(--accent)]">
                  03. Career Trajectory
                </p>
                <h2 className="mt-3 font-display text-[clamp(2.15rem,3.8vw,3.3rem)] font-medium leading-[1.06] tracking-tight text-[var(--ink)] [text-wrap:balance]">
                  Leadership across{' '}
                  <em className="font-normal italic text-[var(--accent)]">regulated</em> global
                  programs.
                </h2>
              </div>
              <p className="max-w-[46ch] text-[15px] leading-[1.7] text-[var(--ink-secondary)] lg:col-span-5 lg:justify-self-end">
                Expand any engagement row below to review program scope, architectural leadership,
                and verified business impact.
              </p>
            </div>

            <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
              {content.experience.map((item) => {
                const isExpanded = item.id === expandedRoleId;
                return (
                  <div key={item.id} className="transition-colors duration-150">
                    <button
                      type="button"
                      onClick={() => setExpandedRoleId(isExpanded ? '' : item.id)}
                      aria-expanded={isExpanded}
                      className="grid w-full cursor-pointer grid-cols-1 gap-4 py-7 text-left transition-colors hover:bg-[var(--bg-subtle)]/50 md:grid-cols-12 md:items-center md:px-3"
                    >
                      <div className="font-mono-tabular text-[13px] text-[var(--ink-muted)] md:col-span-3">
                        {item.period}
                      </div>

                      <div className="md:col-span-8">
                        <h3 className="font-display text-[1.65rem] font-medium leading-tight text-[var(--ink)]">
                          {item.role}
                        </h3>
                        <p className="mt-1 text-[13px] text-[var(--ink-muted)]">
                          <span>{item.company}</span>
                          <span aria-hidden="true" className="mx-2">
                            ·
                          </span>
                          <span>{item.location}</span>
                        </p>
                      </div>

                      <div className="flex md:col-span-1 md:justify-end">
                        <ChevronDown
                          className={`h-5 w-5 text-[var(--ink-muted)] transition-transform duration-200 ${
                            isExpanded ? 'rotate-180 text-[var(--accent)]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="animate-fade-in grid grid-cols-1 gap-6 pb-8 pt-1 md:grid-cols-12 md:px-3">
                        <div className="hidden md:col-span-3 md:block" />
                        <div className="md:col-span-8">
                          <p className="max-w-[65ch] text-[15px] leading-[1.7] text-[var(--ink-secondary)]">
                            {item.summary}
                          </p>
                          <ul className="mt-5 space-y-2.5">
                            {item.bullets.map((bullet) => (
                              <li
                                key={bullet}
                                className="flex items-baseline gap-3 text-[14px] leading-[1.68] text-[var(--ink-secondary)]"
                              >
                                <span
                                  className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]"
                                  aria-hidden="true"
                                />
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                          <p className="mt-5 text-[12px] text-[var(--ink-muted)]">
                            {item.focusAreas.join(' · ')}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================
            04. CREDENTIALS & EXECUTIVE COUNSEL
            ================================================================ */}
        <section
          id="credentials"
          className="border-t border-[var(--border)] bg-[var(--bg-subtle)]/55 py-20 md:py-24"
        >
          <div className="mx-auto max-w-[1280px] px-6 md:px-10">
            <div>
              <p className="font-mono-tabular text-[12px] text-[var(--accent)]">
                04. Credentials &amp; Counsel
              </p>
              <h2 className="mt-3 font-display text-[clamp(2.15rem,3.8vw,3.3rem)] font-medium leading-[1.06] tracking-tight text-[var(--ink)] [text-wrap:balance]">
                Trusted by boards, CIOs, and{' '}
                <em className="font-normal italic text-[var(--accent)]">engineering</em> leaders.
              </h2>
            </div>

            {/* 3-Column Executive Testimonials */}
            <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
              {content.testimonials.map((item, idx) => (
                <figure
                  key={`${item.name}-${idx}`}
                  className="flex flex-col justify-between border border-[var(--border)] bg-[var(--surface)] p-7"
                >
                  <blockquote className="font-display text-[1.38rem] font-normal italic leading-[1.45] text-[var(--ink)]">
                    “{item.quote}”
                  </blockquote>
                  <figcaption className="mt-7 border-t border-[var(--border)] pt-4">
                    <p className="text-[14px] font-semibold text-[var(--ink)]">{item.name}</p>
                    <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
                      {item.title} · {item.organization}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>

            {/* Certifications Ledger */}
            <div className="mt-16 border-t border-[var(--border)] pt-12">
              <h3 className="text-[14px] font-semibold text-[var(--ink)]">
                Professional Accreditations &amp; Certifications
              </h3>
              <div className="mt-6 grid grid-cols-1 divide-y divide-[var(--border)] border-y border-[var(--border)] md:grid-cols-2 md:divide-y-0">
                {content.certifications.map((cert, idx) => (
                  <div
                    key={`${cert.code}-${cert.name}-${idx}`}
                    className={`flex items-baseline justify-between gap-4 py-5 ${
                      idx < content.certifications.length - 2
                        ? 'md:border-b md:border-[var(--border)]'
                        : ''
                    } ${idx % 2 === 0 ? 'md:pr-10' : 'md:border-l md:border-[var(--border)] md:pl-10'}`}
                  >
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span className="font-mono-tabular text-[12px] font-bold text-[var(--accent)] shrink-0">
                        {cert.code}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[15px] font-medium text-[var(--ink)]">{cert.name}</p>
                        <p className="mt-0.5 text-[13px] text-[var(--ink-muted)]">{cert.issuer}</p>
                      </div>
                    </div>
                    <span className="font-mono-tabular text-[12px] text-[var(--ink-muted)] shrink-0">
                      {cert.year}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Industries Band */}
            <div className="mt-12 flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
              <span className="text-[13px] font-semibold text-[var(--ink)] shrink-0">
                Sectors Advised
              </span>
              <p className="text-[14px] leading-[1.7] text-[var(--ink-secondary)] sm:text-right">
                {content.industries.join(' · ')}
              </p>
            </div>
          </div>
        </section>

        {/* ================================================================
            05. ADVISORY INQUIRY BAND
            ================================================================ */}
        <section id="contact" className="border-t border-[var(--border)] py-20 md:py-24">
          <div className="mx-auto max-w-[1280px] px-6 md:px-10">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <p className="font-mono-tabular text-[12px] text-[var(--accent)]">
                  05. Advisory Inquiry
                </p>
                <h2 className="mt-3 font-display text-[clamp(2.35rem,4.4vw,3.85rem)] font-medium leading-[1.04] tracking-tight text-[var(--ink)] [text-wrap:balance]">
                  {profile.ctaTitle}
                </h2>
                <p className="mt-5 max-w-[58ch] text-[15px] leading-[1.72] text-[var(--ink-secondary)]">
                  {profile.ctaSubtitle}
                </p>
                <div className="no-print mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setInquiryOpen(true)}
                    className="min-h-[44px] cursor-pointer rounded-sm bg-[var(--accent)] px-6 py-2.5 text-[14px] font-medium text-[var(--accent-ink)] whitespace-nowrap transition-colors hover:bg-[var(--accent-hover)]"
                  >
                    Schedule Briefing
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-[var(--border-strong)] px-5 py-2.5 text-[14px] font-medium text-[var(--ink)] whitespace-nowrap transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    <span>Print Dossier</span>
                  </button>
                </div>
              </div>

              {/* Direct Contacts Column */}
              <div className="divide-y divide-[var(--border)] border-y border-[var(--border)] lg:col-span-5">
                <div className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="text-[12px] text-[var(--ink-muted)]">Direct Email</p>
                    <a
                      href={`mailto:${profile.email}`}
                      className="font-mono-tabular text-[13px] text-[var(--ink)] hover:text-[var(--accent)]"
                    >
                      {profile.email}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('footer-email', profile.email)}
                    aria-label="Copy email address"
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-[var(--border)] px-3 text-[12px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {copiedContact === 'footer-email' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {profile.phones.map((phone) => {
                  const copyKey = `phone-${phone.region}`;
                  return (
                    <div
                      key={`${phone.region}-${phone.number}`}
                      className="flex items-center justify-between gap-4 py-4"
                    >
                      <div>
                        <p className="text-[12px] text-[var(--ink-muted)]">{phone.region}</p>
                        <a
                          href={`tel:${phone.number.replace(/\s+/g, '')}`}
                          className="font-mono-tabular text-[13px] text-[var(--ink)] hover:text-[var(--accent)]"
                        >
                          {phone.number}
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(copyKey, phone.number)}
                        aria-label={`Copy ${phone.region} phone number`}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-[var(--border)] px-3 text-[12px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        {copiedContact === copyKey ? (
                          <>
                            <Check
                              className="h-3.5 w-3.5 text-[var(--accent)]"
                              aria-hidden="true"
                            />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 py-4 text-[13px] font-medium">
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--ink)] hover:text-[var(--accent)]"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--ink)] hover:text-[var(--accent)]"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--ink)] hover:text-[var(--accent)]"
                  >
                    <span>{profile.handle}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--bg-subtle)]/50">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-4 px-6 py-8 text-[13px] text-[var(--ink-muted)] sm:flex-row sm:items-center md:px-10">
          <p>
            © {new Date().getFullYear()} {profile.name} · {profile.handle}
          </p>

          <div className="no-print flex flex-wrap items-center gap-5">
            {EDITIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setEdition(item.id)}
                className={`cursor-pointer text-[12px] transition-colors ${
                  item.id === edition
                    ? 'font-semibold text-[var(--accent)] underline underline-offset-4'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              className="inline-flex cursor-pointer items-center gap-1 text-[12px] text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
            >
              <span>Top</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>

      {/* Case Study Monograph Slide-Over Drawer */}
      <CaseStudyDrawer
        study={selectedCase}
        onClose={() => setSelectedCaseId(null)}
        onNavigate={handleNavigateCase}
        onOpenInquiry={() => setInquiryOpen(true)}
      />

      {/* Advisory Inquiry Modal */}
      <AdvisoryModal
        profile={profile}
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
      />

      {/* Hidden Owner-Only Edit Control (NEVER rendered for regular viewers) */}
      {ownerMode && (
        <>
          <button
            type="button"
            onClick={() => setEditorOpen(true)}
            className="no-print animate-fade-in fixed bottom-5 right-5 z-40 inline-flex min-h-[42px] cursor-pointer items-center gap-2 border border-[var(--accent)] bg-[var(--surface)] px-4 py-2 text-[13px] font-medium text-[var(--accent)] shadow-lg transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
          >
            <PenLine className="h-4 w-4" aria-hidden="true" />
            <span>{contentState.hasDraft ? 'Edit Page · Draft' : 'Edit Page'}</span>
          </button>

          <OwnerEditorDrawer
            open={editorOpen}
            content={content}
            hasUnsavedDraft={contentState.hasDraft}
            onChange={handleUpdateContent}
            onReset={handleResetContent}
            onClose={() => setEditorOpen(false)}
            onLockOwner={handleLockOwner}
          />
        </>
      )}
    </div>
  );
}
