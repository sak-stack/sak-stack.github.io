import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface StickNameBuilderProps {
  name: string;
  enabled: boolean;
  onCompleteChange?: (done: boolean) => void;
}

type BuildPhase = 'building' | 'cheer' | 'walkoff' | 'done';

const STROKE = {
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

/** Smooth-head stick-line builder carrying a letter brick */
function CarrierBuilder({ cheering, walkingOff }: { cheering: boolean; walkingOff: boolean }) {
  return (
    <svg
      viewBox="0 0 32 34"
      fill="none"
      aria-hidden="true"
      className={`h-[29px] w-[28px] text-[var(--ink)] ${
        cheering ? 'builder-cheer-hop' : 'sketch-stride-bob'
      }`}
    >
      {/* Head (smooth stick-line, zero crown/spikes) */}
      <circle cx="15" cy="9.5" r="4.2" stroke="currentColor" strokeWidth="1.5" fill="var(--bg)" />
      <circle cx="13.8" cy="9.1" r="0.55" fill="currentColor" />
      <circle cx="16.4" cy="9.1" r="0.55" fill="currentColor" />
      <path d="M13.8 11.2 Q15.1 12.4 16.5 11.1" stroke="currentColor" strokeWidth="1" {...STROKE} />

      {/* Torso */}
      <path d="M15 13.7 V23.2" stroke="currentColor" strokeWidth="1.5" {...STROKE} />

      {/* Legs */}
      {cheering ? (
        <>
          <path d="M15 23.2 L10.5 31" stroke="currentColor" strokeWidth="1.45" {...STROKE} />
          <path d="M15 23.2 L19.5 31" stroke="currentColor" strokeWidth="1.45" {...STROKE} />
        </>
      ) : (
        <>
          <g className="sketch-leg-front">
            <path d="M15 23.2 L12.5 31.5" stroke="currentColor" strokeWidth="1.45" {...STROKE} />
          </g>
          <g className="sketch-leg-back">
            <path d="M15 23.2 L18 31.5" stroke="currentColor" strokeWidth="1.45" {...STROKE} />
          </g>
        </>
      )}

      {/* Arms + tiny brick */}
      {cheering ? (
        <>
          <path d="M15 16 L8.5 10.5" stroke="currentColor" strokeWidth="1.4" {...STROKE} />
          <path d="M15 16 L21.5 10.5" stroke="currentColor" strokeWidth="1.4" {...STROKE} />
          <path d="M6 5 L8.5 3 M24 5 L21.5 3 M15 2 V4.2" stroke="var(--rule-bronze)" strokeWidth="1.2" {...STROKE} />
        </>
      ) : walkingOff ? (
        <>
          <path d="M15 16.5 L20.5 20" stroke="currentColor" strokeWidth="1.4" className="sketch-arm-front" {...STROKE} />
          <path d="M15 16.5 L10 20.5" stroke="currentColor" strokeWidth="1.4" className="sketch-arm-back" {...STROKE} />
        </>
      ) : (
        <>
          <path d="M15 16.2 L22 14.5" stroke="currentColor" strokeWidth="1.4" {...STROKE} />
          <path d="M15 16.8 L22 16.5" stroke="currentColor" strokeWidth="1.4" {...STROKE} />
          {/* Framed gold letter brick */}
          <rect
            x="21"
            y="11"
            width="8.5"
            height="6.2"
            rx="1"
            fill="var(--accent-soft)"
            stroke="var(--rule-bronze)"
            strokeWidth="1.25"
          />
        </>
      )}
    </svg>
  );
}

/** Smooth-head stick-line mason aligning each laid brick with a tiny trowel */
function MasonBuilder({ cheering, walkingOff }: { cheering: boolean; walkingOff: boolean }) {
  return (
    <svg
      viewBox="0 0 32 34"
      fill="none"
      aria-hidden="true"
      className={`h-[29px] w-[28px] text-[var(--ink)] ${
        cheering ? 'builder-cheer-hop' : walkingOff ? 'sketch-stride-bob' : 'sketch-bob-fast'
      }`}
    >
      {/* Head */}
      <circle cx="17" cy="9.5" r="4.2" stroke="currentColor" strokeWidth="1.5" fill="var(--bg)" />
      <circle cx="15.6" cy="9.1" r="0.55" fill="currentColor" />
      <circle cx="18.2" cy="9.1" r="0.55" fill="currentColor" />
      <path d="M15.6 11.2 Q16.9 12.4 18.3 11.1" stroke="currentColor" strokeWidth="1" {...STROKE} />

      {/* Torso */}
      <path d="M17 13.7 V23.2" stroke="currentColor" strokeWidth="1.5" {...STROKE} />

      {/* Legs */}
      {walkingOff ? (
        <>
          <g className="sketch-leg-front">
            <path d="M17 23.2 L14 31.5" stroke="currentColor" strokeWidth="1.45" {...STROKE} />
          </g>
          <g className="sketch-leg-back">
            <path d="M17 23.2 L20 31.5" stroke="currentColor" strokeWidth="1.45" {...STROKE} />
          </g>
        </>
      ) : (
        <>
          <path d="M17 23.2 L12.8 31.5" stroke="currentColor" strokeWidth="1.45" {...STROKE} />
          <path d="M17 23.2 L21.2 31.5" stroke="currentColor" strokeWidth="1.45" {...STROKE} />
        </>
      )}

      {/* Arms + tiny mason trowel */}
      {cheering ? (
        <>
          <path d="M17 16 L10.5 10.5" stroke="currentColor" strokeWidth="1.4" {...STROKE} />
          <path d="M17 16 L23.5 10.5" stroke="currentColor" strokeWidth="1.4" {...STROKE} />
          <path d="M8 5.5 L10 3.5 M26 5.5 L24 3.5" stroke="var(--rule-bronze)" strokeWidth="1.2" {...STROKE} />
        </>
      ) : walkingOff ? (
        <>
          <path d="M17 16.5 L22.5 20" stroke="currentColor" strokeWidth="1.4" className="sketch-arm-front" {...STROKE} />
          <path d="M17 16.5 L11.5 20.5" stroke="currentColor" strokeWidth="1.4" className="sketch-arm-back" {...STROKE} />
        </>
      ) : (
        <>
          <path d="M17 16.5 L23.5 19" stroke="currentColor" strokeWidth="1.4" {...STROKE} />
          <path d="M17 16.2 L9.5 17.5" stroke="currentColor" strokeWidth="1.4" {...STROKE} />
          {/* Tiny bronze mason trowel tapping the brick */}
          <path d="M9.5 17.5 L4.5 15 L6 20 Z" fill="var(--bg)" stroke="var(--rule-bronze)" strokeWidth="1.2" {...STROKE} />
        </>
      )}
    </svg>
  );
}

export function StickNameBuilder({ name, enabled, onCompleteChange }: StickNameBuilderProps) {
  const chars = useMemo(() => Array.from(name), [name]);
  const [placedCount, setPlacedCount] = useState<number>(() => (enabled ? 0 : chars.length));
  const [phase, setPhase] = useState<BuildPhase>(() => (enabled ? 'building' : 'done'));
  const [runId, setRunId] = useState(0);

  const timerRef = useRef<number | null>(null);
  const cheerRef = useRef<number | null>(null);
  const walkoffRef = useRef<number | null>(null);
  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const [builderX, setBuilderX] = useState<number>(0);

  const clearTimers = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (cheerRef.current) {
      window.clearTimeout(cheerRef.current);
      cheerRef.current = null;
    }
    if (walkoffRef.current) {
      window.clearTimeout(walkoffRef.current);
      walkoffRef.current = null;
    }
  };

  const startBuild = useCallback(() => {
    clearTimers();
    if (!enabled) {
      setPlacedCount(chars.length);
      setPhase('done');
      onCompleteChange?.(true);
      return;
    }

    // Respect OS reduced-motion setting
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setPlacedCount(chars.length);
      setPhase('done');
      onCompleteChange?.(true);
      return;
    }

    setPlacedCount(0);
    setPhase('building');
    setBuilderX(0);
    setRunId((n) => n + 1);
    onCompleteChange?.(false);

    let idx = 0;
    timerRef.current = window.setInterval(() => {
      idx += 1;
      // Skip spaces instantly so rhythm stays snappy
      while (idx < chars.length && chars[idx] === ' ') {
        idx += 1;
      }

      if (idx >= chars.length) {
        setPlacedCount(chars.length);
        clearTimers();
        setPhase('cheer');
        cheerRef.current = window.setTimeout(() => {
          setPhase('walkoff');
          walkoffRef.current = window.setTimeout(() => {
            setPhase('done');
            onCompleteChange?.(true);
          }, 1500);
        }, 900);
        return;
      }

      setPlacedCount(idx);
    }, 145);
  }, [chars, enabled, onCompleteChange]);

  useEffect(() => {
    startBuild();
    return clearTimers;
  }, [startBuild]);

  // Track the exact horizontal position of the active letter brick so the stick-line builders walk cleanly right along it
  useEffect(() => {
    if (phase === 'done') return;
    const container = containerRef.current;
    const targetIdx = Math.min(Math.max(placedCount - 1, 0), chars.length - 1);
    const el = charRefs.current[targetIdx];
    if (!container || !el) return;
    const cRect = container.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    setBuilderX(Math.max(0, eRect.right - cRect.left));
  }, [placedCount, phase, chars.length]);

  if (!enabled || phase === 'done') {
    const lead = name.slice(0, 5);
    const rest = name.slice(5);
    const ooIdx = enabled ? rest.toLowerCase().indexOf('oo') : -1;

    const renderEyeChar = (ch: string, key: string) => (
      <span key={key} className="relative inline-block">
        <span className="komandoor-eye-ball">{ch}</span>
        <span
          aria-hidden="true"
          className="no-print komandoor-eye-pupil pointer-events-none absolute left-1/2 top-[59%] -ml-[0.068em] -mt-[0.068em] h-[0.136em] w-[0.136em] rounded-full bg-[var(--rule-bronze)]"
        />
        <span
          aria-hidden="true"
          className="no-print komandoor-eye-lid pointer-events-none absolute left-[0.04em] right-[0.04em] top-[38%] h-[0.40em] rounded-full border-b-[1.5px] border-[var(--ink)] bg-[var(--bg)]"
        />
      </span>
    );

    return (
      <span className="group/brand relative inline-flex items-center gap-2">
        <a
          href="#top"
          className="font-display text-[1.45rem] sm:text-[1.85rem] md:text-[2.2rem] font-medium leading-none tracking-[-0.01em] text-[var(--ink)] whitespace-nowrap shrink-0 transition-colors hover:text-[var(--accent)]"
        >
          <span className="font-bold text-[var(--accent)] underline decoration-[var(--rule-bronze)] decoration-[1.5px] underline-offset-[5px]">
            {lead}
          </span>
          {ooIdx >= 0 ? (
            <>
              {rest.slice(0, ooIdx)}
              <span className="relative inline-block">
                {renderEyeChar(rest[ooIdx], 'oo-left')}
                {renderEyeChar(rest[ooIdx + 1], 'oo-right')}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 36 12"
                  fill="none"
                  className="no-print pointer-events-none absolute left-[10%] right-[10%] bottom-[-0.09em] h-[0.22em] w-[80%] text-[var(--rule-bronze)]"
                >
                  <path
                    d="M4 3 Q18 11.5 32 3"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              {rest.slice(ooIdx + 2)}
            </>
          ) : (
            rest
          )}
        </a>
        {enabled && (
          <button
            type="button"
            onClick={startBuild}
            title="Replay name build"
            aria-label="Replay stick-line builders animation"
            className="no-print hidden h-6 w-6 cursor-pointer items-center justify-center rounded-sm text-[var(--ink-muted)] opacity-0 transition-all duration-200 hover:text-[var(--accent)] group-hover/brand:opacity-100 focus:opacity-100 sm:inline-flex"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
          </button>
        )}
      </span>
    );
  }

  const cheering = phase === 'cheer';
  const walkingOff = phase === 'walkoff';

  return (
    <span ref={containerRef} className="relative inline-flex items-center overflow-visible">
      <a
        href="#top"
        aria-label={name}
        className={`font-display text-[1.45rem] sm:text-[1.85rem] md:text-[2.2rem] font-medium leading-none tracking-[-0.01em] text-[var(--ink)] whitespace-nowrap shrink-0 ${
          cheering ? 'name-settle-shake' : ''
        }`}
      >
        {chars.map((ch, idx) => {
          const isSpace = ch === ' ';
          const isPlaced = idx < placedCount;
          if (isSpace) {
            return (
              <span
                key={`${runId}-${idx}`}
                ref={(node) => {
                  charRefs.current[idx] = node;
                }}
                className="inline-block w-[0.26em]"
              >
                &nbsp;
              </span>
            );
          }

          const isLead = idx < 5;

          return (
            <span
              key={`${runId}-${idx}`}
              ref={(node) => {
                charRefs.current[idx] = node;
              }}
              className={`${
                isPlaced ? 'brick-drop-active' : 'inline-block opacity-0'
              }${
                isLead
                  ? ' font-bold text-[var(--accent)] underline decoration-[var(--rule-bronze)] decoration-[1.5px] underline-offset-[5px]'
                  : ''
              }`}
            >
              {ch}
            </span>
          );
        })}
      </a>

      {/* Pair of smooth-head stick-line builders marching alongside the brick wall, then walking off */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-4px] left-0 z-10 transition-transform duration-150 ease-out"
        style={{
          transform: `translate3d(${Math.round(builderX + (cheering || walkingOff ? 6 : -14))}px, 0, 0)`,
        }}
      >
        <span className={`flex items-end gap-1 ${walkingOff ? 'builder-walk-off' : ''}`}>
          <CarrierBuilder cheering={cheering} walkingOff={walkingOff} />
          <MasonBuilder cheering={cheering} walkingOff={walkingOff} />
        </span>
      </span>

      {/* Subtle hairline drafting baseline underneath while building */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[3px] left-0 h-[1px] bg-[var(--rule-bronze)] transition-all duration-300 ease-out ${
          walkingOff ? 'opacity-0' : 'opacity-45'
        }`}
        style={{ width: `${Math.max(20, Math.round(builderX))}px` }}
      />
    </span>
  );
}
