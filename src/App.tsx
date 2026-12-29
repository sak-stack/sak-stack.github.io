import { useCallback, useEffect, useState } from 'react';
import {
  ArrowUp,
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
import { AdvisoryModal } from './components/AdvisoryModal';
import { ClientDirectory } from './components/ClientDirectory';
import { RecognitionSection } from './components/RecognitionSection';
import { RecommendationsSection } from './components/RecommendationsSection';
import { MandateLensSwitcher } from './components/MandateLensSwitcher';
import { OwnerEditorDrawer, type EditorTab } from './components/OwnerEditorDrawer';
import { GlobalFootprintMap } from './components/GlobalFootprintMap';
import { CareerMilestoneVision } from './components/CareerMilestoneVision';
import { InlineText } from './components/InlineText';
import { HeroSketchSpot, SignatureStroke } from './components/SketchMotion';
import { MetricStickVignette } from './components/MetricStickVignette';
import { SketchTourGuide } from './components/SketchTourGuide';
import { ContentProtection } from './components/ContentProtection';
import { RichTextView, safeHref, safeTel } from './lib/richText';
import portraitGraphiteCutout from './assets/images/portrait_graphite_cutout.png';
import portraitGraphiteTransparent from './assets/images/portrait_graphite_transparent.png';

const THEME_STORAGE_KEY = 'sak-monograph-theme';
const MOTION_STORAGE_KEY = 'sak-monograph-motion';
const CONTENT_STORAGE_KEY = 'sak-boardroom-content-v3';
const DEFAULT_GITHUB_AVATAR_URL = 'https://avatars.githubusercontent.com/u/219034945?v=4';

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
        if (!Array.isArray(parsed.useCases) || parsed.useCases.length === 0) {
          parsed.useCases = DEFAULT_CONTENT.useCases ?? [];
        }
        if (Array.isArray(parsed.profile.phones)) {
          parsed.profile.phones = parsed.profile.phones
            .map((p) => {
              const isLegacyNumber = p.number.replace(/\s+/g, '') === '+37061161466';
              const isLegacyRegion = p.region.toLowerCase().includes('lithuania');
              const isUnlabeledPoland =
                p.region.trim().toLowerCase() === 'europe (poland)';
              if (!isLegacyNumber && !isLegacyRegion && !isUnlabeledPoland) return p;
              return {
                ...p,
                ...(isLegacyNumber ? { number: '+48 798 000 106' } : {}),
                ...(isLegacyRegion || isUnlabeledPoland
                  ? { region: 'Europe (Poland) — Primary' }
                  : {}),
              };
            })
            .sort((a, b) => {
              const aPl = a.region.toLowerCase().includes('poland') ? 0 : 1;
              const bPl = b.region.toLowerCase().includes('poland') ? 0 : 1;
              return aPl - bPl;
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
  const [contentState, setContentState] = useState(getInitialContent);
  const [ownerMode, setOwnerMode] = useState<boolean>(false);
  const [editorOpen, setEditorOpen] = useState<boolean>(false);
  const [editorTab, setEditorTab] = useState<EditorTab>('profile');
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [activeLensId, setActiveLensId] = useState<string | null>(null);

  const content = contentState.data;
  const profile = content.profile;
  const linkedinHref = safeHref(profile.linkedin);
  const githubHref = safeHref(profile.github);
  const customAvatarHref = safeHref(profile.avatarUrl);

  const activeLens = activeLensId
    ? (content.mandateLenses ?? []).find((l) => l.id === activeLensId) ?? null
    : null;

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
    setAvatarFailed(false);
  }, [profile.avatarUrl]);

  // Owner edit mode stays strictly in memory — toggled only via Ctrl/Cmd + Alt + Shift + K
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
      // Ignore storage errors
    }
  }, []);

  const updateProfileField = useCallback(
    <K extends keyof ExecutiveContent['profile']>(
      field: K,
      value: ExecutiveContent['profile'][K]
    ) => {
      updateContent({
        ...content,
        profile: { ...content.profile, [field]: value },
      });
    },
    [content, updateContent]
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

  const sortedPhones = [...(profile.phones ?? [])].sort((a, b) => {
    const aPl = a.region.toLowerCase().includes('poland') ? 0 : 1;
    const bPl = b.region.toLowerCase().includes('poland') ? 0 : 1;
    return aPl - bPl;
  });
  const primaryPhone = sortedPhones[0] ?? null;
  const secondaryPhones = sortedPhones.slice(1);

  return (
    <div
      id="top"
      className={`relative min-h-screen bg-[var(--bg)] text-[var(--ink)] ${
        ownerMode ? '' : 'content-protected'
      }`}
    >
      <Header
        brandName={profile.name}
        motionEnabled={motionEnabled}
      />

      <main className="mx-auto max-w-[1200px] px-6 md:px-10">
        {/* ================================================================
            00. HERO — Classic Executive Monograph Split
            ================================================================ */}
        <section
          id="overview"
          className="scroll-mt-20 pt-10 pb-14 md:pt-14 md:pb-20"
        >
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-12">
            {/* Left: Kicker, Display Headline, Value Prop & Credential Metadata */}
            <div className="lg:col-span-7">
              <InlineText
                as="p"
                value={profile.kicker}
                editable={ownerMode}
                title="Click to edit Hero Kicker"
                onSave={(val) => updateProfileField('kicker', val)}
                className="font-mono-tabular text-[12px] text-[var(--ink-muted)]"
              />

              <InlineText
                as="h1"
                value={profile.headline}
                editable={ownerMode}
                title="Click to edit Hero Headline"
                onSave={(val) => updateProfileField('headline', val)}
                className="mt-4 max-w-[19ch] font-display text-[clamp(2.6rem,5.2vw,4.35rem)] font-medium leading-[1.03] tracking-[-0.02em] text-[var(--ink)] [text-wrap:balance]"
              />

              <div className="mt-6 max-w-[58ch] text-[15.5px] leading-[1.72] text-[var(--ink-secondary)]">
                {ownerMode ? (
                  <InlineText
                    multiline
                    value={profile.valueProposition}
                    editable
                    title="Click to edit Value Proposition"
                    onSave={(val) => updateProfileField('valueProposition', val)}
                    className="text-[15.5px] leading-[1.72] text-[var(--ink-secondary)]"
                  />
                ) : (
                  <RichTextView value={profile.valueProposition} />
                )}
              </div>

              <dl className="mt-9 grid max-w-2xl grid-cols-1 gap-6 border-t border-[var(--border)] pt-6 text-[13px] sm:grid-cols-3">
                <div>
                  <dt className="font-mono-tabular text-[11px] text-[var(--ink-muted)] uppercase">
                    Footprint
                  </dt>
                  <dd className="mt-1 font-medium text-[var(--ink)]">{profile.location}</dd>
                </div>
                <div>
                  <dt className="font-mono-tabular text-[11px] text-[var(--ink-muted)] uppercase">
                    Languages
                  </dt>
                  <dd className="mt-1 text-[var(--ink-secondary)]">
                    {profile.languages.join(' · ')}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-tabular text-[11px] text-[var(--ink-muted)] uppercase">
                    Credentials
                  </dt>
                  <dd className="mt-1 text-[var(--ink-secondary)]">{profile.credentialLine}</dd>
                </div>
              </dl>
            </div>

            {/* Right: Compact Transparent Portrait + Sketch Accent */}
            <div className="lg:col-span-5 flex flex-col items-start lg:items-end justify-start gap-6">
              <div className="w-full max-w-[210px] overflow-hidden">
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
                          onError={() => setAvatarFailed(true)}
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
          </div>

          {/* 4-Column Executive Proof Strip with Stick-Line Vignettes */}
          <div className="mt-12 grid grid-cols-2 gap-x-8 gap-y-8 border-y border-[var(--border)] py-8 lg:grid-cols-4">
            {content.metrics.map((metric, idx) => (
              <div key={idx} className="flex flex-col items-start">
                <div className="no-print mb-2">
                  <MetricStickVignette
                    metricValue={metric.value}
                    metricLabel={metric.label}
                    index={idx}
                    enabled={motionEnabled}
                  />
                </div>
                <span className="font-display text-[clamp(2.2rem,3.4vw,2.9rem)] font-medium leading-none tracking-[-0.02em] text-[var(--accent)] tabular-nums">
                  {metric.value}
                </span>
                <span className="mt-2 text-[13.5px] font-semibold text-[var(--ink)]">
                  {metric.label}
                </span>
                <span className="mt-1 text-[12.5px] leading-snug text-[var(--ink-muted)]">
                  {metric.detail}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ================================================================
            01. MANDATE — Executive Summary, Audience Lens & 4 Pillars
            ================================================================ */}
        <section
          id="mandate"
          className="scroll-mt-20 border-t border-[var(--border)] py-16 md:py-24"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
                01. Executive Mandate
              </p>
              <h2 className="mt-2 font-display text-[clamp(2.1rem,3.6vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.015em] text-[var(--ink)] [text-wrap:balance]">
                Advisory depth, delivery discipline.
              </h2>
            </div>

            <div className="lg:col-span-7">
              {ownerMode ? (
                <InlineText
                  multiline
                  value={profile.executiveSummary}
                  editable
                  title="Click to edit Executive Summary"
                  onSave={(val) => updateProfileField('executiveSummary', val)}
                  className="text-[15.5px] leading-[1.78] text-[var(--ink-secondary)]"
                />
              ) : (
                <RichTextView
                  value={profile.executiveSummary}
                  className="text-[15.5px] leading-[1.78] text-[var(--ink-secondary)]"
                />
              )}
            </div>
          </div>

          <div className="mt-12">
            <MandateLensSwitcher
              lenses={content.mandateLenses ?? []}
              activeLensId={activeLensId}
              onSelectLens={setActiveLensId}
            />

            <div className="grid grid-cols-1 gap-x-10 gap-y-0 border-t border-[var(--border)] md:grid-cols-2">
              {content.mandates.map((pillar) => {
                const isHighlighted =
                  !activeLens ||
                  activeLens.mandateIndices.length === 0 ||
                  activeLens.mandateIndices.includes(pillar.index);
                return (
                  <div
                    key={pillar.index}
                    className={`border-b border-[var(--border)] py-7 transition-opacity duration-200 ${
                      isHighlighted ? 'opacity-100' : 'opacity-40'
                    }`}
                  >
                    <p className="font-mono-tabular text-[11.5px] text-[var(--accent)]">
                      {pillar.index}
                    </p>
                    <h3 className="mt-2 font-display text-[1.65rem] font-medium leading-snug text-[var(--ink)]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 max-w-[54ch] text-[14.5px] leading-[1.7] text-[var(--ink-secondary)]">
                      {pillar.summary}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================
            02. CAREER — Interactive Milestone Horizon
            ================================================================ */}
        <section
          id="career"
          className="scroll-mt-20 border-t border-[var(--border)] py-16 md:py-24"
        >
          <div className="mb-12 max-w-2xl">
            <p className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
              02. Career Progression
            </p>
            <h2 className="mt-2 font-display text-[clamp(2.1rem,3.6vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.015em] text-[var(--ink)] [text-wrap:balance]">
              Leadership trajectory across global enterprises.
            </h2>
          </div>

          <CareerMilestoneVision
            career={content.career}
            editable={ownerMode}
            onUpdateHighlightsRich={(careerId, nextHtml) => {
              updateContent({
                ...content,
                career: content.career.map((item) =>
                  item.id === careerId ? { ...item, highlightsRich: nextHtml } : item
                ),
              });
            }}
          />
        </section>

        {/* ================================================================
            03. CLIENTS — Filterable Sector Directory
            ================================================================ */}
        <section
          id="clients"
          className="scroll-mt-20 border-t border-[var(--border)] py-16 md:py-24"
        >
          <div className="mb-10 max-w-2xl">
            <p className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
              03. Enterprise Clients
            </p>
            <h2 className="mt-2 font-display text-[clamp(2.1rem,3.6vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.015em] text-[var(--ink)] [text-wrap:balance]">
              {content.clients.length} organizations across 6 core sectors.
            </h2>
          </div>

          <ClientDirectory clients={content.clients} />
        </section>

        {/* ================================================================
            04. RECOGNITION — Honors, Certifications & Academics
            ================================================================ */}
        <section
          id="recognition"
          className="scroll-mt-20 border-t border-[var(--border)] py-16 md:py-24"
        >
          <div className="mb-10 max-w-2xl">
            <p className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
              04. Recognition &amp; Credentials
            </p>
            <h2 className="mt-2 font-display text-[clamp(2.1rem,3.6vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.015em] text-[var(--ink)] [text-wrap:balance]">
              Honors, board credentials, and academics.
            </h2>
          </div>

          <RecognitionSection
            honors={content.honors}
            certifications={content.certifications}
            education={content.education}
          />
        </section>

        {/* ================================================================
            05. RECOMMENDATIONS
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
            CONTACT & GLOBAL FOOTPRINT (no "06. Correspondence" header)
            ================================================================ */}
        <section
          id="contact"
          className="scroll-mt-20 border-t border-[var(--border)] py-14 md:py-20"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* Left: Primary Poland Contact, Signature & Briefing Actions */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-7">
              <div className="space-y-5">
                {primaryPhone && (
                  <div
                    data-allow-copy="true"
                    className="allow-select border-l-2 border-[var(--accent)] pl-4 space-y-2.5"
                  >
                    <div>
                      <p className="font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
                        Primary Contact · Current Base
                      </p>
                      <p className="mt-0.5 text-[12.5px] text-[var(--ink-muted)]">
                        {primaryPhone.region.replace(/\s*[—–-]\s*primary$/i, '').trim()}
                      </p>
                      {safeTel(primaryPhone.number) ? (
                        <a
                          href={`tel:${safeTel(primaryPhone.number)}`}
                          className="font-mono-tabular text-[15px] font-semibold text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                        >
                          {primaryPhone.number}
                        </a>
                      ) : (
                        <span className="font-mono-tabular text-[15px] font-semibold text-[var(--ink)]">
                          {primaryPhone.number}
                        </span>
                      )}
                    </div>
                    {secondaryPhones.map((p) => {
                      const secTel = safeTel(p.number);
                      return (
                        <div key={p.number} className="pt-1 text-[12.5px]">
                          <span className="text-[var(--ink-muted)]">
                            {p.region.replace(/\s*[—–-]\s*primary$/i, '').trim()}:{' '}
                          </span>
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
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="no-print flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setInquiryOpen(true)}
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
                </div>

                <div className="no-print flex flex-wrap items-center gap-5 text-[13px] text-[var(--ink-secondary)]">
                  {linkedinHref && (
                    <a
                      href={linkedinHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium hover:text-[var(--accent)]"
                    >
                      LinkedIn
                    </a>
                  )}
                  {githubHref && (
                    <a
                      href={githubHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium hover:text-[var(--accent)]"
                    >
                      GitHub
                    </a>
                  )}
                </div>
              </div>

              <div className="pt-2">
                <SignatureStroke initials="Srini" enabled={motionEnabled} />
              </div>
            </div>

            {/* Right: Global Footprint Map highlighting Poland */}
            <div className="lg:col-span-7">
              <GlobalFootprintMap dark={dark} motionEnabled={motionEnabled} />
            </div>
          </div>
        </section>
      </main>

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

      <ContentProtection ownerMode={ownerMode} ownerName={profile.name} />

      {/* Hidden Owner-Only Drawer Edit Mode (in-memory only) */}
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
