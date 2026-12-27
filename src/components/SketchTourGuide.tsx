import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Minimize2,
  Pause,
  Play,
} from 'lucide-react';
import type { ExecutiveContent } from '../data/portfolioData';

type PoseId = 'scale' | 'read' | 'blueprint' | 'flag' | 'star' | 'globe' | 'wave';

interface TourStop {
  id: string;
  title: string;
  note: string;
  quip: string;
  pose: PoseId;
  side: 'left' | 'right';
}

interface SketchTourGuideProps {
  content: ExecutiveContent;
  enabled: boolean;
  ownerMode: boolean;
}

const STROKE = {
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

/** Pure minimalist smooth-head stick-line cartoon figure (no spiky hair / no crown) */
function StickCharacterPose({ pose, jumping }: { pose: PoseId; jumping: boolean }) {
  return (
    <svg
      viewBox="0 0 88 86"
      fill="none"
      className={`h-[78px] w-[80px] text-[var(--ink)] ${
        jumping ? 'tour-char-leap' : 'tour-char-idle'
      }`}
    >
      {/* Subtle contact shadow */}
      <ellipse
        cx="40"
        cy="78"
        rx="14"
        ry="2.8"
        fill="var(--ink)"
        className={jumping ? 'opacity-[0.06]' : 'opacity-[0.1]'}
      />

      {/* Joyful ink spark burst on jump */}
      {jumping && (
        <g stroke="var(--rule-bronze)" strokeWidth="1.4" className="tour-spark-burst" {...STROKE}>
          <path d="M16 26 L10 22" />
          <path d="M14 40 L7 40" />
          <path d="M62 12 L66 6" />
          <path d="M72 28 L79 25" />
        </g>
      )}

      {/* Clean round stick-line head (zero crown / zero spikes) */}
      <circle
        cx="40"
        cy="23"
        r="8.5"
        stroke="currentColor"
        strokeWidth="1.65"
        fill="var(--bg)"
      />
      {/* Friendly minimalist face */}
      <circle cx="37.4" cy="22" r="0.95" fill="currentColor" />
      <circle cx="43.2" cy="22" r="0.95" fill="currentColor" />
      <path
        d="M37.4 26.4 Q40.6 28.8 43.8 25.9"
        stroke="currentColor"
        strokeWidth="1.25"
        {...STROKE}
      />

      {/* Single clean stick-line torso */}
      <path d="M40 31.5 V55.5" stroke="currentColor" strokeWidth="1.7" {...STROKE} />

      {/* Legs (dynamic tuck mid-leap) */}
      {jumping ? (
        <>
          <path d="M40 55.5 L31 66 L36 72" stroke="currentColor" strokeWidth="1.65" {...STROKE} />
          <path d="M40 55.5 L50 64 L47 72" stroke="currentColor" strokeWidth="1.65" {...STROKE} />
        </>
      ) : (
        <>
          <path d="M40 55.5 L33.5 75 H28" stroke="currentColor" strokeWidth="1.65" {...STROKE} />
          <path d="M40 55.5 L47 75 H52.5" stroke="currentColor" strokeWidth="1.65" {...STROKE} />
        </>
      )}

      {/* Left stick arm */}
      <path d="M40 39 L29 45 L33 51" stroke="currentColor" strokeWidth="1.6" {...STROKE} />

      {/* Right stick arm & context-aware prop */}
      {pose === 'scale' && (
        <>
          <path d="M40 39 L55 37" stroke="currentColor" strokeWidth="1.6" {...STROKE} />
          <path d="M58 46 V38 M64 46 V32 M70 46 V24" stroke="var(--accent)" strokeWidth="2.1" {...STROKE} />
          <path d="M54 46 H74" stroke="var(--rule-bronze)" strokeWidth="1.3" {...STROKE} />
          <path d="M58 32 L64 26 L70 19" stroke="var(--rule-bronze)" strokeWidth="1.3" strokeDasharray="2 3" {...STROKE} />
        </>
      )}

      {pose === 'read' && (
        <>
          <path d="M40 39 L55 43" stroke="currentColor" strokeWidth="1.6" {...STROKE} />
          <path d="M55 35 H72 V53 H55 Z" stroke="var(--accent)" strokeWidth="1.4" fill="var(--bg)" {...STROKE} />
          <path d="M58 40 H69 M58 44 H69 M58 48 H65" stroke="var(--rule-bronze)" strokeWidth="1.2" {...STROKE} />
        </>
      )}

      {pose === 'blueprint' && (
        <>
          <path d="M40 39 L56 42" stroke="currentColor" strokeWidth="1.6" {...STROKE} />
          <rect
            x="55"
            y="36"
            width="21"
            height="7"
            rx="3.2"
            transform="rotate(-18 65 39)"
            stroke="var(--rule-bronze)"
            strokeWidth="1.45"
            fill="var(--bg)"
          />
          <circle cx="57" cy="42" r="2.2" stroke="var(--accent)" strokeWidth="1.3" fill="var(--bg)" />
        </>
      )}

      {pose === 'flag' && (
        <>
          <path d="M40 39 L58 34" stroke="currentColor" strokeWidth="1.6" {...STROKE} />
          <path d="M60 58 V16" stroke="var(--accent)" strokeWidth="1.6" {...STROKE} />
          <path
            d="M60 16 L77 21 L60 27 Z"
            stroke="var(--rule-bronze)"
            strokeWidth="1.4"
            fill="var(--bg)"
            className="sketch-flag-wave"
            {...STROKE}
          />
        </>
      )}

      {pose === 'star' && (
        <>
          <path d="M40 39 Q53 35 61 27" stroke="currentColor" strokeWidth="1.6" {...STROKE} />
          <path
            d="M67 10 L69.8 16.2 L76.5 16.8 L71.4 21.2 L73 27.8 L67 24.3 L61 27.8 L62.6 21.2 L57.5 16.8 L64.2 16.2 Z"
            stroke="var(--rule-bronze)"
            strokeWidth="1.4"
            fill="var(--bg)"
            className="sketch-pulse-rays"
            {...STROKE}
          />
        </>
      )}

      {pose === 'globe' && (
        <>
          <path d="M40 39 L55 37" stroke="currentColor" strokeWidth="1.6" {...STROKE} />
          <circle cx="67" cy="33" r="9.5" stroke="var(--accent)" strokeWidth="1.4" fill="var(--bg)" />
          <ellipse cx="67" cy="33" rx="4.2" ry="9.5" stroke="var(--rule-bronze)" strokeWidth="1.15" />
          <path d="M57.5 33 H76.5" stroke="var(--rule-bronze)" strokeWidth="1.15" />
        </>
      )}

      {pose === 'wave' && (
        <>
          <path d="M40 39 L55 28" stroke="currentColor" strokeWidth="1.6" className="sketch-wave" {...STROKE} />
          <path
            d="M61 18 L80 10 L69 27 L66 20 Z"
            stroke="var(--rule-bronze)"
            strokeWidth="1.4"
            fill="var(--bg)"
            className="sketch-bob-fast"
            {...STROKE}
          />
        </>
      )}
    </svg>
  );
}

interface FlightArc {
  key: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  cx: number;
  cy: number;
}

export function SketchTourGuide({ content, enabled, ownerMode }: SketchTourGuideProps) {
  const stops: TourStop[] = useMemo(
    () => [
      {
        id: 'proof-strip',
        title: 'Key Figures',
        note: `${content.metrics[0]?.value ?? ''} TCV · ${content.metrics[1]?.value ?? ''} shaping`.trim(),
        quip: 'Scale that delivers',
        pose: 'scale',
        side: 'left',
      },
      {
        id: 'summary',
        title: 'Executive Summary',
        note: 'Consult-to-operate philosophy',
        quip: 'Strategy meets execution',
        pose: 'read',
        side: 'right',
      },
      {
        id: 'mandate',
        title: 'Mandate',
        note: `${content.mandates.length} global delivery pillars`,
        quip: 'One unified engine',
        pose: 'blueprint',
        side: 'left',
      },
      {
        id: 'career',
        title: 'Career Journey',
        note: '2000 → Present milestones',
        quip: '20+ years, 3 regions',
        pose: 'flag',
        side: 'right',
      },
      {
        id: 'recognition',
        title: 'Recognition',
        note: `${content.honors.length} honors & ${content.certifications.length} credentials`,
        quip: 'Trusted & recognized',
        pose: 'star',
        side: 'left',
      },
      {
        id: 'clients',
        title: 'Client Experience',
        note: 'Regulated global enterprises',
        quip: 'Across global sectors',
        pose: 'globe',
        side: 'right',
      },
      {
        id: 'contact',
        title: 'Correspondence',
        note: 'Schedule a briefing',
        quip: 'Let’s connect!',
        pose: 'wave',
        side: 'left',
      },
    ],
    [content.metrics, content.mandates.length, content.honors.length, content.certifications.length]
  );

  const [activeIdx, setActiveIdx] = useState(0);
  const [jumping, setJumping] = useState(false);
  const [flightArc, setFlightArc] = useState<FlightArc | null>(null);
  const [autoPlay, setAutoPlay] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [anchorY, setAnchorY] = useState(148);
  const [wideMargins, setWideMargins] = useState(false);

  const prevCoordsRef = useRef<{ x: number; y: number } | null>(null);
  const jumpTimerRef = useRef<number | null>(null);
  const arcTimerRef = useRef<number | null>(null);
  const autoTimerRef = useRef<number | null>(null);
  const spotlightTimerRef = useRef<number | null>(null);
  const activeElementRef = useRef<HTMLElement | null>(null);

  const getStopX = useCallback((side: 'left' | 'right') => {
    if (typeof window === 'undefined') return 60;
    return side === 'left' ? 66 : window.innerWidth - 74;
  }, []);

  const triggerJump = useCallback(
    (nextIdx: number, side: 'left' | 'right', targetY?: number) => {
      const nextX = getStopX(side);
      const nextY = (targetY ?? anchorY) + 42;
      const prev = prevCoordsRef.current;

      // Special touch: draw a live dashed golden parabolic jump trajectory across the screen
      if (prev && Math.hypot(nextX - prev.x, nextY - prev.y) > 120) {
        const cx = (prev.x + nextX) / 2;
        const cy = Math.min(prev.y, nextY) - Math.min(180, Math.abs(nextX - prev.x) * 0.16);
        setFlightArc({
          key: Date.now(),
          x1: prev.x,
          y1: prev.y,
          x2: nextX,
          y2: nextY,
          cx,
          cy: Math.max(24, cy),
        });
        if (arcTimerRef.current) window.clearTimeout(arcTimerRef.current);
        arcTimerRef.current = window.setTimeout(() => setFlightArc(null), 900);
      }

      prevCoordsRef.current = { x: nextX, y: nextY };
      setActiveIdx(nextIdx);
      setJumping(true);
      if (jumpTimerRef.current) window.clearTimeout(jumpTimerRef.current);
      jumpTimerRef.current = window.setTimeout(() => setJumping(false), 680);
    },
    [anchorY, getStopX]
  );

  const flashSpotlight = useCallback((el: HTMLElement) => {
    if (activeElementRef.current && activeElementRef.current !== el) {
      activeElementRef.current.classList.remove('tour-spotlight-active');
    }
    el.classList.remove('tour-spotlight-active');
    void el.offsetWidth;
    el.classList.add('tour-spotlight-active');
    activeElementRef.current = el;
    if (spotlightTimerRef.current) window.clearTimeout(spotlightTimerRef.current);
    spotlightTimerRef.current = window.setTimeout(() => {
      el.classList.remove('tour-spotlight-active');
    }, 1900);
  }, []);

  const jumpToStop = useCallback(
    (idx: number) => {
      const safe = (idx + stops.length) % stops.length;
      const stop = stops[safe];
      const el = document.getElementById(stop.id);
      let nextY = 148;
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        flashSpotlight(el);
        const rect = el.getBoundingClientRect();
        nextY = Math.max(108, Math.min(window.innerHeight - 180, rect.top > 0 ? Math.min(rect.top, 260) : 148));
      }
      setAnchorY(nextY);
      triggerJump(safe, stop.side, nextY);
    },
    [stops, flashSpotlight, triggerJump]
  );

  useEffect(() => {
    const check = () => setWideMargins(window.innerWidth >= 1360);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let ticking = false;

    const updateFromScroll = () => {
      ticking = false;
      const probeY = Math.min(window.innerHeight * 0.36, 300);
      let bestIdx = 0;
      let bestDist = Number.POSITIVE_INFINITY;

      stops.forEach((stop, idx) => {
        const el = document.getElementById(stop.id);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const dist = Math.abs(rect.top - probeY);
        if (rect.top <= probeY + 200 && dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      const targetEl = document.getElementById(stops[bestIdx].id);
      let nextY = anchorY;
      if (targetEl) {
        const rect = targetEl.getBoundingClientRect();
        nextY = Math.max(108, Math.min(window.innerHeight - 180, rect.top + 42));
        setAnchorY(nextY);
      }

      if (bestIdx !== activeIdx) {
        triggerJump(bestIdx, stops[bestIdx].side, nextY);
      } else if (!prevCoordsRef.current) {
        prevCoordsRef.current = { x: getStopX(stops[bestIdx].side), y: nextY + 42 };
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [enabled, stops, activeIdx, anchorY, triggerJump, getStopX]);

  useEffect(() => {
    if (!autoPlay) return;
    const cancelOnManual = () => setAutoPlay(false);
    window.addEventListener('wheel', cancelOnManual, { passive: true });
    window.addEventListener('touchstart', cancelOnManual, { passive: true });
    return () => {
      window.removeEventListener('wheel', cancelOnManual);
      window.removeEventListener('touchstart', cancelOnManual);
    };
  }, [autoPlay]);

  useEffect(() => {
    if (!enabled || !autoPlay) return;
    autoTimerRef.current = window.setTimeout(() => {
      jumpToStop(activeIdx + 1);
    }, 4200);
    return () => {
      if (autoTimerRef.current) window.clearTimeout(autoTimerRef.current);
    };
  }, [enabled, autoPlay, activeIdx, jumpToStop]);

  useEffect(() => {
    return () => {
      if (jumpTimerRef.current) window.clearTimeout(jumpTimerRef.current);
      if (arcTimerRef.current) window.clearTimeout(arcTimerRef.current);
      if (autoTimerRef.current) window.clearTimeout(autoTimerRef.current);
      if (spotlightTimerRef.current) window.clearTimeout(spotlightTimerRef.current);
      activeElementRef.current?.classList.remove('tour-spotlight-active');
    };
  }, []);

  if (!enabled || ownerMode) return null;

  const active = stops[activeIdx];

  return (
    <>
      {/* SPECIAL: Live cross-screen parabolic ink flight trail when leaping between stops */}
      {wideMargins && !minimized && flightArc && (
        <svg
          key={flightArc.key}
          aria-hidden="true"
          className="no-print pointer-events-none fixed inset-0 z-20 h-screen w-screen"
        >
          <path
            d={`M ${flightArc.x1} ${flightArc.y1} Q ${flightArc.cx} ${flightArc.cy} ${flightArc.x2} ${flightArc.y2}`}
            fill="none"
            stroke="var(--rule-bronze)"
            strokeWidth="1.5"
            strokeDasharray="6 7"
            strokeLinecap="round"
            className="tour-flight-trace"
          />
          <circle
            cx={flightArc.x1}
            cy={flightArc.y1}
            r="3"
            fill="var(--rule-bronze)"
            className="tour-arc-fade"
          />
        </svg>
      )}

      {/* 1. WIDE VIEWPORT: Free-leaping smooth-head stick figure with witty thought bubble */}
      {wideMargins && !minimized && (
        <div
          aria-hidden="true"
          className="no-print fixed z-30 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            top: `${anchorY}px`,
            left: active.side === 'left' ? '22px' : 'calc(100vw - 126px)',
          }}
        >
          {/* Floating editorial thought bubble */}
          <div
            key={active.id}
            className={`animate-fade-in mb-1.5 flex flex-col ${
              active.side === 'left' ? 'items-start' : 'items-end'
            }`}
          >
            <span className="max-w-[128px] rounded-sm border border-[var(--border-strong)] bg-[var(--surface)]/95 px-2.5 py-1 text-[10.5px] font-medium leading-tight text-[var(--ink)] shadow-xs backdrop-blur-xs">
              {active.quip}
            </span>
            <span
              className={`mt-1 flex gap-1 ${
                active.side === 'left' ? 'pl-5' : 'pr-5'
              }`}
            >
              <span className="h-1 w-1 rounded-full bg-[var(--rule-bronze)]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--rule-bronze)] opacity-75" />
            </span>
          </div>

          <button
            type="button"
            onClick={() => jumpToStop(activeIdx + 1)}
            title="Click to jump to next highlight"
            aria-label={`Highlight guide: ${active.title}. Click to jump to next highlight.`}
            className="group flex cursor-pointer flex-col items-center focus:outline-none"
          >
            <StickCharacterPose pose={active.pose} jumping={jumping} />
            <span className="mt-0.5 rounded-sm border border-[var(--border)] bg-[var(--bg)]/95 px-2 py-0.5 font-mono-tabular text-[10px] text-[var(--ink-secondary)] shadow-xs transition-colors group-hover:border-[var(--accent)] group-hover:text-[var(--accent)]">
              {String(activeIdx + 1).padStart(2, '0')} · {active.title}
            </span>
          </button>
        </div>
      )}

      {/* 2. COMPACT INTERACTIVE HIGHLIGHT TOUR DOCK (bottom-left) */}
      <div className="no-print fixed bottom-5 left-5 z-30">
        {minimized ? (
          <button
            type="button"
            onClick={() => setMinimized(false)}
            aria-label="Open guided highlights tour"
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-sm border border-[var(--border-strong)] bg-[var(--surface)]/95 px-3 py-1.5 text-[12px] font-medium text-[var(--ink)] shadow-sm backdrop-blur-xs transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <Play className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
            <span>Highlights</span>
          </button>
        ) : (
          <div className="flex items-center gap-2.5 rounded-sm border border-[var(--border-strong)] bg-[var(--surface)]/95 px-2.5 py-1.5 shadow-sm backdrop-blur-xs">
            {!wideMargins && (
              <div className="-my-2 h-11 w-10 shrink-0 overflow-hidden">
                <div className="origin-top-left scale-[0.5]">
                  <StickCharacterPose pose={active.pose} jumping={jumping} />
                </div>
              </div>
            )}

            <div className="min-w-0 max-w-[165px] sm:max-w-[215px]">
              <p className="truncate text-[11px] font-semibold text-[var(--ink)]">
                <span className="mr-1 font-mono-tabular font-normal text-[var(--accent)]">
                  {String(activeIdx + 1).padStart(2, '0')}/{String(stops.length).padStart(2, '0')}
                </span>
                {active.title}
              </p>
              <p className="truncate text-[10.5px] text-[var(--ink-muted)]">{active.note}</p>
            </div>

            <div className="flex items-center gap-0.5 border-l border-[var(--border)] pl-2">
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  jumpToStop(activeIdx - 1);
                }}
                aria-label="Previous highlight"
                title="Previous highlight"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-sm text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !autoPlay;
                  setAutoPlay(next);
                  if (next) jumpToStop(activeIdx + 1);
                }}
                aria-label={autoPlay ? 'Pause guided tour' : 'Play guided tour'}
                title={autoPlay ? 'Pause auto-tour' : 'Auto-tour highlights'}
                aria-pressed={autoPlay}
                className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-sm transition-colors ${
                  autoPlay
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--accent)] hover:bg-[var(--accent-soft)]'
                }`}
              >
                {autoPlay ? (
                  <Pause className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Play className="h-3 w-3" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  jumpToStop(activeIdx + 1);
                }}
                aria-label="Next highlight"
                title="Next highlight"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-sm text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setMinimized(true);
                }}
                aria-label="Minimize highlight tour"
                title="Minimize"
                className="inline-flex h-7 w-6 cursor-pointer items-center justify-center rounded-sm text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <Minimize2 className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
