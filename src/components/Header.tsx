import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

interface HeaderProps {
  onOpenInquiry: () => void;
}

const NAV_LINKS = [
  { href: '#practice', label: 'Practice' },
  { href: '#architecture', label: 'Architecture' },
  { href: '#cases', label: 'Cases' },
  { href: '#trajectory', label: 'Trajectory' },
  { href: '#credentials', label: 'Credentials' },
];

export function Header({ onOpenInquiry }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 h-16 w-full border-b transition-colors duration-200 ${
        scrolled
          ? 'border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-md'
          : 'border-[var(--border)]/70 bg-[var(--bg)]/90 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-8 px-6 md:px-10">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-xl font-semibold tracking-tight text-[var(--ink)] whitespace-nowrap shrink-0 transition-colors hover:text-[var(--accent)]"
        >
          {PROFILE.name}
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 text-[13px] font-medium text-[var(--ink-secondary)] whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[var(--ink)] after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[var(--accent)] after:transition-[width] after:duration-200 hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action (plus mobile menu trigger only on small screens) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenInquiry}
            className="hidden cursor-pointer rounded-sm bg-[var(--accent)] px-4 py-2 text-[13px] font-medium text-[var(--accent-ink)] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[var(--accent-hover)] sm:inline-flex"
          >
            Start Advisory
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-sm border border-[var(--border)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="animate-fade-in border-b border-[var(--border)] bg-[var(--bg)] px-6 py-6 shadow-lg lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[var(--border)]">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-between py-2.5 font-display text-2xl font-medium text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
              >
                <span>{link.label}</span>
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenInquiry();
            }}
            className="mt-5 w-full min-h-[44px] cursor-pointer rounded-sm bg-[var(--accent)] px-5 py-3 text-sm font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            Start Advisory
          </button>
        </div>
      )}
    </header>
  );
}
