import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { HeaderScrollWalker } from './SketchMotion';
import { StickNameBuilder } from './StickNameBuilder';

export type ViewMode = 'classic' | 'cases';

interface HeaderProps {
  brandName: string;
  motionEnabled?: boolean;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

const CLASSIC_NAV_LINKS = [
  { href: '#mandate', label: 'Mandate' },
  { href: '#career', label: 'Career' },
  { href: '#recognition', label: 'Recognition' },
  { href: '#clients', label: 'Clients' },
  { href: '#recommendations', label: 'Recommendations' },
];

const CASES_NAV_LINKS = [
  { href: '#overview', label: 'Overview' },
  { href: '#use-cases', label: 'Use Cases' },
  { href: '#ledger', label: 'Ledger' },
  { href: '#footprint', label: 'Footprint' },
];

export function Header({
  brandName,
  motionEnabled = true,
  viewMode,
  onViewModeChange,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [nameBuildDone, setNameBuildDone] = useState(!motionEnabled);

  const navLinks = viewMode === 'cases' ? CASES_NAV_LINKS : CLASSIC_NAV_LINKS;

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
  }, [viewMode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const renderModeToggle = (compact = false) => (
    <div
      role="group"
      aria-label="Layout view mode"
      className={`inline-flex shrink-0 items-center border border-[var(--border)] bg-[var(--surface)] p-0.5 text-[11.5px] ${
        compact ? 'w-full justify-between' : ''
      }`}
    >
      <button
        type="button"
        aria-pressed={viewMode === 'classic'}
        onClick={() => {
          onViewModeChange('classic');
          setMobileOpen(false);
        }}
        className={`cursor-pointer whitespace-nowrap px-2.5 py-1 font-medium transition-colors ${
          compact ? 'flex-1 min-h-[38px]' : 'min-h-[28px]'
        } ${
          viewMode === 'classic'
            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
            : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
        }`}
      >
        Classic
      </button>
      <button
        type="button"
        aria-pressed={viewMode === 'cases'}
        onClick={() => {
          onViewModeChange('cases');
          setMobileOpen(false);
        }}
        title="Switch to compact Use Case vs. Projects live view"
        className={`cursor-pointer whitespace-nowrap px-2.5 py-1 font-medium transition-colors ${
          compact ? 'flex-1 min-h-[38px]' : 'min-h-[28px]'
        } ${
          viewMode === 'cases'
            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
            : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
        }`}
      >
        Use Cases
      </button>
    </div>
  );

  return (
    <header
      className={`sticky top-0 z-40 h-16 w-full transition-colors duration-200 ${
        scrolled
          ? 'border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-xs'
          : 'border-b border-transparent bg-[var(--bg)]'
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-4 sm:gap-6 px-6 md:px-10">
        {/* Zone 1: Stick-line builders construct the executive wordmark brick by brick */}
        <StickNameBuilder
          name={brandName}
          enabled={motionEnabled}
          onCompleteChange={setNameBuildDone}
        />

        {/* Zone 2: Concise single-line text links + quiet view mode switch */}
        <div className="hidden items-center gap-5 xl:gap-6 lg:flex">
          <nav aria-label="Primary navigation" className="flex items-center gap-5 xl:gap-6">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 text-[13px] font-medium text-[var(--ink-secondary)] whitespace-nowrap shrink-0 transition-colors hover:text-[var(--ink)] after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[var(--accent)] after:transition-[width] after:duration-200 hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <span aria-hidden="true" className="h-4 w-[1px] bg-[var(--border)]" />
          {renderModeToggle(false)}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex items-center lg:hidden shrink-0">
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
          <div className="mb-4">{renderModeToggle(true)}</div>
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[var(--border)]">
            {navLinks.map((link) => (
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
