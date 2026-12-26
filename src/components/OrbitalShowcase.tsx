import { useState, useRef, type PointerEvent } from 'react';
import type { DomainItem } from '../data/portfolioData';

interface OrbitalShowcaseProps {
  initials: string;
  domains: DomainItem[];
}

export function OrbitalShowcase({ initials, domains }: OrbitalShowcaseProps) {
  const [activeId, setActiveId] = useState<string>(domains[0]?.id ?? '');
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const activeDomain = domains.find((d) => d.id === activeId) ?? domains[0];
  if (!activeDomain) return null;

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: relY * -6, y: relX * 8 });
  };

  const handlePointerLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  // Fixed balanced positions around a 360° orbit so labels never collide or clip
  const nodePositions = [
    { x: 50, y: 7 },
    { x: 90, y: 29 },
    { x: 90, y: 71 },
    { x: 50, y: 93 },
    { x: 10, y: 71 },
    { x: 10, y: 29 },
  ];

  return (
    <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
      {/* Left: 3D-tilting Interactive Orbital Constellation */}
      <div className="flex items-center justify-center lg:col-span-6">
        <div
          ref={containerRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          style={{
            perspective: '1000px',
          }}
          className="relative aspect-square w-full max-w-[440px]"
        >
          <div
            style={{
              transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
              transformStyle: 'preserve-3d',
            }}
            className="relative h-full w-full"
          >
            {/* Outer delicate rotating hairline rings */}
            <svg
              viewBox="0 0 400 400"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <circle
                cx="200"
                cy="200"
                r="170"
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="0.9"
                strokeDasharray="3 6"
                opacity="0.7"
              />
              <circle
                cx="200"
                cy="200"
                r="118"
                fill="none"
                stroke="var(--border)"
                strokeWidth="1"
              />
              <g className="animate-orbit-slow" style={{ transformOrigin: '200px 200px' }}>
                <circle cx="200" cy="30" r="3" fill="var(--accent)" opacity="0.55" />
                <circle cx="370" cy="200" r="2.2" fill="var(--accent)" opacity="0.38" />
                <circle cx="82" cy="200" r="2.2" fill="var(--accent)" opacity="0.38" />
              </g>
              {/* Connecting lines from center to active node */}
              {domains.slice(0, 6).map((domain, idx) => {
                const pos = nodePositions[idx];
                const isSelected = domain.id === activeDomain.id;
                return (
                  <line
                    key={domain.id}
                    x1="200"
                    y1="200"
                    x2={pos.x * 4}
                    y2={pos.y * 4}
                    stroke={isSelected ? 'var(--accent)' : 'var(--border)'}
                    strokeWidth={isSelected ? 1.4 : 0.8}
                    opacity={isSelected ? 0.9 : 0.55}
                    style={{ transition: 'stroke 180ms ease, opacity 180ms ease' }}
                  />
                );
              })}
            </svg>

            {/* Centerpiece floating glass core */}
            <div className="animate-float-gentle glass-plane absolute left-1/2 top-1/2 flex h-32 w-32 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full text-center sm:h-36 sm:w-36">
              <span className="font-display text-4xl font-semibold italic tracking-wide text-[var(--accent)]">
                {initials}
              </span>
              <span className="mt-1 font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                {activeDomain.index} / 0{domains.length}
              </span>
            </div>

            {/* 6 Interactive Orbiting Capability Nodes */}
            {domains.slice(0, 6).map((domain, idx) => {
              const pos = nodePositions[idx];
              const isSelected = domain.id === activeDomain.id;
              return (
                <button
                  key={domain.id}
                  type="button"
                  onClick={() => setActiveId(domain.id)}
                  aria-pressed={isSelected}
                  style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`absolute cursor-pointer rounded-full px-3.5 py-2 text-[12px] font-medium whitespace-nowrap transition-all duration-200 ${
                    isSelected
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-lg scale-105'
                      : 'glass-plane-quiet text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                  }`}
                >
                  {domain.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Live Floating Domain Dossier Plate */}
      <div className="lg:col-span-6">
        <div
          key={activeDomain.id}
          className="animate-fade-in glass-plane rounded-2xl p-7 md:p-10"
        >
          <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
            <span className="font-mono-tabular text-[12px] text-[var(--accent)]">
              Pillar {activeDomain.index}
            </span>
            <span className="text-[12px] text-[var(--ink-muted)]">
              {activeDomain.shortLabel}
            </span>
          </div>

          <h3 className="mt-5 font-display text-[clamp(1.9rem,3vw,2.5rem)] font-medium leading-[1.1] tracking-tight text-[var(--ink)] [text-wrap:balance]">
            {activeDomain.title}
          </h3>

          <p className="mt-4 text-[15px] leading-[1.7] text-[var(--ink-secondary)]">
            {activeDomain.summary}
          </p>

          <ul className="mt-7 divide-y divide-[var(--border)]/70">
            {activeDomain.highlights.map((item, idx) => (
              <li
                key={item}
                className="flex items-baseline gap-4 py-3 text-[14px] leading-[1.6] text-[var(--ink-secondary)]"
              >
                <span className="font-mono-tabular text-[11px] text-[var(--accent)]">
                  0{idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
