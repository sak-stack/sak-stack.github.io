import { useEffect, useMemo, useRef, useState } from 'react';

interface RollingNumberProps {
  /** Formatted string (e.g., "~$3B", "~$600M", "~25 yrs") or raw numeric value */
  value: string | number;
  enabled?: boolean;
  durationMs?: number;
  className?: string;
}

interface ParsedMetric {
  prefix: string;
  target: number;
  decimals: number;
  suffix: string;
}

function parseMetricValue(input: string | number): ParsedMetric | null {
  const raw = String(input).trim();
  const match = raw.match(/^([^0-9-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const numStr = match[2];
  const target = Number(numStr);
  if (!Number.isFinite(target)) return null;
  const decIdx = numStr.indexOf('.');
  const decimals = decIdx >= 0 ? numStr.length - decIdx - 1 : 0;
  return {
    prefix: match[1],
    target,
    decimals,
    suffix: match[3],
  };
}

export function RollingNumber({
  value,
  enabled = true,
  durationMs = 1150,
  className = '',
}: RollingNumberProps) {
  const rawText = String(value);
  const parsed = useMemo(() => parseMetricValue(value), [value]);
  const ref = useRef<HTMLSpanElement | null>(null);
  const [started, setStarted] = useState(false);
  const [display, setDisplay] = useState<string>(() =>
    enabled && parsed ? `${parsed.prefix}${(0).toFixed(parsed.decimals)}${parsed.suffix}` : rawText
  );

  const shouldAnimate = useMemo(() => {
    if (!enabled || !parsed) return false;
    if (typeof window === 'undefined') return false;
    return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  }, [enabled, parsed]);

  useEffect(() => {
    if (!shouldAnimate) {
      setDisplay(rawText);
      return;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setStarted(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldAnimate, rawText]);

  useEffect(() => {
    if (!shouldAnimate || !parsed || !started) return;

    let rafId = 0;
    const startAt = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startAt;
      const progress = Math.min(1, elapsed / durationMs);
      // Smooth cubic ease-out so the final digit settles with poise
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = parsed.target * eased;
      const formatted =
        parsed.decimals > 0
          ? current.toFixed(parsed.decimals)
          : String(Math.round(current));

      setDisplay(`${parsed.prefix}${formatted}${parsed.suffix}`);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setDisplay(rawText);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [shouldAnimate, parsed, started, durationMs, rawText]);

  return (
    <span ref={ref} aria-label={rawText} className={`tabular-nums ${className}`}>
      <span aria-hidden="true">{shouldAnimate ? display : rawText}</span>
    </span>
  );
}
