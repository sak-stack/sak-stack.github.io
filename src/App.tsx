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
  type EditionId,
  type PortfolioContent,
} from './data/portfolioData';
import { KineticBackdrop } from './components/KineticBackdrop';
import { Header } from './components/Header';
import { OrbitalShowcase } from './components/OrbitalShowcase';
import { ClientUniverse } from './components/ClientUniverse';
import { CredentialsVault } from './components/CredentialsVault';
import { AdvisoryModal } from './components/AdvisoryModal';
import { OwnerEditorDrawer, type EditorTab } from './components/OwnerEditorDrawer';
import { SpotlightCard } from './components/SpotlightCard';
import { AvatarGuide } from './components/AvatarGuide';

const EDITION_STORAGE_KEY = 'sak-prismatic-edition';
const CONTENT_STORAGE_KEY = 'sak-prismatic-content-v2';
const OWNER_SESSION_KEY = 'sak-monograph-owner';

function getInitialEdition(): EditionId {
  try {
    const saved = window.localStorage.getItem(EDITION_STORAGE_KEY);
    if (saved === 'opaline' || saved === 'nocturne' || saved === 'mirage') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'opaline';
}

function getInitialContent(): { data: PortfolioContent; hasDraft: boolean } {
  try {
    const saved = window.localStorage.getItem(CONTENT_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as PortfolioContent;
      if (parsed && parsed.profile && Array.isArray(parsed.experience)) {
        return { data: parsed, hasDraft: true };
      }
    }
  } catch {
    // Ignore storage errors
  }
  return { data: DEFAULT_CONTENT, hasDraft: false };
}

function checkInitialOwnerMode(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('edit') === '1' || window.location.hash.toLowerCase() === '#admin') {
      window.sessionStorage.setItem(OWNER_SESSION_KEY, '1');
      if (params.get('edit') === '1') {
        params.delete('edit');
        const q = params.toString();
        window.history.replaceState(
          {},
          '',
          `${window.location.pathname}${q ? `?${q}` : ''}${
            window.location.hash.toLowerCase() === '#admin' ? '' : window.location.hash
          }`
        );
      } else {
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
  const [editorTab, setEditorTab] = useState<EditorTab>('profile');

  const [expandedRoleId, setExpandedRoleId] = useState<string>(
    () => getInitialContent().data.experience[0]?.id ?? ''
  );
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [scrollY, setScrollY] = useState(0);
  const [heroAvatarFailed, setHeroAvatarFailed] = useState(false);

  const content = contentState.data;
  const profile = content.profile;
  const avatarUrl =
    profile.avatarUrl === undefined ? DEFAULT_CONTENT.profile.avatarUrl : profile.avatarUrl;

  useEffect(() => {
    setHeroAvatarFailed(false);
  }, [avatarUrl]);

  useEffect(() => {
    document.documentElement.setAttribute('data-edition', edition);
    try {
      window.localStorage.setItem(EDITION_STORAGE_KEY, edition);
    } catch {
      // Ignore storage errors
    }
  }, [edition]);

  // Subtle GPU-composited scroll parallax
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(Math.min(window.scrollY, 900));
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Hidden Owner Mode shortcut: Ctrl/Cmd + Shift + E
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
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
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleUpdateContent = useCallback((next: PortfolioContent) => {
    setContentState({ data: next, hasDraft: true });
    try {
      window.localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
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

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <div id="top" className="relative min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      {/* Dynamic floating iridescent atmosphere & interactive constellation */}
      <KineticBackdrop edition={edition} />

      <div className="relative z-10">
        <Header brandName={profile.name} onOpenInquiry={() => setInquiryOpen(true)} />

        <main>
          {/* ==============================================================
              HERO — Weightless Floating Typography + Atmosphere Switcher
              ============================================================== */}
          <section
            id="overview"
            className="mx-auto max-w-[1280px] px-6 pb-16 pt-12 md:px-10 md:pb-24 md:pt-20"
          >
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div
                style={{
                  transform: `translate3d(0, ${scrollY * -0.04}px, 0)`,
                }}
                className="lg:col-span-8"
              >
                <p className="text-[13px] font-medium text-[var(--ink-muted)]">
                  <span>{profile.title}</span>
                </p>

                <h1 className="mt-5 font-display text-[clamp(3rem,6.2vw,5.4rem)] font-medium leading-[1.02] tracking-[-0.025em] text-[var(--ink)] [text-wrap:balance]">
                  {profile.headlineLead}{' '}
                  <em className="text-prism font-normal italic">
                    {profile.headlineEmphasis}
                  </em>
                </h1>

                <p className="mt-7 max-w-[62ch] text-[17px] leading-[1.72] text-[var(--ink-secondary)]">
                  {profile.summary}
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setInquiryOpen(true)}
                    className="prism-btn min-h-[46px] cursor-pointer rounded-full px-7 py-2.5 text-[14px] font-medium whitespace-nowrap shrink-0"
                  >
                    Start a Conversation
                  </button>
                  <a
                    href="#clients"
                    className="glass-plane-quiet inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 py-2.5 text-[14px] font-medium text-[var(--ink)] whitespace-nowrap shrink-0 transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <span>Explore {content.clients.length}+ Clients</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Right Floating Monogram & Atmosphere Switcher */}
              <div
                style={{
                  transform: `translate3d(0, ${scrollY * 0.03}px, 0)`,
                }}
                className="flex flex-col items-start gap-6 lg:col-span-4 lg:items-end"
              >
                <div className="animate-float-gentle prism-frame w-full max-w-[348px]">
                  <SpotlightCard className="glass-plane rounded-[1.56rem] p-7">
                    <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="prism-frame h-14 w-14 shrink-0 rounded-full">
                          <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[var(--surface-solid)]">
                            {avatarUrl && !heroAvatarFailed ? (
                              <img
                                src={avatarUrl}
                                alt={profile.name}
                                onError={() => setHeroAvatarFailed(true)}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="text-prism font-display text-lg font-semibold italic">
                                {profile.initials}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="min-w-0">
                          <span className="block truncate font-display text-lg font-semibold leading-tight text-[var(--ink)]">
                            {profile.initials}
                          </span>
                          <span className="block truncate font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                            {profile.handle}
                          </span>
                        </div>
                      </div>
                    </div>

                  <dl className="mt-5 space-y-3 text-[13px]">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--ink-muted)]">Base</dt>
                      <dd className="font-medium text-[var(--ink)]">{profile.location}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--ink-muted)]">Experience</dt>
                      <dd className="font-medium text-[var(--ink)] tabular-nums">
                        {profile.experienceYears}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--ink-muted)]">Focus</dt>
                      <dd className="font-medium text-[var(--ink)] text-right">{profile.focus}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--ink-muted)]">Current</dt>
                      <dd className="font-medium text-[var(--ink)]">Kyndryl · IBM</dd>
                    </div>
                  </dl>

                  {/* Live 3-Atmosphere Switcher */}
                  <div className="no-print mt-6 border-t border-[var(--border)] pt-5">
                    <span className="block text-[11px] font-medium text-[var(--ink-muted)]">
                      Atmosphere
                    </span>
                    <div
                      className="mt-2.5 grid grid-cols-3 gap-1.5"
                      role="group"
                      aria-label="Choose visual atmosphere"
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
                            className={`flex min-h-[34px] cursor-pointer items-center justify-center gap-1.5 rounded-full border px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-all ${
                              active
                                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]'
                                : 'border-[var(--border)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                            }`}
                          >
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/15"
                              style={{
                                background: `linear-gradient(135deg, ${item.swatchB} 0%, ${item.swatchC} 100%)`,
                              }}
                              aria-hidden="true"
                            />
                            <span>{item.label.split(' ')[0]}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  </SpotlightCard>
                </div>
              </div>
            </div>

            {/* Floating 4-Column Quantified Metrics Row */}
            <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {content.metrics.map((metric) => (
                <SpotlightCard
                  key={metric.label}
                  tilt
                  className="glass-plane rounded-2xl p-6 hover:border-[var(--border-strong)]"
                >
                  <span className="text-prism font-display text-[clamp(2rem,3.4vw,3.1rem)] font-medium leading-none tracking-tight tabular-nums">
                    {metric.value}
                  </span>
                  <p className="mt-2.5 text-[14px] font-semibold text-[var(--ink)]">
                    {metric.label}
                  </p>
                  <p className="mt-1 text-[12px] leading-snug text-[var(--ink-muted)]">
                    {metric.detail}
                  </p>
                </SpotlightCard>
              ))}
            </div>
          </section>

          {/* Subtle Kinetic Marquee Ribbon */}
          {profile.marquee.length > 0 && (
            <div
              className="marquee-wrapper overflow-hidden border-y border-[var(--border)] bg-[var(--surface)] py-4 backdrop-blur-xl"
              aria-hidden="true"
            >
              <div className="marquee-track flex items-center gap-10">
                {[...profile.marquee, ...profile.marquee].map((phrase, idx) => (
                  <div key={`${phrase}-${idx}`} className="flex items-center gap-10">
                    <span className="font-display text-xl italic text-[var(--ink-secondary)] whitespace-nowrap">
                      {phrase}
                    </span>
                    <span
                      className="h-2 w-2 rounded-full opacity-80"
                      style={{
                        backgroundColor:
                          idx % 3 === 0
                            ? 'var(--accent)'
                            : idx % 3 === 1
                              ? 'var(--accent-2)'
                              : 'var(--accent-3)',
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==============================================================
              01. ORBITAL LEADERSHIP & ARCHITECTURE CONSTELLATION
              ============================================================== */}
          <section
            id="expertise"
            className="mx-auto max-w-[1280px] px-6 py-20 md:px-10 md:py-28"
          >
            <div className="mb-14 max-w-2xl">
              <p className="font-mono-tabular text-[12px] text-[var(--accent)]">
                01. Six Pillars of Practice
              </p>
              <h2 className="mt-3 font-display text-[clamp(2.2rem,4vw,3.5rem)] font-medium leading-[1.06] tracking-tight text-[var(--ink)] [text-wrap:balance]">
                Where platform craft meets{' '}
                <em className="text-prism font-normal italic">executive</em> governance.
              </h2>
              <p className="mt-4 text-[15px] leading-[1.7] text-[var(--ink-secondary)]">
                Move across or select any orbiting capability around the core to explore advisory
                deliverables drawn directly from recent global mandates.
              </p>
            </div>

            <OrbitalShowcase
              initials={profile.initials}
              avatarUrl={avatarUrl}
              brandName={profile.name}
              domains={content.domains}
            />
          </section>

          {/* ==============================================================
              02. GLOBAL CLIENT UNIVERSE (50+ Real Clients)
              ============================================================== */}
          <section
            id="clients"
            className="mx-auto max-w-[1280px] border-t border-[var(--border)] px-6 py-20 md:px-10 md:py-28"
          >
            <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="font-mono-tabular text-[12px] text-[var(--accent)]">
                  02. Client Universe
                </p>
                <h2 className="mt-3 font-display text-[clamp(2.2rem,4vw,3.5rem)] font-medium leading-[1.06] tracking-tight text-[var(--ink)] [text-wrap:balance]">
                  Trusted across{' '}
                  <em className="text-prism font-normal italic">
                    {content.clients.length} global
                  </em>{' '}
                  enterprises &amp; institutions.
                </h2>
              </div>
              <p className="max-w-[44ch] text-[14px] leading-[1.7] text-[var(--ink-secondary)]">
                Application development &amp; maintenance, pre-sales, Transition &amp;
                Transformation, and Day-2 delivery spanning six major regulated sectors.
              </p>
            </div>

            <ClientUniverse clients={content.clients} />
          </section>

          {/* ==============================================================
              03. ALTITUDE JOURNEY — Floating Career Timeline (1999 → Now)
              ============================================================== */}
          <section
            id="journey"
            className="mx-auto max-w-[1280px] border-t border-[var(--border)] px-6 py-20 md:px-10 md:py-28"
          >
            <div className="mb-14 max-w-2xl">
              <p className="font-mono-tabular text-[12px] text-[var(--accent)]">
                03. Career Altitude
              </p>
              <h2 className="mt-3 font-display text-[clamp(2.2rem,4vw,3.5rem)] font-medium leading-[1.06] tracking-tight text-[var(--ink)] [text-wrap:balance]">
                From civil law &amp; systems to{' '}
                <em className="text-prism font-normal italic">global</em> transformation.
              </h2>
            </div>

            <div className="relative space-y-5 pl-6 md:pl-10">
              {/* Vertical luminous chromatic timeline spine */}
              <div
                aria-hidden="true"
                className="absolute bottom-4 left-2 top-4 w-[2px] rounded-full opacity-70 md:left-3"
                style={{ backgroundImage: 'var(--prism-grad)' }}
              />

              {content.experience.map((item) => {
                const expanded = item.id === expandedRoleId;
                return (
                  <div key={item.id} className="relative">
                    {/* Orbit node marker */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[22px] top-8 h-3.5 w-3.5 rounded-full border-2 transition-all md:-left-[34px] ${
                        expanded
                          ? 'border-[var(--accent)] bg-[var(--accent)] shadow-[0_0_0_4px_var(--accent-soft)]'
                          : 'border-[var(--accent-2)] bg-[var(--bg)]'
                      }`}
                    />

                    <SpotlightCard className="glass-plane overflow-hidden rounded-2xl transition-colors hover:border-[var(--border-strong)]">
                      <button
                        type="button"
                        onClick={() => setExpandedRoleId(expanded ? '' : item.id)}
                        aria-expanded={expanded}
                        className="grid w-full cursor-pointer grid-cols-1 gap-3 p-6 text-left md:grid-cols-12 md:items-center md:p-7"
                      >
                        <div className="font-mono-tabular text-[12px] text-[var(--accent)] md:col-span-2">
                          {item.period}
                        </div>
                        <div className="md:col-span-9">
                          <h3 className="font-display text-[1.7rem] font-medium leading-tight text-[var(--ink)]">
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
                              expanded ? 'rotate-180 text-[var(--accent)]' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                      </button>

                      {expanded && (
                        <div className="animate-fade-in border-t border-[var(--border)] px-6 pb-7 pt-6 md:px-7">
                          {item.progression.length > 1 && (
                            <p className="mb-4 text-[12px] text-[var(--ink-muted)]">
                              Roles held: {item.progression.join(' · ')}
                            </p>
                          )}
                          <p className="max-w-[70ch] text-[15px] leading-[1.72] text-[var(--ink-secondary)]">
                            {item.summary}
                          </p>
                          <ul className="mt-5 space-y-2.5">
                            {item.highlights.map((bullet) => (
                              <li
                                key={bullet}
                                className="flex items-baseline gap-3 text-[14px] leading-[1.68] text-[var(--ink-secondary)]"
                              >
                                <span
                                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)] opacity-70"
                                  aria-hidden="true"
                                />
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                          <p className="mt-6 border-t border-[var(--border)] pt-4 text-[12px] text-[var(--ink-muted)]">
                            {item.disciplines.join(' · ')}
                          </p>
                        </div>
                      )}
                    </SpotlightCard>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ==============================================================
              04. CREDENTIALS, AWARDS & ACADEMICS VAULT
              ============================================================== */}
          <section
            id="credentials"
            className="mx-auto max-w-[1280px] border-t border-[var(--border)] px-6 py-20 md:px-10 md:py-28"
          >
            <div className="mb-12 max-w-2xl">
              <p className="font-mono-tabular text-[12px] text-[var(--accent)]">
                04. Credentials Vault
              </p>
              <h2 className="mt-3 font-display text-[clamp(2.2rem,4vw,3.5rem)] font-medium leading-[1.06] tracking-tight text-[var(--ink)] [text-wrap:balance]">
                Verified mastery, honors &amp;{' '}
                <em className="text-prism font-normal italic">continuous</em> learning.
              </h2>
            </div>

            <CredentialsVault
              certifications={content.certifications}
              awards={content.awards}
              education={content.education}
              languages={profile.languages}
            />
          </section>

          {/* ==============================================================
              05. CLOSING FLOATING CONTACT PLATE
              ============================================================== */}
          <section
            id="contact"
            className="mx-auto max-w-[1280px] border-t border-[var(--border)] px-6 py-20 md:px-10 md:py-28"
          >
            <div className="prism-frame">
              <SpotlightCard className="glass-plane grid grid-cols-1 gap-10 rounded-[1.56rem] p-8 md:p-12 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-7">
                  <p className="font-mono-tabular text-[12px] text-[var(--accent)]">05. Connect</p>
                  <h2 className="mt-3 font-display text-[clamp(2.35rem,4.5vw,3.9rem)] font-medium leading-[1.04] tracking-tight text-[var(--ink)] [text-wrap:balance]">
                    {profile.ctaTitle}
                  </h2>
                  <p className="mt-5 max-w-[58ch] text-[15px] leading-[1.72] text-[var(--ink-secondary)]">
                    {profile.ctaSubtitle}
                  </p>

                  <div className="no-print mt-8 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setInquiryOpen(true)}
                      className="prism-btn min-h-[44px] cursor-pointer rounded-full px-6 py-2.5 text-[14px] font-medium whitespace-nowrap"
                    >
                      Schedule Briefing
                    </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[var(--border-strong)] px-5 py-2.5 text-[14px] font-medium text-[var(--ink)] whitespace-nowrap hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    <span>Print Dossier</span>
                  </button>
                </div>
              </div>

              <div className="divide-y divide-[var(--border)] border-y border-[var(--border)] lg:col-span-5">
                <div className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="text-[11px] text-[var(--ink-muted)]">Email</p>
                    <a
                      href={`mailto:${profile.email}`}
                      className="font-mono-tabular text-[13px] text-[var(--ink)] hover:text-[var(--accent)]"
                    >
                      {profile.email}
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('email', profile.email)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[var(--border)] px-3 text-[11px] text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {copiedKey === 'email' ? (
                      <>
                        <Check className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {profile.phones.map((phone) => (
                  <div
                    key={phone.number}
                    className="flex items-center justify-between gap-4 py-4"
                  >
                    <div>
                      <p className="text-[11px] text-[var(--ink-muted)]">{phone.region}</p>
                      <a
                        href={`tel:${phone.number.replace(/\s+/g, '')}`}
                        className="font-mono-tabular text-[13px] text-[var(--ink)] hover:text-[var(--accent)]"
                      >
                        {phone.number}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(phone.number, phone.number)}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[var(--border)] px-3 text-[11px] text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      {copiedKey === phone.number ? (
                        <>
                          <Check className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}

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
              </SpotlightCard>
            </div>
          </section>
        </main>

        <footer className="border-t border-[var(--border)] bg-[var(--surface)] backdrop-blur-md">
          <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-4 px-6 py-7 text-[13px] text-[var(--ink-muted)] sm:flex-row sm:items-center md:px-10">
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
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                aria-label="Scroll back to top"
                className="inline-flex cursor-pointer items-center gap-1 text-[12px] text-[var(--ink)] hover:text-[var(--accent)]"
              >
                <span>Top</span>
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Walking Portrait Guide */}
      <AvatarGuide
        avatarUrl={avatarUrl}
        initials={profile.initials}
        name={profile.name}
        clientCount={content.clients.length}
        onOpenInquiry={() => setInquiryOpen(true)}
      />

      {/* Direct Advisory Dialog */}
      <AdvisoryModal
        profile={profile}
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
      />

      {/* Hidden Owner-Only Editor (Invisible to regular viewers) */}
      {ownerMode && (
        <>
          <button
            type="button"
            onClick={() => {
              setEditorTab('profile');
              setEditorOpen(true);
            }}
            className="no-print animate-fade-in glass-plane fixed bottom-5 right-5 z-40 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border-[var(--accent)] px-4 py-2 text-[13px] font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
          >
            <PenLine className="h-4 w-4" aria-hidden="true" />
            <span>{contentState.hasDraft ? 'Edit Page · Draft' : 'Edit Page'}</span>
          </button>

          <OwnerEditorDrawer
            open={editorOpen}
            initialTab={editorTab}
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
