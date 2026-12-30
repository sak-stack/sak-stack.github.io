import { useEffect, useState } from 'react';
import { Menu, Mic, MicOff, Volume2, VolumeX, X } from 'lucide-react';
import { HeaderScrollWalker } from './SketchMotion';
import { StickNameBuilder } from './StickNameBuilder';

interface HeaderProps {
  brandName: string;
  motionEnabled?: boolean;
  voiceListening?: boolean;
  onToggleVoice?: () => void;
  audioPlaying?: boolean;
  audioSeasonLabel?: string;
  onToggleAudio?: () => void;
}

const NAV_LINKS = [
  { href: '#overview', label: 'Overview' },
  { href: '#use-cases', label: 'Use Cases' },
  { href: '#ledger', label: 'Ledger' },
  { href: '#footprint', label: 'Footprint' },
];

export function Header({
  brandName,
  motionEnabled = true,
  voiceListening = false,
  onToggleVoice,
  audioPlaying = false,
  audioSeasonLabel = 'Seasonal',
  onToggleAudio,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [nameBuildDone, setNameBuildDone] = useState(!motionEnabled);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 h-16 w-full transition-colors duration-200 ${
        scrolled
          ? 'border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-xs'
          : 'border-b border-transparent bg-[var(--bg)]'
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-4 sm:gap-8 px-6 md:px-10">
        {/* Stick-line builders construct the executive wordmark brick by brick */}
        <StickNameBuilder
          name={brandName}
          enabled={motionEnabled}
          onCompleteChange={setNameBuildDone}
        />

        {/* Concise single-line navigation + subtle voice trigger */}
        <div className="hidden items-center gap-7 lg:flex">
          <nav aria-label="Primary navigation" className="flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 text-[13px] font-medium text-[var(--ink-secondary)] whitespace-nowrap shrink-0 transition-colors hover:text-[var(--ink)] after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[var(--accent)] after:transition-[width] after:duration-200 hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {onToggleAudio && (
              <button
                type="button"
                onClick={onToggleAudio}
                aria-pressed={audioPlaying}
                aria-label={
                  audioPlaying
                    ? `Mute ${audioSeasonLabel} ambient sound`
                    : `Play ${audioSeasonLabel} ambient sound`
                }
                title={
                  audioPlaying
                    ? `${audioSeasonLabel} ambient sound on — click to open controls`
                    : `Play subtle ${audioSeasonLabel} ambient sound`
                }
                className={`no-print inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-sm border transition-colors ${
                  audioPlaying
                    ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                }`}
              >
                {audioPlaying ? (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            )}

            {onToggleVoice && (
              <button
                type="button"
                onClick={onToggleVoice}
                aria-pressed={voiceListening}
                aria-label={voiceListening ? 'Stop voice navigation' : 'Start voice navigation'}
                title={voiceListening ? 'Listening — click to stop voice navigation' : 'Voice scroll (e.g., “walk through use cases”)'}
                className={`no-print inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-sm border transition-colors ${
                  voiceListening
                    ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                }`}
              >
                {voiceListening ? (
                  <Mic className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
                ) : (
                  <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Mobile sound + voice + menu triggers */}
        <div className="flex items-center gap-2 lg:hidden shrink-0">
          {onToggleAudio && (
            <button
              type="button"
              onClick={onToggleAudio}
              aria-pressed={audioPlaying}
              aria-label={
                audioPlaying
                  ? `Mute ${audioSeasonLabel} ambient sound`
                  : `Play ${audioSeasonLabel} ambient sound`
              }
              className={`no-print inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-sm border transition-colors ${
                audioPlaying
                  ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)]'
              }`}
            >
              {audioPlaying ? (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          )}
          {onToggleVoice && (
            <button
              type="button"
              onClick={onToggleVoice}
              aria-pressed={voiceListening}
              aria-label={voiceListening ? 'Stop voice navigation' : 'Start voice navigation'}
              className={`no-print inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-sm border transition-colors ${
                voiceListening
                  ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)]'
              }`}
            >
              {voiceListening ? (
                <Mic className="h-4 w-4 animate-pulse" aria-hidden="true" />
              ) : (
                <MicOff className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-sm border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Hairline reading progress rule */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-full origin-left bg-[var(--accent)]"
        style={{
          transform: `scaleX(${progress})`,
          opacity: scrolled ? 0.85 : 0,
          transition: 'opacity 180ms ease',
        }}
      />
      <HeaderScrollWalker
        progress={progress}
        scrolled={scrolled}
        enabled={motionEnabled}
        showIdle={nameBuildDone}
      />

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="animate-fade-in border-b border-[var(--border)] bg-[var(--surface)] px-6 py-6 shadow-md lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[var(--border)]">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center font-display text-2xl font-medium text-[var(--ink)] hover:text-[var(--accent)]"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
