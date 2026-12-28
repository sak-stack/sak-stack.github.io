import { useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection } from 'geojson';
import worldAtlas from 'world-atlas/countries-110m.json';

type LocationCategory = 'current' | 'work' | 'travel';

interface FootprintPlace {
  id: string;
  name: string;
  category: LocationCategory;
  categoryLabel: string;
}

const PLACES: FootprintPlace[] = [
  // Work
  { id: '616', name: 'Poland', category: 'current', categoryLabel: 'Work · Current' },
  { id: '440', name: 'Lithuania', category: 'work', categoryLabel: 'Work' },
  { id: '356', name: 'India', category: 'work', categoryLabel: 'Work' },
  { id: '414', name: 'Kuwait', category: 'work', categoryLabel: 'Work' },
  // Business Travels
  { id: '840', name: 'US', category: 'travel', categoryLabel: 'Business Travel' },
  { id: '372', name: 'Ireland', category: 'travel', categoryLabel: 'Business Travel' },
  { id: '392', name: 'Japan', category: 'travel', categoryLabel: 'Business Travel' },
  { id: '250', name: 'France', category: 'travel', categoryLabel: 'Business Travel' },
  { id: '764', name: 'Thailand', category: 'travel', categoryLabel: 'Business Travel' },
];

const PLACE_BY_ID = new Map(PLACES.map((p) => [p.id, p]));
const WORK_PLACES = PLACES.filter((p) => p.category === 'current' || p.category === 'work');
const TRAVEL_PLACES = PLACES.filter((p) => p.category === 'travel');

const MAP_WIDTH = 760;
const MAP_HEIGHT = 365;

interface GlobalFootprintMapProps {
  dark?: boolean;
  motionEnabled?: boolean;
}

export function GlobalFootprintMap({ dark = false }: GlobalFootprintMapProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const countryPaths = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const fc = feature(topo, topo.objects.countries) as unknown as FeatureCollection;
    const filtered: FeatureCollection = {
      type: 'FeatureCollection',
      // Exclude Antarctica (010) for balanced executive world framing
      features: fc.features.filter((f) => String(f.id) !== '010'),
    };

    const projection = geoNaturalEarth1().fitExtent(
      [
        [8, 8],
        [MAP_WIDTH - 8, MAP_HEIGHT - 8],
      ],
      filtered
    );
    const pathGen = geoPath(projection);

    return filtered.features.map((f, idx) => {
      const isoId = f.id != null ? String(f.id) : '';
      return {
        id: isoId,
        key: isoId || `territory-${idx}`,
        d: pathGen(f) ?? '',
      };
    });
  }, []);

  const activePlace = selectedId ? PLACE_BY_ID.get(selectedId) ?? null : null;

  // Distinct color coding: Poland (current) glows softly in emerald-teal, clearly set apart from Work (navy/blue) & Business Travels (bronze)
  const palette = dark
    ? {
        land: '#232830',
        stroke: '#323A46',
        current: '#14B8A6',
        currentGlow: '#5EEAD4',
        work: '#5E8AB4',
        travel: '#C98A63',
      }
    : {
        land: '#EAE6DF',
        stroke: '#D7D1C7',
        current: '#0D9488',
        currentGlow: '#14B8A6',
        work: '#2E5B88',
        travel: '#B57B4A',
      };

  const getFill = (id: string) => {
    const place = PLACE_BY_ID.get(id);
    if (!place) return palette.land;
    if (place.category === 'current') return palette.current;
    if (place.category === 'work') return palette.work;
    return palette.travel;
  };

  const polandPath = countryPaths.find((p) => p.id === '616');

  return (
    <div className="space-y-4">
      <div className="border-y border-[var(--border)] py-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
            Global Work &amp; Travel Footprint
          </p>
          <p className="font-mono-tabular min-h-[16px] text-[11px] text-[var(--ink)]">
            {activePlace ? (
              <span>
                <span className="font-semibold">
                  {activePlace.category === 'current'
                    ? `${activePlace.name} (current)`
                    : activePlace.name}
                </span>
                <span className="text-[var(--ink-muted)]"> — {activePlace.categoryLabel}</span>
              </span>
            ) : (
              <span className="text-[var(--ink-muted)]">Hover or select a country</span>
            )}
          </p>
        </div>

        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          role="img"
          aria-label="World map showing work (Poland current highlighted with glow, Lithuania, India, Kuwait) and business travels (US, Ireland, Japan, France, Thailand)"
          className="h-auto w-full select-none"
        >
          <defs>
            <filter id="poland-glow" x="-120%" y="-120%" width="340%" height="340%">
              <feGaussianBlur stdDeviation="5" result="blurWide" />
              <feGaussianBlur stdDeviation="2" result="blurTight" />
              <feMerge>
                <feMergeNode in="blurWide" />
                <feMergeNode in="blurTight" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <g>
            {countryPaths.map(({ id, key, d }) => {
              if (id === '616') return null; // Rendered on top so its steady glow is unclipped
              const place = id ? PLACE_BY_ID.get(id) : undefined;
              const isSelected = Boolean(id && selectedId === id);
              const isDimmed = Boolean(selectedId && place && !isSelected);
              const isSmallWork = id === '414' || id === '440';

              return (
                <path
                  key={key}
                  d={d}
                  fill={getFill(id)}
                  stroke={
                    isSelected
                      ? 'var(--ink)'
                      : isSmallWork
                        ? palette.work
                        : palette.stroke
                  }
                  strokeWidth={isSelected ? 1.1 : isSmallWork ? 1.0 : place ? 0.65 : 0.45}
                  opacity={isDimmed ? 0.42 : 1}
                  onMouseEnter={place ? () => setSelectedId(id) : undefined}
                  onMouseLeave={place ? () => setSelectedId(null) : undefined}
                  onClick={
                    place
                      ? () => setSelectedId((prev) => (prev === id ? null : id))
                      : undefined
                  }
                  className={
                    place
                      ? 'cursor-pointer transition-opacity duration-200'
                      : 'transition-opacity duration-200'
                  }
                />
              );
            })}

            {/* Poland (current) rendered flat in place with a soft steady emerald-teal glow */}
            {polandPath && (
              <path
                d={polandPath.d}
                fill={palette.current}
                stroke={selectedId === '616' ? 'var(--ink)' : palette.currentGlow}
                strokeWidth={selectedId === '616' ? 1.4 : 1.2}
                filter="url(#poland-glow)"
                opacity={selectedId && selectedId !== '616' ? 0.55 : 1}
                onMouseEnter={() => setSelectedId('616')}
                onMouseLeave={() => setSelectedId(null)}
                onClick={() => setSelectedId((prev) => (prev === '616' ? null : '616'))}
                className="cursor-pointer transition-opacity duration-200"
              />
            )}
          </g>
        </svg>

        {/* Clean 2-column color-coded interactive legend */}
        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[var(--border)] pt-4 sm:grid-cols-2">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-medium text-[var(--ink-muted)]">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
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
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: isCurrent ? palette.currentGlow : palette.work,
                        boxShadow: isCurrent ? `0 0 8px ${palette.currentGlow}` : undefined,
                      }}
                      aria-hidden="true"
                    />
                    <span>{isCurrent ? `${place.name} (current)` : place.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="flex items-center gap-2 text-[11px] font-medium text-[var(--ink-muted)]">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: palette.travel }}
                aria-hidden="true"
              />
              <span>Business Travels</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1.5 text-[12.5px]">
              {TRAVEL_PLACES.map((place) => {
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
                      style={{ backgroundColor: palette.travel }}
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
