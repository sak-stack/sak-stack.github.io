import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { HeaderScrollWalker } from './SketchMotion';

interface HeaderProps {
  brandName: string;
  onOpenInquiry: () => void;
  motionEnabled?: boolean;
}

const NAV_LINKS = [
  { href: '#mandate', label: 'Mandate' },
  { href: '#career', label: 'Career' },
  { href: '#recognition', label: 'Recognition' },
  { href: '#clients', label: 'Clients' },
];

export function Header({ brandName, onOpenInquiry, motionEnabled = true }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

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
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-8 px-6 md:px-10">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-[1.45rem] font-medium tracking-[-0.01em] text-[var(--ink)] whitespace-nowrap shrink-0 transition-colors hover:text-[var(--accent)]"
        >
          {brandName}
        </a>

        {/* Zone 2: 5 concise single-line text links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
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

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenInquiry}
            className="hidden min-h-[38px] cursor-pointer items-center justify-center rounded-sm bg-[var(--accent)] px-5 py-2 text-[13px] font-medium text-[var(--accent-ink)] whitespace-nowrap shrink-0 transition-colors hover:bg-[var(--accent-hover)] sm:inline-flex"
          >
            Inquire
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-sm border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] lg:hidden"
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
      <HeaderScrollWalker progress={progress} scrolled={scrolled} enabled={motionEnabled} />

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
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenInquiry();
            }}
            className="mt-5 min-h-[44px] w-full cursor-pointer rounded-sm bg-[var(--accent)] px-5 py-3 text-[13px] font-medium text-[var(--accent-ink)]"
          >
            Inquire
          </button>
        </div>
      )}
    </header>
  );
}
