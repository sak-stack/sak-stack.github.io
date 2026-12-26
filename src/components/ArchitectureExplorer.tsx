import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { ArchitectureLayer } from '../data/portfolioData';

interface ArchitectureExplorerProps {
  layers: ArchitectureLayer[];
  onSelectCase: (caseId: string) => void;
}

export function ArchitectureExplorer({ layers, onSelectCase }: ArchitectureExplorerProps) {
  const [activeId, setActiveId] = useState<string>(layers[0]?.id ?? '');
  const activeLayer =
    layers.find((layer) => layer.id === activeId) ?? layers[0];

  if (!activeLayer) return null;

  // Top-to-bottom isometric plane vertical anchor positions inside SVG viewBox
  const planePositions: Record<string, number> = {
    strategy: 76,
    'ai-data': 152,
    governance: 228,
    cloud: 304,
  };

  return (
    <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
      {/* Left: Interactive Exploded Isometric Architectural Stack */}
      <div className="flex flex-col justify-between border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8 lg:col-span-6">
        <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border)] pb-4">
          <h3 className="font-display text-2xl font-medium text-[var(--ink)]">
            Enterprise Transformation Strata
          </h3>
          <span className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
            Interactive Diagram
          </span>
        </div>

        <div className="relative my-6 flex items-center justify-center">
          <svg
            viewBox="0 0 520 410"
            className="h-auto w-full max-w-[490px] overflow-visible"
            role="img"
            aria-label="Interactive four-layer enterprise architecture stack diagram"
          >
            {/* Quiet architectural vertical guide axes */}
            <g stroke="var(--border)" strokeDasharray="3 5" strokeWidth="1" opacity="0.85">
              <line x1="260" y1="22" x2="260" y2="385" />
              <line x1="76" y1="76" x2="76" y2="304" />
              <line x1="444" y1="76" x2="444" y2="304" />
            </g>

            {/* Render planes from bottom (cloud) to top (strategy) so overlaps stay faithful */}
            {[...layers].reverse().map((layer) => {
              const isActive = layer.id === activeLayer.id;
              const y = planePositions[layer.id];
              const lift = isActive ? -10 : 0;

              return (
                <g
                  key={layer.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect ${layer.title}`}
                  aria-pressed={isActive}
                  onClick={() => setActiveId(layer.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveId(layer.id);
                    }
                  }}
                  style={{
                    transform: `translateY(${lift}px)`,
                    transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
                    cursor: 'pointer',
                  }}
                  className="outline-none"
                >
                  {/* Isometric slab thickness */}
                  <polygon
                    points={`260,${y + 62} 444,${y} 444,${y + 11} 260,${y + 73}`}
                    fill={isActive ? 'var(--accent)' : 'var(--surface-muted)'}
                    stroke={isActive ? 'var(--accent)' : 'var(--border-strong)'}
                    strokeWidth="1"
                    opacity={isActive ? 0.92 : 0.72}
                  />
                  <polygon
                    points={`76,${y} 260,${y + 62} 260,${y + 73} 76,${y + 11}`}
                    fill={isActive ? 'var(--accent-hover)' : 'var(--bg-subtle)'}
                    stroke={isActive ? 'var(--accent)' : 'var(--border-strong)'}
                    strokeWidth="1"
                    opacity={isActive ? 0.92 : 0.72}
                  />

                  {/* Isometric top face */}
                  <polygon
                    points={`260,${y - 62} 444,${y} 260,${y + 62} 76,${y}`}
                    fill={isActive ? 'var(--accent-soft)' : 'var(--surface)'}
                    stroke={isActive ? 'var(--accent)' : 'var(--border-strong)'}
                    strokeWidth={isActive ? 1.8 : 1}
                    style={{
                      transition: 'fill 200ms ease, stroke 200ms ease',
                    }}
                  />

                  {/* Subtle architectural inner grid lines on top plane */}
                  <g
                    stroke={isActive ? 'var(--accent)' : 'var(--border)'}
                    strokeWidth="0.75"
                    opacity={isActive ? 0.55 : 0.65}
                  >
                    <line x1="168" y1={y - 31} x2="352" y2={y + 31} />
                    <line x1="352" y1={y - 31} x2="168" y2={y + 31} />
                    <line x1="214" y1={y - 46.5} x2="398" y2={y + 15.5} />
                    <line x1="122" y1={y - 15.5} x2="306" y2={y + 46.5} />
                  </g>

                  {/* Plane index & title centered */}
                  <text
                    x="260"
                    y={y - 4}
                    textAnchor="middle"
                    fill={isActive ? 'var(--accent)' : 'var(--ink-muted)'}
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '11px',
                      letterSpacing: '0.1em',
                    }}
                  >
                    {layer.index}
                  </text>
                  <text
                    x="260"
                    y={y + 14}
                    textAnchor="middle"
                    fill="var(--ink)"
                    style={{
                      fontFamily: 'var(--font-sans)',
                      fontSize: '13px',
                      fontWeight: isActive ? 600 : 500,
                    }}
                  >
                    {layer.shortTitle}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selector buttons beneath diagram for clear keyboard/touch access */}
        <div
          className="grid grid-cols-2 gap-1.5 bg-[var(--bg-subtle)] p-1.5 sm:grid-cols-4"
          role="tablist"
          aria-label="Architecture layers"
        >
          {layers.map((layer) => {
            const isActive = layer.id === activeLayer.id;
            return (
              <button
                key={layer.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(layer.id)}
                className={`min-h-[40px] cursor-pointer px-2.5 py-2 text-[12px] font-medium whitespace-nowrap truncate transition-colors duration-150 ${
                  isActive
                    ? 'bg-[var(--surface)] text-[var(--accent)] shadow-sm'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {layer.index}. {layer.shortTitle.split(' ')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Active Stratum Specification Dossier */}
      <div className="flex flex-col justify-between border border-[var(--border)] bg-[var(--surface)] p-6 md:p-10 lg:col-span-6">
        <div key={activeLayer.id} className="animate-fade-in">
          <div className="flex items-center gap-3 text-[13px] text-[var(--ink-muted)]">
            <span className="font-mono-tabular text-[var(--accent)]">{activeLayer.index}</span>
            <span aria-hidden="true">/</span>
            <span>{activeLayer.domain}</span>
          </div>

          <h3 className="mt-4 font-display text-[clamp(2rem,3.2vw,2.75rem)] font-medium leading-[1.08] tracking-tight text-[var(--ink)] [text-wrap:balance]">
            {activeLayer.title}
          </h3>

          <p className="mt-5 max-w-[54ch] text-[15px] leading-[1.7] text-[var(--ink-secondary)]">
            {activeLayer.description}
          </p>

          <div className="mt-8 border-t border-[var(--border)] pt-6">
            <h4 className="text-[13px] font-semibold text-[var(--ink)]">
              Core Advisory Deliverables
            </h4>
            <ul className="mt-4 divide-y divide-[var(--border)]/70">
              {activeLayer.deliverables.map((item, idx) => (
                <li
                  key={item}
                  className="flex items-baseline gap-4 py-3 text-[14px] text-[var(--ink-secondary)]"
                >
                  <span className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
                    0{idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6">
          <div className="text-[13px] text-[var(--ink-muted)]">
            <span>Evidence Mandate</span>
            <p className="mt-0.5 font-medium text-[var(--ink)]">{activeLayer.linkedCaseLabel}</p>
          </div>
          <button
            type="button"
            onClick={() => onSelectCase(activeLayer.linkedCaseId)}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 border border-[var(--accent)] px-4 py-2 text-[13px] font-medium text-[var(--accent)] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
          >
            <span>Open Monograph</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
