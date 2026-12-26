import { useState, useRef, useEffect, type PointerEvent } from 'react';
import { Pause, Play } from 'lucide-react';
import type { DomainItem } from '../data/portfolioData';
import { SpotlightCard } from './SpotlightCard';

interface OrbitalShowcaseProps {
  initials: string;
  avatarUrl?: string;
  brandName?: string;
  domains: DomainItem[];
}

export function OrbitalShowcase({
  initials,
  avatarUrl,
  brandName = 'Profile',
  domains,
}: OrbitalShowcaseProps) {
  const [activeId, setActiveId] = useState<string>(domains[0]?.id ?? '');
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [autoCycle, setAutoCycle] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl]);

  const visibleDomains = domains.slice(0, 6);
  const activeDomain = visibleDomains.find((d) => d.id === activeId) ?? visibleDomains[0];

  useEffect(() => {
    if (!autoCycle || hovered || visibleDomains.length <= 1) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const timer = window.setInterval(() => {
      setActiveId((prev) => {
        const idx = visibleDomains.findIndex((d) => d.id === prev);
        const nextIdx = idx === -1 ? 0 : (idx + 1) % visibleDomains.length;
        return visibleDomains[nextIdx].id;
      });
    }, 4400);

    return () => window.clearInterval(timer);
  }, [autoCycle, hovered, visibleDomains]);

  if (!activeDomain) return null;

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: relY * -9, y: relX * 11 });
  };

  const handlePointerLeave = () => {
    setTilt({ x: 0, y: 0 });
    setHovered(false);
  };

  // Balanced 360° orbit positions so labels never collide or clip
  const nodePositions = [
    { x: 50, y: 7 },
    { x: 90, y: 29 },
    { x: 90, y: 71 },
    { x: 50, y: 93 },
    { x: 10, y: 71 },
    { x: 10, y: 29 },
  ];

  const accentVars = ['var(--accent)', 'var(--accent-2)', 'var(--accent-3)'];

  return (
    <div
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={handlePointerLeave}
      className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12"
    >
      {/* Left: 3D-tilting Interactive Orbital Constellation */}
      <div className="flex flex-col items-center justify-center gap-5 lg:col-span-6">
        <div
          ref={containerRef}
          onPointerMove={handlePointerMove}
          style={{ perspective: '1100px' }}
          className="relative aspect-square w-full max-w-[460px]"
        >
          <div
            style={{
              transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
              transformStyle: 'preserve-3d',
            }}
            className="relative h-full w-full"
          >
            {/* Multi-layer luminous rotating SVG geometry */}
            <svg
              viewBox="0 0 400 400"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="orbital-prism-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--accent)" />
                  <stop offset="50%" stopColor="var(--accent-2)" />
                  <stop offset="100%" stopColor="var(--accent-3)" />
                </linearGradient>
              </defs>

              {/* Soft ambient radial aura behind core */}
              <circle cx="200" cy="200" r="108" fill="var(--accent-soft)" opacity="0.55" />

              {/* Outer dashed rotating ring */}
              <g className="animate-orbit-slow" style={{ transformOrigin: '200px 200px' }}>
                <circle
                  cx="200"
                  cy="200"
                  r="172"
                  fill="none"
                  stroke="url(#orbital-prism-grad)"
                  strokeWidth="1.2"
                  strokeDasharray="4 8"
                  opacity="0.72"
                />
                <circle cx="200" cy="28" r="3.6" fill="var(--accent-2)" opacity="0.9" />
                <circle cx="372" cy="200" r="2.8" fill="var(--accent-3)" opacity="0.85" />
                <circle cx="28" cy="200" r="2.8" fill="var(--accent)" opacity="0.85" />
              </g>

              {/* Counter-rotating inner elliptical orbit */}
              <g className="animate-orbit-reverse" style={{ transformOrigin: '200px 200px' }}>
                <ellipse
                  cx="200"
                  cy="200"
                  rx="132"
                  ry="88"
                  fill="none"
                  stroke="url(#orbital-prism-grad)"
                  strokeWidth="1"
                  opacity="0.45"
                />
                <circle cx="332" cy="200" r="3" fill="var(--accent-3)" opacity="0.9" />
              </g>

              <circle
                cx="200"
                cy="200"
                r="116"
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="0.9"
                opacity="0.7"
              />

              {/* Energy conduit spokes from center to nodes */}
              {visibleDomains.map((domain, idx) => {
                const pos = nodePositions[idx];
                const isSelected = domain.id === activeDomain.id;
                const strokeColor = accentVars[idx % accentVars.length];
                return (
                  <g key={domain.id}>
                    <line
                      x1="200"
                      y1="200"
                      x2={pos.x * 4}
                      y2={pos.y * 4}
                      stroke={isSelected ? strokeColor : 'var(--border-strong)'}
                      strokeWidth={isSelected ? 2 : 0.85}
                      opacity={isSelected ? 0.92 : 0.4}
                      style={{ transition: 'stroke 200ms ease, opacity 200ms ease' }}
                    />
                    {isSelected && (
                      <line
                        x1="200"
                        y1="200"
                        x2={pos.x * 4}
                        y2={pos.y * 4}
                        stroke="var(--accent-2)"
                        strokeWidth="1.2"
                        strokeDasharray="4 10"
                        className="animate-dash-flow"
                        opacity="0.7"
                      />
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Pulsing concentric aura rings behind core */}
            <div
              aria-hidden="true"
              className="animate-pulse-ring pointer-events-none absolute left-1/2 top-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border"
              style={{ borderColor: 'var(--accent)' }}
            />
            <div
              aria-hidden="true"
              className="animate-pulse-ring pointer-events-none absolute left-1/2 top-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border"
              style={{ borderColor: 'var(--accent-2)', animationDelay: '1.6s' }}
            />

            {/* Centerpiece floating chromatic glass core */}
            <div className="animate-float-gentle prism-frame absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-36 sm:w-36">
              <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-full bg-[var(--surface-solid)]/92 text-center backdrop-blur-xl">
                {avatarUrl && !imgFailed ? (
                  <>
                    <img
                      src={avatarUrl}
                      alt={brandName}
                      onError={() => setImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-1.5 rounded-full bg-black/55 px-2 py-0.5 font-mono-tabular text-[10px] font-medium text-white backdrop-blur-sm">
                      {activeDomain.index} / 0{visibleDomains.length}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-prism font-display text-4xl font-semibold italic tracking-wide">
                      {initials}
                    </span>
                    <span className="mt-1 font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                      {activeDomain.index} / 0{visibleDomains.length}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* 6 Interactive Orbiting Capability Nodes */}
            {visibleDomains.map((domain, idx) => {
              const pos = nodePositions[idx];
              const isSelected = domain.id === activeDomain.id;
              return (
                <button
                  key={domain.id}
                  type="button"
                  onClick={() => {
                    setActiveId(domain.id);
                    setAutoCycle(false);
                  }}
                  aria-pressed={isSelected}
                  style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`absolute cursor-pointer rounded-full px-3.5 py-2 text-[12px] font-medium whitespace-nowrap transition-all duration-200 ${
                    isSelected
                      ? 'prism-btn scale-105'
                      : 'glass-plane-quiet text-[var(--ink)] hover:scale-105 hover:border-[var(--accent)] hover:text-[var(--accent)]'
                  }`}
                >
                  {domain.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Subtle Auto-Orbit Toggle */}
        <button
          type="button"
          onClick={() => setAutoCycle((prev) => !prev)}
          className="no-print glass-plane-quiet inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--ink)]"
        >
          {autoCycle ? (
            <>
              <Pause className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
              <span>{hovered ? 'Paused on hover' : 'Auto-orbit active'}</span>
            </>
          ) : (
            <>
              <Play className="h-3 w-3" aria-hidden="true" />
              <span>Resume auto-orbit</span>
            </>
          )}
        </button>
      </div>

      {/* Right: Live Floating Domain Dossier Plate */}
      <div className="lg:col-span-6">
        <div className="prism-frame">
          <SpotlightCard
            key={activeDomain.id}
            className="animate-fade-in rounded-[1.5rem] bg-[var(--surface)] p-7 md:p-10"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
              <span className="font-mono-tabular text-[12px] font-medium text-[var(--accent)]">
                Pillar {activeDomain.index}
              </span>
              <span className="text-[12px] font-medium text-[var(--ink-muted)]">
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
                  <span
                    className="font-mono-tabular text-[11px] font-semibold"
                    style={{ color: accentVars[idx % accentVars.length] }}
                  >
                    0{idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
}
