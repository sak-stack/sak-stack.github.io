import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Moon,
  PenLine,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DEFAULT_CONTENT,
  type ExecutiveContent,
} from './data/portfolioData';
import { Header } from './components/Header';
import { AdvisoryModal } from './components/AdvisoryModal';
import { OwnerEditorDrawer, type EditorTab } from './components/OwnerEditorDrawer';
import { SketchTourGuide } from './components/SketchTourGuide';
import { LiveCasesView } from './components/LiveCasesView';
import { ContentProtection } from './components/ContentProtection';
import {
  ExecutivePrintPreviewModal,
  ExecutivePrintSheet,
} from './components/ExecutivePrintSheet';
import {
  VoiceNavigator,
  type ExternalCaseCommand,
} from './components/VoiceNavigator';
import {
  SeasonalAudio,
  SEASON_PROFILES,
  detectCurrentSeason,
  getInitialSeasonSelection,
  type SeasonSelection,
} from './components/SeasonalAudio';

const THEME_STORAGE_KEY = 'sak-monograph-theme';
const MOTION_STORAGE_KEY = 'sak-monograph-motion';
const CONTENT_STORAGE_KEY = 'sak-boardroom-content-v3';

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
        const legacyCtaSubtitle =
          'Available for executive advisory, consult-to-operate transformation leadership, global portfolio governance, and strategic solution shaping across Europe, India, and international markets.';
        if ((parsed.profile.ctaSubtitle ?? '').trim() === legacyCtaSubtitle) {
          parsed.profile.ctaSubtitle = DEFAULT_CONTENT.profile.ctaSubtitle;
        }
        const legacyHeadlines = [
          'bridging the gap between commercial objectives and scalable technology.',
          'every generation inherits a system—and leaves one behind. true scale begins when our technology stops chasing the quarter and starts earning the future.',
        ];
        if (legacyHeadlines.includes((parsed.profile.headline ?? '').trim().toLowerCase())) {
          parsed.profile.headline = DEFAULT_CONTENT.profile.headline;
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
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);
  const [voicePanelOpen, setVoicePanelOpen] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioPanelOpen, setAudioPanelOpen] = useState(false);
  const [seasonSelection, setSeasonSelection] = useState<SeasonSelection>(
    getInitialSeasonSelection
  );
  const [externalCaseCommand, setExternalCaseCommand] = useState<ExternalCaseCommand | null>(null);
  const commandSeqRef = useRef(0);

  const activeSeasonLabel =
    SEASON_PROFILES[seasonSelection === 'auto' ? detectCurrentSeason() : seasonSelection].label;

  const content = contentState.data;
  const profile = content.profile;
  const activeUseCases =
    Array.isArray(content.useCases) && content.useCases.length > 0
      ? content.useCases
      : (DEFAULT_CONTENT.useCases ?? []);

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

  const handleVoiceCaseCommand = useCallback(
    (command: Omit<ExternalCaseCommand, 'seq'>) => {
      commandSeqRef.current += 1;
      setExternalCaseCommand({ ...command, seq: commandSeqRef.current });
    },
    []
  );

  const handleToggleVoice = useCallback(() => {
    setVoiceListening((prev) => {
      const next = !prev;
      if (next) setVoicePanelOpen(true);
      return next;
    });
  }, []);

  const handleToggleAudio = useCallback(() => {
    setAudioPlaying((prev) => {
      const next = !prev;
      setAudioPanelOpen(next);
      return next;
    });
  }, []);

  return (
    <>
      <div
        id="top"
        className={`relative min-h-screen bg-[var(--bg)] text-[var(--ink)] print:hidden ${
          ownerMode ? '' : 'content-protected'
        }`}
      >
        <a href="#main-content" className="skip-link no-print">
          Skip to main content
        </a>

        <Header
          brandName={profile.name}
          motionEnabled={motionEnabled}
          voiceListening={voiceListening}
          onToggleVoice={handleToggleVoice}
          audioPlaying={audioPlaying}
          audioSeasonLabel={activeSeasonLabel}
          onToggleAudio={handleToggleAudio}
        />

        <LiveCasesView
          content={content}
          dark={dark}
          motionEnabled={motionEnabled}
          avatarFailed={avatarFailed}
          onAvatarError={() => setAvatarFailed(true)}
          onOpenInquiry={() => setInquiryOpen(true)}
          ownerMode={ownerMode}
          onEditUseCases={() => {
            setEditorTab('usecases');
            setEditorOpen(true);
          }}
          onOpenPrintPreview={() => setPrintPreviewOpen(true)}
          externalCaseCommand={externalCaseCommand}
        />

      {/* Quiet Footer */}
      <footer className="border-t border-[var(--border)]">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-6 py-7 text-[12.5px] text-[var(--ink-muted)] sm:flex-row sm:items-center md:px-10">
          <p>
            © {new Date().getFullYear()} {profile.name} · {profile.handle}
          </p>
          <div className="no-print flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => {
                if (!audioPlaying) setAudioPlaying(true);
                setAudioPanelOpen((prev) => !prev);
              }}
              aria-pressed={audioPlaying}
              aria-label={`Toggle ${activeSeasonLabel} ambient sound`}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 text-[12px] text-[var(--ink-secondary)] hover:text-[var(--ink)]"
            >
              {audioPlaying ? (
                <Volume2 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              )}
              <span>{activeSeasonLabel} Sound</span>
            </button>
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

      <VoiceNavigator
        useCases={activeUseCases}
        listening={voiceListening}
        onListeningChange={setVoiceListening}
        panelOpen={voicePanelOpen}
        onPanelOpenChange={setVoicePanelOpen}
        onCaseCommand={handleVoiceCaseCommand}
        onOpenInquiry={() => setInquiryOpen(true)}
        onOpenPrintPreview={() => setPrintPreviewOpen(true)}
        onSetTheme={setDark}
        disabled={editorOpen}
      />

      <SeasonalAudio
        playing={audioPlaying}
        onPlayingChange={setAudioPlaying}
        panelOpen={audioPanelOpen}
        onPanelOpenChange={setAudioPanelOpen}
        seasonSelection={seasonSelection}
        onSeasonSelectionChange={setSeasonSelection}
        ducked={voiceListening}
      />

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

      {/* Dedicated 2-page print-only dossier (shown when printing or Ctrl/Cmd+P) */}
      <div className="hidden print:block">
        <ExecutivePrintSheet content={content} mode="print" />
      </div>

      {/* Interactive 2-page Print Preview Modal */}
      <ExecutivePrintPreviewModal
        open={printPreviewOpen}
        content={content}
        onClose={() => setPrintPreviewOpen(false)}
      />
    </>
  );
}
