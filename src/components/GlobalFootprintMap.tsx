import { useEffect, useMemo, useState } from 'react';
import {
  WORLD_DOTS,
  WORLD_DOT_MAP_HEIGHT,
  WORLD_DOT_MAP_WIDTH,
} from '../data/worldDots';
import type { UseCaseProgram } from '../data/portfolioData';

type LocationCategory = 'current' | 'work' | 'engagement';

interface FootprintPlace {
  id: string;
  name: string;
  category: LocationCategory;
  categoryLabel: string;
}

const PLACES: FootprintPlace[] = [
  // Current Base
  { id: '616', name: 'Poland', category: 'current', categoryLabel: 'Warsaw · Current Base' },
  // Prior Work
  { id: '440', name: 'Lithuania', category: 'work', categoryLabel: 'Work' },
  { id: '356', name: 'India', category: 'work', categoryLabel: 'Work' },
  { id: '414', name: 'Kuwait', category: 'work', categoryLabel: 'Work' },
  // Client Immersion Visits
  { id: '840', name: 'US', category: 'engagement', categoryLabel: 'Client Immersion Visit' },
  { id: '372', name: 'Ireland', category: 'engagement', categoryLabel: 'Client Immersion Visit' },
  { id: '528', name: 'Netherlands', category: 'engagement', categoryLabel: 'Client Immersion Visit' },
  { id: '250', name: 'France', category: 'engagement', categoryLabel: 'Client Immersion Visit' },
  { id: '203', name: 'Czech', category: 'engagement', categoryLabel: 'Client Immersion Visit' },
  { id: '233', name: 'Estonia', category: 'engagement', categoryLabel: 'Client Immersion Visit' },
  { id: '428', name: 'Latvia', category: 'engagement', categoryLabel: 'Client Immersion Visit' },
  { id: '246', name: 'Finland', category: 'engagement', categoryLabel: 'Client Immersion Visit' },
  { id: '764', name: 'Thailand', category: 'engagement', categoryLabel: 'Client Immersion Visit' },
  { id: '392', name: 'Japan', category: 'engagement', categoryLabel: 'Client Immersion Visit' },
];

const PLACE_BY_ID = new Map(PLACES.map((p) => [p.id, p]));
const CURRENT_PLACE = PLACES.find((p) => p.category === 'current') ?? PLACES[0];
const WORK_PLACES = PLACES.filter((p) => p.category === 'work');
const ENGAGEMENT_PLACES = PLACES.filter((p) => p.category === 'engagement');

function formatWarsawClock(): string {
  try {
    const now = new Date();
    const time = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Warsaw',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(now);
    const zonePart = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Warsaw',
      timeZoneName: 'short',
    })
      .formatToParts(now)
      .find((part) => part.type === 'timeZoneName')?.value;
    const zone = zonePart === 'GMT+1' ? 'CET' : zonePart === 'GMT+2' ? 'CEST' : zonePart ?? 'CET';
    return `${time} ${zone}`;
  } catch {
    return '';
  }
}

interface GlobalFootprintMapProps {
  dark?: boolean;
  motionEnabled?: boolean;
  highlightedCountryNames?: string[];
  highlightedCaseLabel?: string;
  useCases?: UseCaseProgram[];
  onSelectUseCase?: (caseId: string) => void;
}

