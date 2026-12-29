import { useCallback, useEffect, useState } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  Moon,
  PenLine,
  Printer,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  DEFAULT_CONTENT,
  type ExecutiveContent,
} from './data/portfolioData';
import { Header } from './components/Header';
import { InlineText } from './components/InlineText';
import { RecognitionSection } from './components/RecognitionSection';
import { ClientDirectory } from './components/ClientDirectory';
import { MandateLensSwitcher } from './components/MandateLensSwitcher';
import { RecommendationsSection } from './components/RecommendationsSection';
import { GlobalFootprintMap } from './components/GlobalFootprintMap';
import { CareerMilestoneVision } from './components/CareerMilestoneVision';
import { AdvisoryModal } from './components/AdvisoryModal';
import { OwnerEditorDrawer, type EditorTab } from './components/OwnerEditorDrawer';
import {
  CareerSketchSpot,
  ContactSketchSpot,
  HeroSketchSpot,
  MandateSketchStrip,
  SignatureStroke,
} from './components/SketchMotion';
import { MetricStickVignette } from './components/MetricStickVignette';
import { SketchTourGuide } from './components/SketchTourGuide';
import { LiveCasesView } from './components/LiveCasesView';
import type { ViewMode } from './components/Header';
import { RichTextView } from './lib/richText';

const THEME_STORAGE_KEY = 'sak-monograph-theme';
const MOTION_STORAGE_KEY = 'sak-monograph-motion';
const VIEW_STORAGE_KEY = 'sak-monograph-view';
const CONTENT_STORAGE_KEY = 'sak-boardroom-content-v3';

function getInitialView(): ViewMode {
  try {
    return window.localStorage.getItem(VIEW_STORAGE_KEY) === 'cases' ? 'cases' : 'classic';
  } catch {
    return 'classic';
  }
}

function getInitialDark(): boolean {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) !== 'light';
  } catch {
    return true;
  }
}

