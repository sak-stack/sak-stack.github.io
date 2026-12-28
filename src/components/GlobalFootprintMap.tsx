import { useEffect, useMemo, useState } from 'react';
import {
  WORLD_DOTS,
  WORLD_DOT_MAP_HEIGHT,
  WORLD_DOT_MAP_WIDTH,
} from '../data/worldDots';

type LocationCategory = 'current' | 'work' | 'engagement';

interface FootprintPlace {
  id: string;
  name: string;
  category: LocationCategory;
  categoryLabel: string;
}

const PLACES: FootprintPlace[] = [
  // Work
  { id: '616', name: 'Poland', category: 'current', categoryLabel: 'Warsaw · Work' },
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
const WORK_PLACES = PLACES.filter((p) => p.category === 'current' || p.category === 'work');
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
}

export function GlobalFootprintMap({
  dark = false,
  motionEnabled = true,
}: GlobalFootprintMapProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [warsawTime, setWarsawTime] = useState<string>(() => formatWarsawClock());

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

  const activePlace = selectedId ? PLACE_BY_ID.get(selectedId) ?? null : null;

  const palette = dark
    ? {
        land: '#323A46',
        current: '#E0BA6F', // Warm antique gold
        work: '#6B94BF',    // Executive slate-blue
        engagement: '#C48A64', // Muted bronze
      }
    : {
        land: '#D6CFC3',
        current: '#C5A059', // Classic antique gold
        work: '#1B365D',    // Deep executive navy
        engagement: '#A67248', // Warm bronze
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
          <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
            Global Footprint
          </p>
          <p className="font-mono-tabular min-h-[16px] text-[11px] text-[var(--ink)]">
            {activePlace ? (
              <span>
                <span className="font-semibold">{activePlace.name}</span>
                <span className="text-[var(--ink-muted)]"> — {activePlace.categoryLabel}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[var(--ink-muted)]">
                <span
                  className="inline-flex h-2.5 w-2.5 items-center justify-center rounded-full border"
                  style={{ borderColor: palette.current }}
                  aria-hidden="true"
                >
                  <span
                    className="h-1 w-1 rounded-full"
                    style={{ backgroundColor: palette.current }}
                  />
                </span>
                <span>Warsaw{warsawTime ? ` · ${warsawTime}` : ''}</span>
              </span>
            )}
          </p>
        </div>

        <svg
          viewBox={`0 0 ${WORLD_DOT_MAP_WIDTH} ${WORLD_DOT_MAP_HEIGHT}`}
          role="img"
          aria-label="Dotted-matrix world map showing Work (Poland marked as home base, Lithuania, India, Kuwait) and Client Immersion Visits (US, Ireland, Netherlands, France, Czech, Estonia, Latvia, Finland, Thailand, Japan)"
          className="h-auto w-full select-none"
        >
          {/* Quiet architectural base continent matrix */}
          <g fill={palette.land}>
            {baseDots.map((dot, idx) => (
              <circle key={idx} cx={dot.x} cy={dot.y} r={1.45} />
            ))}
          </g>

          {/* Featured country dot clusters */}
          <g>
            {featuredDots.map((dot, idx) => {
              const place = PLACE_BY_ID.get(dot.id);
              if (!place) return null;
              const isSelected = selectedId === dot.id;
              const isCurrent = place.category === 'current';
              const isDimmed = Boolean(selectedId && !isSelected);

              return (
                <circle
                  key={`${dot.id}-${idx}`}
                  cx={dot.x}
                  cy={dot.y}
                  r={isSelected ? 2.65 : isCurrent ? 2.3 : place.category === 'work' ? 2.05 : 1.95}
                  fill={getColor(place.category)}
                  opacity={isDimmed ? 0.25 : 1}
                  onMouseEnter={() => setSelectedId(dot.id)}
                  onMouseLeave={() => setSelectedId(null)}
                  onClick={() =>
                    setSelectedId((prev) => (prev === dot.id ? null : dot.id))
                  }
                  className="cursor-pointer transition-opacity duration-200"
                />
              );
            })}
          </g>

          {/* Whisper-thin hairline Home Ring encircling Poland's gold dot cluster */}
          <g
            className="pointer-events-none"
            opacity={selectedId && selectedId !== '616' ? 0.35 : 1}
          >
            <circle
              cx={polandCenter.x}
              cy={polandCenter.y}
              r={10.5}
              fill="none"
              stroke={palette.current}
              strokeWidth={1}
              opacity={0.85}
            />
            {motionEnabled && (
              <circle
                cx={polandCenter.x}
                cy={polandCenter.y}
                r={10.5}
                fill="none"
                stroke={palette.current}
                strokeWidth={0.9}
                opacity={0.45}
              >
                <animate
                  attributeName="r"
                  values="10.5;16.5"
                  dur="3.2s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0.5;0"
                  dur="3.2s"
                  repeatCount="indefinite"
                />
              </circle>
            )}
          </g>
        </svg>

        {/* Clean 2-column color-coded interactive legend */}
        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[var(--border)] pt-4 sm:grid-cols-2">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-medium text-[var(--ink-muted)]">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.work }}
                aria-hidden="true"
              />
              <span>Work</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1.5 text-[12.5px]">
              {WORK_PLACES.map((place) => {
                const isSelected = selectedId === place.id;
                const isCurrent = place.category === 'current';
                return (
                  <button
                    key={place.id}
                    type="button"
                    onMouseEnter={() => setSelectedId(place.id)}
                    onMouseLeave={() => setSelectedId(null)}
                    onClick={() =>
                      setSelectedId((prev) => (prev === place.id ? null : place.id))
                    }
                    className={`inline-flex cursor-pointer items-center gap-1.5 border-b pb-0.5 transition-colors ${
                      isSelected
                        ? 'border-[var(--accent)] font-medium text-[var(--ink)]'
                        : isCurrent
                          ? 'border-transparent font-medium text-[var(--ink)]'
                          : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {isCurrent ? (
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
                    ) : (
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: palette.work }}
                        aria-hidden="true"
                      />
                    )}
                    <span>{place.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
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
                    onClick={() =>
                      setSelectedId((prev) => (prev === place.id ? null : place.id))
                    }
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