export function GlobalFootprintMap({
  dark = false,
  motionEnabled = true,
  highlightedCountryNames = [],
  highlightedCaseLabel,
  useCases = [],
  onSelectUseCase,
}: GlobalFootprintMapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [warsawTime, setWarsawTime] = useState<string>(() => formatWarsawClock());

  const selectedId = hoveredId ?? pinnedId;

  useEffect(() => {
    const tick = () => setWarsawTime(formatWarsawClock());
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const { baseDots, featuredDots, polandCenter } = useMemo(() => {
    const base: Array<{ x: number; y: number }> = [];
    const featured: Array<{ x: number; y: number; id: string }> = [];
    let plSumX = 0;
    let plSumY = 0;
    let plCount = 0;

    for (const dot of WORLD_DOTS) {
      if (dot.length === 3 && dot[2]) {
        featured.push({ x: dot[0], y: dot[1], id: dot[2] });
        if (dot[2] === '616') {
          plSumX += dot[0];
          plSumY += dot[1];
          plCount += 1;
        }
      } else {
        base.push({ x: dot[0], y: dot[1] });
      }
    }

    const center =
      plCount > 0 ? { x: plSumX / plCount, y: plSumY / plCount } : { x: 415, y: 84 };

    return { baseDots: base, featuredDots: featured, polandCenter: center };
  }, []);

  const highlightedIds = useMemo(() => {
    const lower = new Set(highlightedCountryNames.map((n) => n.trim().toLowerCase()));
    const ids = new Set<string>();
    for (const place of PLACES) {
      if (lower.has(place.name.toLowerCase())) {
        ids.add(place.id);
      }
    }
    return ids;
  }, [highlightedCountryNames]);

  const activePlace = selectedId ? PLACE_BY_ID.get(selectedId) ?? null : null;

  const matchingUseCases = useMemo(() => {
    if (!activePlace || useCases.length === 0) return [];
    const needle = activePlace.name.toLowerCase();
    return useCases.filter((u) => u.location.toLowerCase().includes(needle));
  }, [activePlace, useCases]);

  const setSelectedId = (val: string | null) => setHoveredId(val);
  const togglePin = (id: string) => setPinnedId((prev) => (prev === id ? null : id));

  const palette = dark
    ? {
        land: '#323A46',
        current: '#E8C574', // Luminous antique gold
        work: '#6B94BF',    // Executive slate-blue
        engagement: '#C48A64', // Muted bronze
        pinContrast: '#0c111b',
        calloutText: '#F3F4F6',
        calloutMuted: '#A7B1C2',
      }
    : {
        land: '#D6CFC3',
        current: '#B48832', // Rich antique bronze-gold (high contrast on alabaster)
        work: '#1B365D',    // Deep executive navy
        engagement: '#A67248', // Warm bronze
        pinContrast: '#f9f8f5',
        calloutText: '#141923',
        calloutMuted: '#5C6676',
      };

  const getColor = (category: LocationCategory) => {
    if (category === 'current') return palette.current;
    if (category === 'work') return palette.work;
    return palette.engagement;
  };

  return (
    <div className="space-y-4">
      <div className="border-y border-[var(--border)] py-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
              Global Footprint
            </p>
            {!activePlace && highlightedCaseLabel && highlightedIds.size > 0 && (
              <span className="font-mono-tabular text-[11px] text-[var(--accent)]">
                · Highlighting {highlightedCaseLabel}
              </span>
            )}
          </div>
          <p className="font-mono-tabular min-h-[16px] text-[11px] text-[var(--ink)]">
            {activePlace ? (
              <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span>
                  <span className="font-semibold">{activePlace.name}</span>
                  <span className="text-[var(--ink-muted)]"> — {activePlace.categoryLabel}</span>
                </span>
                {pinnedId === activePlace.id && (
                  <button
                    type="button"
                    onClick={() => {
                      setPinnedId(null);
                      setHoveredId(null);
                    }}
                    className="cursor-pointer border-b border-[var(--border-strong)] text-[10.5px] text-[var(--ink-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    Clear
                  </button>
                )}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="inline-flex h-2.5 w-2.5 items-center justify-center rounded-full border"
                  style={{ borderColor: palette.current }}
                  aria-hidden="true"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: palette.current }}
                  />
                </span>
                <span className="font-semibold" style={{ color: palette.current }}>
                  Current Base
                </span>
                <span className="text-[var(--ink)]">Warsaw, Poland</span>
                {warsawTime && (
                  <span className="text-[var(--ink-muted)]">· {warsawTime}</span>
                )}
              </span>
            )}
          </p>
        </div>

        <svg
          viewBox={`0 0 ${WORLD_DOT_MAP_WIDTH} ${WORLD_DOT_MAP_HEIGHT}`}
          role="img"
          aria-label="Dotted-matrix world map showing Current Base in Warsaw, Poland, prior Work (Lithuania, India, Kuwait), and Client Immersion Visits (US, Ireland, Netherlands, France, Czech, Estonia, Latvia, Finland, Thailand, Japan)"
          className="h-auto w-full select-none"
        >
          <defs>
            <radialGradient id="poland-base-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={palette.current} stopOpacity={dark ? 0.42 : 0.36} />
              <stop offset="55%" stopColor={palette.current} stopOpacity={dark ? 0.14 : 0.12} />
              <stop offset="100%" stopColor={palette.current} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Quiet architectural base continent matrix */}
          <g fill={palette.land}>
            {baseDots.map((dot, idx) => (
              <circle key={idx} cx={dot.x} cy={dot.y} r={1.4} />
            ))}
          </g>

          {/* Soft ambient halo anchoring Poland (Current Base) */}
          <circle
            cx={polandCenter.x}
            cy={polandCenter.y}
            r={28}
            fill="url(#poland-base-halo)"
            className="pointer-events-none"
            opacity={selectedId && selectedId !== '616' ? 0.35 : 1}
          />

          {/* Featured country dot clusters */}
          <g>
            {featuredDots.map((dot, idx) => {
              const place = PLACE_BY_ID.get(dot.id);
              if (!place) return null;
              const isSelected = selectedId === dot.id;
              const isCurrent = place.category === 'current';
              const isCaseHighlighted = !selectedId && highlightedIds.has(dot.id);
              const isDimmed = Boolean(selectedId && !isSelected);

              return (
                <circle
                  key={`${dot.id}-${idx}`}
                  cx={dot.x}
                  cy={dot.y}
                  r={
                    isSelected
                      ? 3.0
                      : isCurrent
                        ? 2.65
                        : isCaseHighlighted
                          ? 2.55
                          : place.category === 'work'
                            ? 2.0
                            : 1.9
                  }
                  fill={isCaseHighlighted && !isCurrent ? palette.current : getColor(place.category)}
                  opacity={isDimmed ? 0.25 : 1}
                  onMouseEnter={() => setSelectedId(place.id)}
                  onMouseLeave={() => setSelectedId(null)}
                  onClick={() => togglePin(dot.id)}
                  className="cursor-pointer transition-opacity duration-200"
                />
              );
            })}
          </g>

          {/* Promoted beacon ring + solid pin + hairline editorial callout for Poland */}
          <g
            className="cursor-pointer"
            opacity={selectedId && selectedId !== '616' ? 0.4 : 1}
            onMouseEnter={() => setSelectedId('616')}
            onMouseLeave={() => setSelectedId(null)}
            onClick={() => togglePin('616')}
          >
            {/* Outer target ring */}
            <circle
              cx={polandCenter.x}
              cy={polandCenter.y}
              r={10.5}
              fill="none"
              stroke={palette.current}
              strokeWidth={1.35}
              opacity={0.95}
            />

            {/* Animated pulse ring */}
            {motionEnabled && (
              <circle
                cx={polandCenter.x}
                cy={polandCenter.y}
                r={10.5}
                fill="none"
                stroke={palette.current}
                strokeWidth={1.05}
                opacity={0.65}
              >
                <animate
                  attributeName="r"
                  values="10.5;24"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0.65;0"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
              </circle>
            )}

            {/* Central crisp pin marking Warsaw, Poland */}
            <circle
              cx={polandCenter.x}
              cy={polandCenter.y}
              r={3.5}
              fill={palette.current}
              stroke={palette.pinContrast}
              strokeWidth={1.1}
            />

            {/* Architectural hairline leader into open space above Europe */}
            <line
              x1={polandCenter.x}
              y1={polandCenter.y - 10.5}
              x2={polandCenter.x}
              y2={13}
              stroke={palette.pinContrast}
              strokeWidth={2.4}
              opacity={0.65}
            />
            <line
              x1={polandCenter.x}
              y1={polandCenter.y - 10.5}
              x2={polandCenter.x}
              y2={13}
              stroke={palette.current}
              strokeWidth={0.95}
              strokeDasharray="2.5 2"
            />
            <line
              x1={polandCenter.x}
              y1={13}
              x2={polandCenter.x + 12}
              y2={13}
              stroke={palette.current}
              strokeWidth={0.95}
            />
            <circle cx={polandCenter.x + 12} cy={13} r={1.6} fill={palette.current} />

            {/* Crisp editorial callout label */}
            <text
              x={polandCenter.x + 17}
              y={11.5}
              fill={palette.current}
              fontSize="8.8"
              fontWeight="700"
              letterSpacing="0.11em"
              fontFamily="'IBM Plex Mono', ui-monospace, monospace"
            >
              POLAND · CURRENT BASE
            </text>
            <text
              x={polandCenter.x + 17}
              y={21.5}
              fill={palette.calloutMuted}
              fontSize="7.6"
              letterSpacing="0.06em"
              fontFamily="'IBM Plex Mono', ui-monospace, monospace"
            >
              Warsaw · Primary Work
            </text>
          </g>
        </svg>

        {/* Cross-linked Use Cases for selected/pinned country */}
        {activePlace && matchingUseCases.length > 0 && onSelectUseCase && (
          <div className="animate-fade-in mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--border)]/70 pt-3 text-[12px]">
            <span className="font-mono-tabular text-[11px] uppercase tracking-[0.06em] text-[var(--accent)]">
              Programs in {activePlace.name}
            </span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {matchingUseCases.map((prog) => (
                <button
                  key={prog.id}
                  type="button"
                  onClick={() => onSelectUseCase(prog.id)}
                  className="cursor-pointer border-b border-[var(--border-strong)] pb-0.5 text-left text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <span className="font-mono-tabular mr-1.5 text-[11px] text-[var(--accent)]">
                    {prog.index}
                  </span>
                  <span>{prog.useCaseLabel}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Clean 3-column color-coded interactive legend */}
        <div className="mt-4 grid grid-cols-1 gap-5 border-t border-[var(--border)] pt-4 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-3">
            <p className="flex items-center gap-2 text-[11px] font-medium" style={{ color: palette.current }}>
              <span
                className="inline-flex h-3 w-3 items-center justify-center rounded-full border"
                style={{ borderColor: palette.current }}
                aria-hidden="true"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: palette.current }}
                />
              </span>
              <span>Current Base</span>
            </p>
            <div className="mt-1.5 flex flex-wrap gap-x-3.5 gap-y-1 text-[13px]">
              <button
                type="button"
                onMouseEnter={() => setSelectedId(CURRENT_PLACE.id)}
                onMouseLeave={() => setSelectedId(null)}
                onClick={() => togglePin(CURRENT_PLACE.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 border-b pb-0.5 font-semibold transition-colors ${
                  selectedId === CURRENT_PLACE.id
                    ? 'border-[var(--accent)] text-[var(--ink)]'
                    : 'border-transparent text-[var(--ink)] hover:border-[var(--accent)]'
                }`}
              >
                <span>Poland</span>
                <span className="font-mono-tabular text-[11px] font-normal text-[var(--ink-muted)]">
                  (Warsaw)
                </span>
              </button>
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="flex items-center gap-2 text-[11px] font-medium text-[var(--ink-muted)]">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.work }}
                aria-hidden="true"
              />
              <span>Prior Work</span>
            </p>
            <div className="mt-1.5 flex flex-wrap gap-x-3.5 gap-y-1.5 text-[12.5px]">
              {WORK_PLACES.map((place) => {
                const isSelected = selectedId === place.id;
                return (
                  <button
                    key={place.id}
                    type="button"
                    onMouseEnter={() => setSelectedId(place.id)}
                    onMouseLeave={() => setSelectedId(null)}
                    onClick={() => togglePin(place.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 border-b pb-0.5 transition-colors ${
                      isSelected
                        ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                        : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{ backgroundColor: palette.work }}
                      aria-hidden="true"
                    />
                    <span>{place.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-6">
            <p className="flex items-center gap-2 text-[11px] font-medium text-[var(--ink-muted)]">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.engagement }}
                aria-hidden="true"
              />
              <span>Client Immersion Visits</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1.5 text-[12.5px]">
              {ENGAGEMENT_PLACES.map((place) => {
                const isSelected = selectedId === place.id;
                return (
                  <button
                    key={place.id}
                    type="button"
                    onMouseEnter={() => setSelectedId(place.id)}
                    onMouseLeave={() => setSelectedId(null)}
                    onClick={() => togglePin(place.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 border-b pb-0.5 transition-colors ${
                      isSelected
                        ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                        : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span
                      className="inline-block h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: palette.engagement }}
                      aria-hidden="true"
                    />
                    <span>{place.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