function getInitialMotion(): boolean {
  try {
    return window.localStorage.getItem(MOTION_STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

function getInitialContent(): { data: ExecutiveContent; hasDraft: boolean } {
  try {
    const saved = window.localStorage.getItem(CONTENT_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as ExecutiveContent;
      if (parsed?.profile && Array.isArray(parsed.career) && Array.isArray(parsed.mandates)) {
        if (Array.isArray(parsed.clients)) {
          parsed.clients = parsed.clients.map((c) =>
            (c.sector as string) === 'Oil & Gas' ? { ...c, sector: 'Energy & Industry' } : c
          );
        }
        parsed.recommendations = Array.isArray(parsed.recommendations)
          ? parsed.recommendations
          : [];
        if (!Array.isArray(parsed.mandateLenses) || parsed.mandateLenses.length === 0) {
          parsed.mandateLenses = DEFAULT_CONTENT.mandateLenses ?? [];
        }
        if (Array.isArray(parsed.profile.phones)) {
          parsed.profile.phones = parsed.profile.phones.map((p) => {
            const isLegacyNumber = p.number.replace(/\s+/g, '') === '+37061161466';
            const isLegacyRegion = p.region.toLowerCase().includes('lithuania');
            if (!isLegacyNumber && !isLegacyRegion) return p;
            return {
              ...p,
              ...(isLegacyNumber ? { number: '+48 798 000 106' } : {}),
              ...(isLegacyRegion ? { region: 'Europe (Poland)' } : {}),
            };
          });
        }
        if (Array.isArray(parsed.metrics)) {
          parsed.metrics = parsed.metrics.map((m) =>
            m.value.trim().toLowerCase() === '20+ yrs'
              ? { ...m, value: '~25 yrs' }
              : m
          );
        }
        const normalizedLoc = (parsed.profile.location ?? '').trim().toLowerCase();
        if (normalizedLoc === 'poland & india' || normalizedLoc === 'eur | asia | us | me') {
          parsed.profile.location = 'Asia, Europe, Middle East, US';
        }
        return { data: parsed, hasDraft: true };
      }
    }
  } catch {
    // Ignore storage errors
  }
  return { data: DEFAULT_CONTENT, hasDraft: false };
}

export default function App() {
  const [dark, setDark] = useState<boolean>(getInitialDark);
  const [motionEnabled, setMotionEnabled] = useState<boolean>(getInitialMotion);
  const [viewMode, setViewMode] = useState<ViewMode>(getInitialView);
  const [contentState, setContentState] = useState(getInitialContent);
  const [ownerMode, setOwnerMode] = useState<boolean>(false);
  const [editorOpen, setEditorOpen] = useState<boolean>(false);
  const [editorTab, setEditorTab] = useState<EditorTab>('profile');
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [clientsOpen, setClientsOpen] = useState(false);
  const [expandedSector, setExpandedSector] = useState<string | null>(null);
  const [activeLensId, setActiveLensId] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const content = contentState.data;
  const profile = content.profile;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', dark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [dark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, motionEnabled ? 'on' : 'off');
    } catch {
      // Ignore storage errors
    }
  }, [motionEnabled]);

  useEffect(() => {
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, viewMode);
    } catch {
      // Ignore storage errors
    }
  }, [viewMode]);

  const handleViewModeChange = useCallback((next: ViewMode) => {
    setViewMode(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    setAvatarFailed(false);
  }, [profile.avatarUrl]);

  // Owner edit mode stays strictly in memory and toggles via Ctrl/Cmd + Alt + Shift + K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (
        (e.metaKey || e.ctrlKey) &&
        e.altKey &&
        e.shiftKey &&
        e.key.toLowerCase() === 'k'
      ) {
        e.preventDefault();
        setOwnerMode((prev) => {
          if (prev) setEditorOpen(false);
          return !prev;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const updateContent = useCallback((next: ExecutiveContent) => {
    setContentState({ data: next, hasDraft: true });
    try {
      window.localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const updateProfileField = useCallback(
    <K extends keyof ExecutiveContent['profile']>(
      key: K,
      value: ExecutiveContent['profile'][K]
    ) => {
      setContentState((prev) => {
        const next: ExecutiveContent = {
          ...prev.data,
          profile: { ...prev.data.profile, [key]: value },
        };
        try {
          window.localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return { data: next, hasDraft: true };
      });
    },
    []
  );

  const handleReset = useCallback(() => {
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
  }, []);

  return (
    <div id="top" className="relative min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <Header
        brandName={profile.name}
        motionEnabled={motionEnabled}
        viewMode={viewMode}
        onViewModeChange={handleViewModeChange}
      />

      {viewMode === 'cases' ? (
        <LiveCasesView
          content={content}
          dark={dark}
          motionEnabled={motionEnabled}
          avatarFailed={avatarFailed}
          onAvatarError={() => setAvatarFailed(true)}
          onOpenInquiry={() => setInquiryOpen(true)}
        />
      ) : (
      <main className="relative z-10 mx-auto max-w-[1200px] px-6 md:px-10">
        {/* ================================================================
            CHAPTER I — Executive Hero Split & Proof Strip
            ================================================================ */}
        <section id="overview" className="scroll-mt-20 pb-16 pt-12 md:pb-24 md:pt-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <InlineText
                as="p"
                value={profile.kicker}
                editable={ownerMode}
                onSave={(v) => updateProfileField('kicker', v)}
                className="text-[13px] font-medium text-[var(--accent)]"
              />

              <InlineText
                as="h1"
                value={profile.headline}
                editable={ownerMode}
                onSave={(v) => updateProfileField('headline', v)}
                className="mt-5 font-display text-[clamp(2.75rem,5.2vw,4.35rem)] font-medium leading-[1.06] tracking-[-0.02em] text-[var(--ink)] [text-wrap:balance]"
              />

              <InlineText
                as="p"
                multiline
                value={profile.valueProposition}
                editable={ownerMode}
                onSave={(v) => updateProfileField('valueProposition', v)}
                className="mt-6 max-w-[62ch] text-[16px] leading-[1.75] text-[var(--ink-secondary)]"
              />
            </div>

            {/* Right Column: Curated Editorial Portrait Plate */}
            <figure className="lg:col-span-5 lg:justify-self-end">
              <div className="w-full max-w-[210px] overflow-hidden">
                <div className="aspect-square w-full overflow-hidden">
                  {profile.avatarUrl && !avatarFailed ? (
                    <img
                      src={profile.avatarUrl}
                      alt={profile.name}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                      className="h-full w-full object-cover object-center grayscale-[18%] contrast-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[var(--bg-subtle)]">
                      <span className="font-display text-6xl font-medium italic text-[var(--accent)]">
                        {profile.initials}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <HeroSketchSpot enabled={motionEnabled} />
            </figure>
          </div>

          {/* Full-Width 4-Column Proof Strip */}
          <div
            id="proof-strip"
            className="mt-16 grid scroll-mt-24 grid-cols-2 gap-x-8 gap-y-8 border-y border-[var(--border)] py-9 lg:grid-cols-4"
          >
            {content.metrics.map((metric, idx) => (
              <div key={idx} className="flex flex-col items-start">
                <div className="no-print mb-1.5">
                  <MetricStickVignette
                    metricValue={metric.value}
                    metricLabel={metric.label}
                    index={idx}
                    enabled={motionEnabled}
                  />
                </div>
                <InlineText
                  as="span"
                  value={metric.value}
                  editable={ownerMode}
                  onSave={(v) => {
                    const next = [...content.metrics];
                    next[idx] = { ...next[idx], value: v };
                    updateContent({ ...content, metrics: next });
                  }}
                  className="block font-display text-[clamp(2.25rem,3.4vw,3rem)] font-medium leading-none tracking-[-0.02em] text-[var(--accent)] tabular-nums"
                />
                <p className="mt-2.5 text-[14px] font-semibold text-[var(--ink)]">
                  {metric.label}
                </p>
                <p className="mt-1 text-[12.5px] leading-snug text-[var(--ink-muted)]">
                  {metric.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ================================================================
            CHAPTER II — Executive Summary & Institutional Dossier
            ================================================================ */}
        <section id="summary" className="scroll-mt-20 py-16 md:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
                Executive Summary
              </p>
              <InlineText
                as="p"
                multiline
                value={profile.executiveSummary}
                editable={ownerMode}
                onSave={(v) => updateProfileField('executiveSummary', v)}
                className="executive-dropcap mt-6 max-w-[66ch] text-[16px] leading-[1.85] text-[var(--ink-secondary)]"
              />
            </div>

            <div className="lg:col-span-5">
              <dl className="divide-y divide-[var(--border)] border-y border-[var(--border)] text-[13.5px]">
                <div className="grid grid-cols-3 gap-4 py-4">
                  <dt className="text-[var(--ink-muted)]">Certification</dt>
                  <dd className="col-span-2 text-[var(--ink)]">
                    <InlineText
                      as="span"
                      value={profile.credentialLine}
                      editable={ownerMode}
                      onSave={(v) => updateProfileField('credentialLine', v)}
                      title="Click to edit certifications line"
                    />
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-4 py-4">
                  <dt className="text-[var(--ink-muted)]">Footprint</dt>
                  <dd className="col-span-2 text-[var(--ink)]">
                    <InlineText
                      as="span"
                      value={profile.location}
                      editable={ownerMode}
                      onSave={(v) => updateProfileField('location', v)}
                      title="Click to edit operating footprint"
                    />
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-4 py-4">
                  <dt className="pt-0.5 text-[var(--ink-muted)]">Exposure</dt>
                  <dd className="col-span-2 text-[var(--ink)]">
                    {ownerMode ? (
                      <InlineText
                        as="span"
                        multiline
                        value={profile.industries
                          .flatMap((item) => item.split(/[|·,]/))
                          .map((s) => s.trim())
                          .filter(Boolean)
                          .join('\n')}
                        editable
                        onSave={(v) =>
                          updateProfileField(
                            'industries',
                            v
                              .split(/[\n|·,]/)
                              .map((s) => s.trim())
                              .filter(Boolean)
                          )
                        }
                        title="Click to edit exposure (one per line, or separate with |, ·, or ,)"
                      />
                    ) : (
                      <ul className="divide-y divide-[var(--border)]/60 border-l-[1.5px] border-[var(--rule-bronze)]/60 pl-3.5">
                        {profile.industries
                          .flatMap((item) => item.split(/[|·,]/))
                          .map((s) => s.trim())
                          .filter(Boolean)
                          .map((sector, idx) => {
                            const sectorClients = content.clients.filter(
                              (c) => c.sector.trim().toLowerCase() === sector.toLowerCase()
                            );
                            const isOpen = expandedSector === sector;

                            return (
                              <li key={`${sector}-${idx}`} className="py-1.5 first:pt-0 last:pb-0">
                                <button
                                  type="button"
                                  aria-expanded={isOpen}
                                  onClick={() =>
                                    setExpandedSector((prev) => (prev === sector ? null : sector))
                                  }
                                  className="group flex w-full cursor-pointer items-center justify-between gap-2 text-left text-[13.5px] leading-snug text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                                >
                                  <span className="flex items-baseline gap-2.5 min-w-0">
                                    <span className="font-mono-tabular text-[10.5px] text-[var(--rule-bronze)] shrink-0">
                                      {String(idx + 1).padStart(2, '0')}
                                    </span>
                                    <span className={isOpen ? 'font-medium text-[var(--accent)]' : ''}>
                                      {sector}
                                    </span>
                                  </span>
                                  {sectorClients.length > 0 && (
                                    <span className="flex shrink-0 items-center gap-1.5 text-[var(--ink-muted)] transition-colors group-hover:text-[var(--accent)]">
                                      <span className="font-mono-tabular text-[10.5px]">
                                        {sectorClients.length}
                                      </span>
                                      <ChevronDown
                                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                                          isOpen ? 'rotate-180 text-[var(--accent)]' : ''
                                        }`}
                                        aria-hidden="true"
                                      />
                                    </span>
                                  )}
                                </button>
                                {isOpen && sectorClients.length > 0 && (
                                  <ul className="animate-fade-in mt-2 ml-6 flex flex-wrap gap-x-2 gap-y-1 border-l border-[var(--border-strong)] pl-3 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                                    {sectorClients.map((client, cIdx) => (
                                      <li key={`${client.name}-${cIdx}`} className="inline-flex items-center">
                                        <span>{client.name}</span>
                                        {cIdx < sectorClients.length - 1 && (
                                          <span aria-hidden="true" className="ml-2 text-[var(--border-strong)]">
                                            ·
                                          </span>
                                        )}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </li>
                            );
                          })}
                      </ul>
                    )}
                  </dd>
                </div>
                <div className="grid grid-cols-3 gap-4 py-4">
                  <dt className="text-[var(--ink-muted)]">Languages</dt>
                  <dd className="col-span-2 text-[var(--ink)]">
                    <InlineText
                      as="span"
                      value={profile.languages.join(' · ')}
                      editable={ownerMode}
                      onSave={(v) =>
                        updateProfileField(
                          'languages',
                          v
                            .split(/[·,]/)
                            .map((s) => s.trim())
                            .filter(Boolean)
                        )
                      }
                      title="Click to edit languages (separate items with · or ,)"
                    />
                  </dd>
                </div>
              </dl>
              {ownerMode && (
                <button
                  type="button"
                  onClick={() => {
                    setEditorTab('profile');
                    setEditorOpen(true);
                  }}
                  className="no-print mt-3 cursor-pointer border-b border-[var(--accent)] pb-0.5 text-[12px] font-medium text-[var(--accent)]"
                >
                  Edit dossier details
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ================================================================
            CHAPTER III — 01. Enterprise Consulting & Global Delivery Mandate
            ================================================================ */}
        <section id="mandate" className="scroll-mt-20 border-t border-[var(--border)] py-16 md:py-24">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
                01. Mandate
              </p>
              <h2 className="mt-2 font-display text-[clamp(2.1rem,3.6vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.015em] text-[var(--ink)] [text-wrap:balance]">
                Enterprise consulting &amp; global delivery mandate.
              </h2>
            </div>
            {ownerMode && (
              <button
                type="button"
                onClick={() => {
                  setEditorTab('mandate');
                  setEditorOpen(true);
                }}
                className="no-print cursor-pointer self-start border-b border-[var(--accent)] pb-0.5 text-[12px] font-medium text-[var(--accent)] md:self-auto"
              >
                Edit mandate pillars
              </button>
            )}
          </div>

          <MandateSketchStrip enabled={motionEnabled} />

          <MandateLensSwitcher
            lenses={content.mandateLenses ?? []}
            activeLensId={activeLensId}
            onSelectLens={setActiveLensId}
          />

          {(() => {
            const activeLens = activeLensId
              ? (content.mandateLenses ?? []).find((l) => l.id === activeLensId) ?? null
              : null;
            const highlighted = activeLens ? new Set(activeLens.mandateIndices) : null;

            return (
              <div className="grid grid-cols-1 gap-x-12 gap-y-0 border-t border-[var(--border)] md:grid-cols-2">
                {content.mandates.map((item) => {
                  const isMatch = !highlighted || highlighted.has(item.index);
                  return (
                    <article
                      key={`${item.index}-${item.title}`}
                      className={`border-b border-[var(--border)] py-8 transition-all duration-200 ${
                        highlighted
                          ? isMatch
                            ? 'border-t border-t-[var(--accent)] -mt-[1px]'
                            : 'opacity-45 hover:opacity-90'
                          : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tabular text-[12px] text-[var(--accent)]">
                          {item.index}.
                        </span>
                        {highlighted && isMatch && (
                          <span className="font-mono-tabular text-[11px] text-[var(--accent)]">
                            Key pillar
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 font-display text-[1.7rem] font-medium leading-snug text-[var(--ink)]">
                        {item.title}
                      </h3>
                      <RichTextView
                        value={item.summary}
                        className="mt-3 max-w-[54ch] text-[14.5px] leading-[1.72] text-[var(--ink-secondary)]"
                      />
                    </article>
                  );
                })}
              </div>
            );
          })()}
        </section>

        {/* ================================================================
            CHAPTER IV — 02. Career Journey (2000 — Present)
            ================================================================ */}
        <section id="career" className="scroll-mt-20 border-t border-[var(--border)] py-16 md:py-24">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
                02. Career Journey
              </p>
              <h2 className="mt-2 font-display text-[clamp(2.1rem,3.6vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.015em] text-[var(--ink)] [text-wrap:balance]">
                Two and half decades across Asia, Europe, Middle East, US.
              </h2>
            </div>
            {ownerMode && (
              <button
                type="button"
                onClick={() => {
                  setEditorTab('career');
                  setEditorOpen(true);
                }}
                className="no-print cursor-pointer self-start border-b border-[var(--accent)] pb-0.5 text-[12px] font-medium text-[var(--accent)] md:self-auto"
              >
                Edit career journey
              </button>
            )}
            {!ownerMode && <CareerSketchSpot enabled={motionEnabled} />}
          </div>

          <CareerMilestoneVision
            career={content.career}
            editable={ownerMode}
            onUpdateHighlightsRich={(careerId, nextHtml) =>
              updateContent({
                ...content,
                career: content.career.map((c) =>
                  c.id === careerId ? { ...c, highlightsRich: nextHtml } : c
                ),
              })
            }
          />
        </section>

        {/* ================================================================
            CHAPTER V — 03. Selected Honors, Certifications & Academics
            ================================================================ */}
        <section id="recognition" className="scroll-mt-20 border-t border-[var(--border)] py-16 md:py-24">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
                03. Recognition
              </p>
              <h2 className="mt-2 font-display text-[clamp(2.1rem,3.6vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.015em] text-[var(--ink)] [text-wrap:balance]">
                Selected honors, credentials &amp; academics.
              </h2>
            </div>
            {ownerMode && (
              <button
                type="button"
                onClick={() => {
                  setEditorTab('honors');
                  setEditorOpen(true);
                }}
                className="no-print cursor-pointer self-start border-b border-[var(--accent)] pb-0.5 text-[12px] font-medium text-[var(--accent)] md:self-auto"
              >
                Edit honors &amp; credentials
              </button>
            )}
          </div>

          <RecognitionSection
            honors={content.honors}
            certifications={content.certifications}
            education={content.education}
          />
        </section>

        {/* ================================================================
            CHAPTER VI — 04. Global Client Universe
            ================================================================ */}
        <section id="clients" className="scroll-mt-20 border-t border-[var(--border)] py-16 md:py-24">
          <button
            type="button"
            onClick={() => setClientsOpen((prev) => !prev)}
            aria-expanded={clientsOpen}
            aria-controls="clients-directory-panel"
            className="group flex w-full cursor-pointer flex-col justify-between gap-5 text-left md:flex-row md:items-end"
          >
            <div className="max-w-2xl">
              <p className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
                04. Selected Client Experience
              </p>
              <h2 className="mt-2 font-display text-[clamp(2.1rem,3.6vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.015em] text-[var(--ink)] transition-colors group-hover:text-[var(--accent)] [text-wrap:balance]">
                Trusted across global enterprises &amp; institutions.
              </h2>
            </div>
            <div className="flex flex-col items-start gap-3 md:items-end">
              <p className="max-w-[40ch] text-[13.5px] leading-[1.68] text-[var(--ink-muted)] md:text-right">
                Advisory, pre-sales shaping, Transition &amp; Transformation, and steady-state
                delivery spanning regulated global sectors.
              </p>
              <span className="inline-flex min-h-[32px] items-center gap-1.5 border-b border-[var(--border-strong)] pb-0.5 text-[13px] font-medium text-[var(--ink)] transition-colors group-hover:border-[var(--accent)] group-hover:text-[var(--accent)]">
                <span>{clientsOpen ? 'Hide client directory' : 'View client directory'}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    clientsOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </span>
            </div>
          </button>

          {clientsOpen && (
            <div id="clients-directory-panel" className="animate-fade-in mt-10">
              <ClientDirectory clients={content.clients} />
            </div>
          )}
        </section>

        {/* ================================================================
            CHAPTER VII — 05. Recommendations (LinkedIn & Executive Endorsements)
            ================================================================ */}
        <RecommendationsSection
          recommendations={content.recommendations ?? []}
          linkedinUrl={profile.linkedin}
          ownerMode={ownerMode}
          onEdit={() => {
            setEditorTab('recommendations');
            setEditorOpen(true);
          }}
        />

        {/* ================================================================
            CLOSING — Direct Executive Contact
            ================================================================ */}
        <section id="contact" className="scroll-mt-20 border-t border-[var(--border)] py-12 md:py-16">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <ContactSketchSpot enabled={motionEnabled} />
              <SignatureStroke initials="Srini" enabled={motionEnabled} />
              <div className="no-print mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setInquiryOpen(true)}
                  className="min-h-[44px] cursor-pointer rounded-sm bg-[var(--accent)] px-6 py-2.5 text-[14px] font-medium text-[var(--accent-ink)] whitespace-nowrap transition-colors hover:bg-[var(--accent-hover)]"
                >
                  Schedule a Briefing
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm border border-[var(--border-strong)] px-5 py-2.5 text-[14px] font-medium text-[var(--ink)] whitespace-nowrap transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>Print Dossier</span>
                </button>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium">
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 border-b border-transparent pb-0.5 text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 border-b border-transparent pb-0.5 text-[var(--ink-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <GlobalFootprintMap dark={dark} motionEnabled={motionEnabled} />
            </div>
          </div>
        </section>
      </main>
      )}

      {/* Quiet Footer */}
      <footer className="border-t border-[var(--border)]">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-6 py-7 text-[12.5px] text-[var(--ink-muted)] sm:flex-row sm:items-center md:px-10">
          <p>
            © {new Date().getFullYear()} {profile.name} · {profile.handle}
          </p>
          <div className="no-print flex items-center gap-5">
            <button
              type="button"
              onClick={() => setMotionEnabled((prev) => !prev)}
              aria-pressed={motionEnabled}
              aria-label={motionEnabled ? 'Turn off sketch motion' : 'Turn on sketch motion'}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 text-[12px] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
            >
              <Sparkles
                className={`h-3.5 w-3.5 ${motionEnabled ? 'text-[var(--accent)]' : 'opacity-50'}`}
                aria-hidden="true"
              />
              <span>{motionEnabled ? 'Motion On' : 'Motion Off'}</span>
            </button>
            <button
              type="button"
              onClick={() => setDark((prev) => !prev)}
              aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 text-[12px] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
            >
              {dark ? <Sun className="h-3.5 w-3.5" aria-hidden="true" /> : <Moon className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{dark ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 text-[12px] text-[var(--ink)] hover:text-[var(--accent)]"
            >
              <span>Top</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>

      <AdvisoryModal
        profile={profile}
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
      />

      <SketchTourGuide
        content={content}
        enabled={motionEnabled}
        ownerMode={ownerMode}
      />

      {/* Hidden Owner-Only Inline + Drawer Edit Mode (in-memory only) */}
      {ownerMode && (
        <>
          <div className="no-print animate-fade-in fixed bottom-5 right-5 z-40 flex items-center gap-2 border border-[var(--accent)] bg-[var(--surface)] p-1.5 shadow-lg">
            <span className="px-2.5 text-[11px] font-medium text-[var(--accent)]">
              {contentState.hasDraft ? 'Edit Mode · Draft Saved' : 'Edit Mode Active'}
            </span>
            <button
              type="button"
              onClick={() => {
                setEditorTab('profile');
                setEditorOpen(true);
              }}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-sm bg-[var(--accent)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
            >
              <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Editor</span>
            </button>
          </div>

          <OwnerEditorDrawer
            open={editorOpen}
            initialTab={editorTab}
            content={content}
            hasUnsavedDraft={contentState.hasDraft}
            onChange={updateContent}
            onReset={handleReset}
            onClose={() => setEditorOpen(false)}
            onLockOwner={handleLockOwner}
          />
        </>
      )}
    </div>
  );
}
