import { useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, LineString } from 'geojson';
import worldAtlas from 'world-atlas/countries-110m.json';

type LocationCategory = 'current' | 'work' | 'travel';

interface FootprintPlace {
  id: string;
  name: string;
  category: LocationCategory;
  categoryLabel: string;
  coords: [number, number]; // [lon, lat]
}

const PLACES: FootprintPlace[] = [
  // Work Locations
  { id: '616', name: 'Poland', category: 'current', categoryLabel: 'Work Location · Now', coords: [21.01, 52.23] },
  { id: '440', name: 'Lithuania', category: 'work', categoryLabel: 'Work Location', coords: [25.28, 54.69] },
  { id: '356', name: 'India', category: 'work', categoryLabel: 'Work Location', coords: [77.59, 12.97] },
  { id: '414', name: 'Kuwait', category: 'work', categoryLabel: 'Work Location', coords: [47.98, 29.37] },
  // Business Travels
  { id: '840', name: 'US', category: 'travel', categoryLabel: 'Business Travel', coords: [-74.0, 40.71] },
  { id: '372', name: 'Ireland', category: 'travel', categoryLabel: 'Business Travel', coords: [-6.26, 53.35] },
  { id: '392', name: 'Japan', category: 'travel', categoryLabel: 'Business Travel', coords: [139.69, 35.68] },
  { id: '250', name: 'France', category: 'travel', categoryLabel: 'Business Travel', coords: [2.35, 48.86] },
  { id: '764', name: 'Thailand', category: 'travel', categoryLabel: 'Business Travel', coords: [100.5, 13.75] },
];

const PLACE_BY_ID = new Map(PLACES.map((p) => [p.id, p]));
const WORK_PLACES = PLACES.filter((p) => p.category === 'current' || p.category === 'work');
const TRAVEL_PLACES = PLACES.filter((p) => p.category === 'travel');
const HOME_COORDS: [number, number] = [21.01, 52.23]; // Warsaw, Poland

const MAP_WIDTH = 760;
const MAP_HEIGHT = 365;

interface GlobalFootprintMapProps {
  dark?: boolean;
  motionEnabled?: boolean;
}

export function GlobalFootprintMap({
  dark = false,
  motionEnabled = true,
}: GlobalFootprintMapProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { countryPaths, pins, routePath } = useMemo(() => {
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

    const paths = filtered.features.map((f, idx) => {
      const isoId = f.id != null ? String(f.id) : '';
      return {
        id: isoId,
        key: isoId || `territory-${idx}`,
        d: pathGen(f) ?? '',
      };
    });

    const pinItems = PLACES.map((place) => {
      const xy = projection(place.coords);
      return xy ? { ...place, x: xy[0], y: xy[1] } : null;
    }).filter((p): p is FootprintPlace & { x: number; y: number } => p !== null);

    let arcPath: string | null = null;
    const activePlace = selectedId ? PLACE_BY_ID.get(selectedId) : null;
    if (activePlace && activePlace.id !== '616') {
      const line: LineString = {
        type: 'LineString',
        coordinates: [HOME_COORDS, activePlace.coords],
      };
      arcPath = pathGen(line);
    }

    return { countryPaths: paths, pins: pinItems, routePath: arcPath };
  }, [selectedId]);

  const activePlace = selectedId ? PLACE_BY_ID.get(selectedId) ?? null : null;

  const palette = dark
    ? {
        land: '#232830',
        stroke: '#323A46',
        current: '#C5A059',
        work: '#5E8AB4',
        travel: '#C98A63',
      }
    : {
        land: '#EAE6DF',
        stroke: '#D7D1C7',
        current: '#1B365D',
        work: '#3E6B99',
        travel: '#B57B4A',
      };

  const getFill = (id: string) => {
    const place = PLACE_BY_ID.get(id);
    if (!place) return palette.land;
    if (place.category === 'current') return palette.current;
    if (place.category === 'work') return palette.work;
    return palette.travel;
  };

  return (
    <div className="space-y-4">
      <div className="border-y border-[var(--border)] py-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
            Global Work &amp; Travel Footprint
          </p>
          <p className="font-mono-tabular text-[11px] text-[var(--ink)] min-h-[16px]">
            {activePlace ? (
              <span>
                <span className="font-semibold">{activePlace.name}</span>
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
          aria-label="World map showing work locations (Poland now, Lithuania, India, Kuwait) and business travels (US, Ireland, Japan, France, Thailand)"
          className="h-auto w-full select-none"
        >
          <g>
            {countryPaths.map(({ id, key, d }) => {
              const place = id ? PLACE_BY_ID.get(id) : undefined;
              const isSelected = Boolean(id && selectedId === id);
              const isDimmed = Boolean(selectedId && place && !isSelected);

              return (
                <path
                  key={key}
                  d={d}
                  fill={getFill(id)}
                  stroke={isSelected ? 'var(--ink)' : palette.stroke}
                  strokeWidth={isSelected ? 1.15 : place ? 0.85 : 0.45}
                  opacity={isDimmed ? 0.45 : 1}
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
                >
                  {place && <title>{`${place.name} — ${place.categoryLabel}`}</title>}
                </path>
              );
            })}
          </g>

          {/* Subtle great-circle dashed route from Poland (Now) on hover/select */}
          {routePath && (
            <path
              d={routePath}
              fill="none"
              stroke="var(--ink)"
              strokeWidth="1.2"
              strokeDasharray="3.5 3.5"
              opacity="0.55"
              className="pointer-events-none"
            />
          )}

          {/* Crisp coordinate pins so smaller countries like Kuwait & Lithuania stay unmistakable */}
          <g className="pointer-events-none">
            {pins.map((pin) => {
              const isCurrent = pin.category === 'current';
              const isSelected = selectedId === pin.id;
              const dotColor =
                pin.category === 'current'
                  ? palette.current
                  : pin.category === 'work'
                    ? palette.work
                    : palette.travel;

              return (
                <g key={pin.id}>
                  {isCurrent && motionEnabled && (
                    <circle
                      cx={pin.x}
                      cy={pin.y}
                      r={9}
                      fill={dotColor}
                      opacity={0.28}
                      className="animate-ping"
                      style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                    />
                  )}
                  <circle
                    cx={pin.x}
                    cy={pin.y}
                    r={isCurrent ? 4.4 : isSelected ? 4.2 : 3.2}
                    fill={dotColor}
                    stroke="var(--bg)"
                    strokeWidth={1.3}
                  />
                </g>
              );
            })}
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
              <span>Work Locations</span>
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
                        : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span
                      className="inline-block h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: isCurrent ? palette.current : palette.work }}
                      aria-hidden="true"
                    />
                    <span>{isCurrent ? `${place.name} (now)` : place.name}</span>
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
