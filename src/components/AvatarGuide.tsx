import { useEffect, useState, useRef } from 'react';
import { ArrowUp, X } from 'lucide-react';

interface AvatarGuideProps {
  avatarUrl?: string;
  initials: string;
  name: string;
  clientCount: number;
  onOpenInquiry: () => void;
}

interface Chapter {
  id: string;
  label: string;
  shortNote: string;
}

export function AvatarGuide({
  avatarUrl,
  initials,
  name,
  clientCount,
  onOpenInquiry,
}: AvatarGuideProps) {
  const chapters: Chapter[] = [
    {
      id: 'overview',
      label: 'Overview',
      shortNote: '20+ years uniting architecture, platforms & delivery.',
    },
    {
      id: 'expertise',
      label: 'Expertise',
      shortNote: 'Tap any orbiting pillar to inspect deliverables.',
    },
    {
      id: 'clients',
      label: 'Clients',
      shortNote: `Trusted by ${clientCount} global enterprises across 6 sectors.`,
    },
    {
      id: 'journey',
      label: 'Journey',
      shortNote: 'From civil law & systems to global T&T leadership.',
    },
    {
      id: 'credentials',
      label: 'Credentials',
      shortNote: 'Cloud, DORA & CGEIT mastery, honors & academics.',
    },
    {
      id: 'contact',
      label: 'Connect',
      shortNote: 'Shaping a transformation? Let’s talk.',
    },
  ];

  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [velocityTilt, setVelocityTilt] = useState(0);
  const [visible, setVisible] = useState(false);
  const [bubbleOpen, setBubbleOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [railHeight, setRailHeight] = useState(420);

  const lastScrollY = useRef(0);
  const tiltTimer = useRef<number | null>(null);
  const bubbleTimer = useRef<number | null>(null);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl]);

  // Measure vertical travel rail height on desktop
  useEffect(() => {
    const updateHeight = () => {
      setRailHeight(Math.max(220, Math.min(window.innerHeight * 0.56, 520)));
    };
    updateHeight();
    window.addEventListener('resize', updateHeight, { passive: true });
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  // Track scroll progress, velocity micro-tilt, and active section
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const update = () => {
      const y = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
      setProgress(pct);
      setVisible(y > 90);

      // Subtle tilt based on scroll direction & speed
      if (!reduced) {
        const delta = y - lastScrollY.current;
        if (Math.abs(delta) > 2) {
          const clamped = Math.max(-10, Math.min(10, delta * 0.22));
          setVelocityTilt(clamped);
          if (tiltTimer.current) window.clearTimeout(tiltTimer.current);
          tiltTimer.current = window.setTimeout(() => setVelocityTilt(0), 220);
        }
      }
      lastScrollY.current = y;

      // Determine which section currently crosses the upper-middle viewport
      const anchor = y + window.innerHeight * 0.36;
      let current = 0;
      chapters.forEach((chapter, idx) => {
        const el = document.getElementById(chapter.id);
        if (el && el.offsetTop <= anchor) {
          current = idx;
        }
      });
      setActiveIndex(current);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        update();
        rafId = 0;
      });
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (tiltTimer.current) window.clearTimeout(tiltTimer.current);
    };
  }, []);

  // Briefly surface the contextual note whenever section changes
  useEffect(() => {
    if (!visible || dismissed || menuOpen) return;
    setBubbleOpen(true);
    if (bubbleTimer.current) window.clearTimeout(bubbleTimer.current);
    bubbleTimer.current = window.setTimeout(() => {
      setBubbleOpen(false);
    }, 5200);
    return () => {
      if (bubbleTimer.current) window.clearTimeout(bubbleTimer.current);
    };
  }, [activeIndex, visible, dismissed, menuOpen]);

  const activeChapter = chapters[activeIndex] ?? chapters[0];

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setMenuOpen(false);
  };

  if (dismissed) {
    return (
      <button
        type="button"
        onClick={() => setDismissed(false)}
        aria-label="Restore page guide"
        className="no-print glass-plane-quiet fixed bottom-5 left-5 z-30 flex h-10 w-10 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[var(--accent)] opacity-75 transition-all hover:scale-105 hover:opacity-100"
      >
        {avatarUrl && !imgFailed ? (
          <img
            src={avatarUrl}
            alt={name}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="text-prism font-display text-xs font-semibold">{initials}</span>
        )}
      </button>
    );
  }

  const avatarCircle = (sizeClass: string) => (
    <div className={`prism-frame ${sizeClass} shrink-0 rounded-full shadow-lg`}>
      <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[var(--surface-solid)]">
        {avatarUrl && !imgFailed ? (
          <img
            src={avatarUrl}
            alt={`${name} — page guide`}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="text-prism font-display text-sm font-semibold italic">{initials}</span>
        )}
      </div>
    </div>
  );

  const chapterPanel = (
    <div className="glass-plane animate-fade-in w-[248px] rounded-2xl p-4 shadow-xl">
      <div className="flex items-center justify-between border-b border-[var(--border)] pb-2.5">
        <div>
          <p className="font-mono-tabular text-[10px] font-medium text-[var(--accent)]">
            WALKTHROUGH · {Math.round(progress * 100)}%
          </p>
          <p className="text-[13px] font-semibold text-[var(--ink)]">{activeChapter.label}</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setMenuOpen(false);
            }}
            aria-label="Back to top"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setDismissed(true);
            }}
            aria-label="Hide guide"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink-muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <p className="mt-2.5 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
        {activeChapter.shortNote}
      </p>

      <div className="mt-3 space-y-1">
        {chapters.map((chapter, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => jumpTo(chapter.id)}
              className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12px] transition-colors ${
                active
                  ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]'
              }`}
            >
              <span>{chapter.label}</span>
              <span className="font-mono-tabular text-[10px] opacity-70">0{idx + 1}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => {
          setMenuOpen(false);
          onOpenInquiry();
        }}
        className="prism-btn mt-3 w-full cursor-pointer rounded-full py-2 text-[12px] font-medium"
      >
        Start a Conversation
      </button>
    </div>
  );

  // Desktop vertical travel distance along the left rail
  const travelY = progress * railHeight;

  return (
    <>
      {/* =================================================================
          DESKTOP (xl+): Portrait physically walks down the left glowing rail
          ================================================================= */}
      <aside
        aria-label="Interactive portfolio guide"
        className={`no-print fixed left-5 top-[20vh] z-30 hidden transition-all duration-300 xl:block ${
          visible ? 'translate-x-0 opacity-100' : '-translate-x-6 opacity-0 pointer-events-none'
        }`}
      >
        <div className="relative" style={{ height: `${railHeight + 56}px` }}>
          {/* Delicate background vertical path */}
          <div
            aria-hidden="true"
            className="absolute left-[26px] top-7 bottom-7 w-[2px] rounded-full bg-[var(--border)]"
          />
          {/* Chromatic traveled progress trail */}
          <div
            aria-hidden="true"
            className="absolute left-[26px] top-7 w-[2px] origin-top rounded-full"
            style={{
              height: `${travelY}px`,
              backgroundImage: 'var(--prism-grad)',
            }}
          />

          {/* Section waypoint dots along the rail */}
          {chapters.map((chapter, idx) => {
            const pct = chapters.length > 1 ? idx / (chapters.length - 1) : 0;
            const reached = idx <= activeIndex;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => jumpTo(chapter.id)}
                title={chapter.label}
                aria-label={`Jump to ${chapter.label}`}
                style={{ top: `${28 + pct * railHeight}px` }}
                className={`absolute left-[22px] h-2.5 w-2.5 -translate-y-1/2 cursor-pointer rounded-full border transition-all ${
                  reached
                    ? 'border-[var(--accent)] bg-[var(--accent)] scale-110'
                    : 'border-[var(--border-strong)] bg-[var(--bg)] hover:scale-125 hover:border-[var(--accent)]'
                }`}
              />
            );
          })}

          {/* The Walking Portrait Avatar + Contextual Speech Note */}
          <div
            style={{
              transform: `translate3d(0, ${travelY.toFixed(1)}px, 0) rotate(${velocityTilt.toFixed(
                1
              )}deg)`,
              transition: 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="absolute left-0 top-0 flex items-start gap-3 will-change-transform"
          >
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={`Portfolio guide — currently viewing ${activeChapter.label}`}
              className="group relative cursor-pointer focus:outline-none"
            >
              {avatarCircle('h-14 w-14')}
              <span
                aria-hidden="true"
                className="animate-pulse-ring pointer-events-none absolute -inset-1 rounded-full border"
                style={{ borderColor: 'var(--accent)' }}
              />
            </button>

            {/* Open Chapter Menu vs Compact Section Callout */}
            {menuOpen ? (
              chapterPanel
            ) : bubbleOpen ? (
              <div
                onClick={() => setMenuOpen(true)}
                role="status"
                className="glass-plane animate-fade-in max-w-[210px] cursor-pointer rounded-2xl rounded-tl-sm px-3.5 py-2.5 shadow-lg transition-colors hover:border-[var(--accent)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-[10px] font-semibold text-[var(--accent)]">
                    {activeChapter.label}
                  </span>
                  <span className="font-mono-tabular text-[10px] text-[var(--ink-muted)]">
                    {Math.round(progress * 100)}%
                  </span>
                </div>
                <p className="mt-1 text-[11.5px] leading-snug text-[var(--ink-secondary)]">
                  {activeChapter.shortNote}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </aside>

      {/* =================================================================
          COMPACT / TABLET / MOBILE (< xl): Docked walking portrait pill
          ================================================================= */}
      <aside
        aria-label="Interactive portfolio guide"
        className={`no-print fixed bottom-5 left-5 z-30 transition-all duration-300 xl:hidden ${
          visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0 pointer-events-none'
        }`}
      >
        {menuOpen ? (
          <div className="mb-3">{chapterPanel}</div>
        ) : (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={`Portfolio guide — ${activeChapter.label}`}
              className="glass-plane flex cursor-pointer items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 shadow-lg transition-transform hover:-translate-y-0.5"
              style={{
                transform: `rotate(${(velocityTilt * 0.35).toFixed(1)}deg)`,
              }}
            >
              {avatarCircle('h-10 w-10')}
              <div className="text-left">
                <p className="text-[12px] font-semibold leading-tight text-[var(--ink)]">
                  {activeChapter.label}
                </p>
                <p className="font-mono-tabular text-[10px] text-[var(--accent)]">
                  {Math.round(progress * 100)}% through
                </p>
              </div>
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
