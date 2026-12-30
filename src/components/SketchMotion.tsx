/**
 * Original minimalist stick-line cartoon vignettes & calligraphic ink stroke.
 * Pure smooth-head single-line figures (no hair spikes / no crown) crafted
 * to complement fine alabaster and obsidian executive typography.
 */

const STROKE_BASE = {
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

/** Ambient ultra-subtle floating ink doodles drifting in outer margins */
export function MarginSketchLayer({ enabled }: { enabled: boolean }) {
  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-[0.14] dark:opacity-[0.18]"
    >
      {/* Top-left drifting paper plane */}
      <svg
        viewBox="0 0 120 60"
        fill="none"
        className="sketch-drift-slow absolute left-[3%] top-[22%] hidden w-24 text-[var(--ink)] xl:block"
      >
        <path
          d="M6 48 C 28 16, 62 56, 86 22"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="3 5"
          {...STROKE_BASE}
        />
        <path
          d="M84 22 L112 10 L96 34 L92 25 Z"
          stroke="var(--rule-bronze)"
          strokeWidth="1.4"
          {...STROKE_BASE}
        />
      </svg>

      {/* Mid-right spinning minimalist compass spark */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="sketch-spin-slow absolute right-[3%] top-[44%] hidden w-12 text-[var(--accent)] xl:block"
      >
        <path
          d="M32 8 V56 M8 32 H56 M16 16 L48 48 M48 16 L16 48"
          stroke="currentColor"
          strokeWidth="1.25"
          {...STROKE_BASE}
        />
        <circle cx="32" cy="32" r="5" fill="var(--bg)" stroke="var(--rule-bronze)" strokeWidth="1.3" />
      </svg>

      {/* Lower-left gentle floating idea loop */}
      <svg
        viewBox="0 0 100 80"
        fill="none"
        className="sketch-bob-slow absolute bottom-[18%] left-[2.5%] hidden w-20 text-[var(--ink)] xl:block"
      >
        <path
          d="M14 62 C 18 28, 56 12, 62 34 C 68 54, 38 56, 40 36 C 42 18, 74 14, 88 26"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="4 4"
          {...STROKE_BASE}
        />
      </svg>

      {/* Lower-right floating concentric rings */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="sketch-drift-reverse absolute bottom-[26%] right-[4%] hidden w-14 text-[var(--rule-bronze)] xl:block"
      >
        <circle cx="32" cy="32" r="20" stroke="currentColor" strokeWidth="1.15" strokeDasharray="3 6" />
        <circle cx="32" cy="32" r="8" stroke="var(--ink)" strokeWidth="1.25" />
      </svg>
    </div>
  );
}

/** Tiny smooth-head stick-line cartoon figure walking along the top progress rule or strolling across the header edge */
export function HeaderScrollWalker({
  progress,
  scrolled,
  enabled,
  showIdle = false,
}: {
  progress: number;
  scrolled: boolean;
  enabled: boolean;
  showIdle?: boolean;
}) {
  if (!enabled) return null;

  const walkingFigure = (
    <svg viewBox="-18 0 64 38" fill="none" className="sketch-stride-bob h-7 w-11 overflow-visible text-[var(--ink)]">
      {/* Clean round stick-line head (no crown) */}
      <circle cx="18" cy="10" r="5" stroke="currentColor" strokeWidth="1.5" fill="var(--bg)" />
      <circle cx="19.8" cy="9.5" r="0.85" fill="currentColor" />
      <path d="M18.2 12.2 Q20.4 13.4 21.8 11.9" stroke="currentColor" strokeWidth="1.1" {...STROKE_BASE} />
      {/* Simple stick torso */}
      <path d="M18 15 V26" stroke="currentColor" strokeWidth="1.55" {...STROKE_BASE} />
      {/* Back swinging arm holding small bronze sand pouch */}
      <g className="sketch-arm-back">
        <path d="M18 18.5 L12 22.5" stroke="currentColor" strokeWidth="1.45" {...STROKE_BASE} />
        <path d="M10.5 22 C10.2 24.4 12.4 25.2 13.6 24 C14 22.6 12.2 21.4 10.5 22 Z" stroke="var(--rule-bronze)" strokeWidth="1.1" fill="var(--rule-bronze)" fillOpacity="0.28" />
      </g>
      {/* Front arm tossing sparkling sand backward to draw the trail */}
      <path d="M18 18.5 L13.5 19.5 L8.5 18" stroke="currentColor" strokeWidth="1.45" className="sketch-sand-toss" {...STROKE_BASE} />
      {/* Arcing golden sand grains falling onto the header line */}
      <g transform="translate(8.5, 19.5)">
        <circle cx="0" cy="0" r="1.15" fill="var(--rule-bronze)" className="sketch-sand-grain-1" />
        <circle cx="-1" cy="1" r="0.9" fill="var(--accent)" className="sketch-sand-grain-2" />
        <circle cx="0.5" cy="-0.5" r="0.8" fill="var(--rule-bronze)" className="sketch-sand-grain-3" />
        <circle cx="-0.8" cy="0.6" r="1" fill="var(--accent)" className="sketch-sand-grain-4" />
        <circle cx="0.2" cy="1.1" r="0.75" fill="var(--rule-bronze)" className="sketch-sand-grain-5" />
        <circle cx="-0.4" cy="-0.2" r="0.85" fill="var(--accent)" className="sketch-sand-grain-6" />
      </g>
      {/* Striding stick legs */}
      <path d="M18 26 L23.5 35.5" stroke="currentColor" strokeWidth="1.55" className="sketch-leg-front" {...STROKE_BASE} />
      <path d="M18 26 L12.5 35.5" stroke="currentColor" strokeWidth="1.55" className="sketch-leg-back" {...STROKE_BASE} />
      {/* Tiny bronze step sparks */}
      <path d="M23.5 35.5 H26.2" stroke="var(--rule-bronze)" strokeWidth="1.55" {...STROKE_BASE} />
      <path d="M12.5 35.5 H15" stroke="var(--rule-bronze)" strokeWidth="1.55" {...STROKE_BASE} />
    </svg>
  );

  if (!scrolled) {
    if (!showIdle) return null;
    return (
      <div
        aria-hidden="true"
        className="no-print pointer-events-none absolute bottom-[0px] left-0 z-10 h-9 w-full overflow-hidden opacity-85 animate-fade-in"
      >
        {/* Golden sand-drawn line left behind as he walks */}
        <div
          className="sketch-sand-trail absolute bottom-0 left-0 h-[1.5px] w-full"
          style={{
            backgroundImage:
              'repeating-linear-gradient(to right, var(--rule-bronze) 0 4px, transparent 4px 7px, var(--accent) 7px 11px, transparent 11px 14px)',
          }}
        />
        <div className="sketch-walk-across absolute bottom-[1px] left-0">
          {walkingFigure}
        </div>
      </div>
    );
  }

  const pct = Math.min(97, Math.max(1, progress * 96));

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none absolute -bottom-[1px] left-0 z-10 h-0 w-full"
    >
      <div
        className="absolute bottom-[1px] transition-transform duration-150 ease-out"
        style={{
          left: `${pct}%`,
          transform: 'translateX(-50%)',
        }}
      >
        {walkingFigure}
      </div>
    </div>
  );
}

/** Relaxed Hero corner sketch: clean stick-line thinker gesturing toward a glowing idea bulb */
export function HeroSketchSpot({ enabled }: { enabled: boolean }) {
  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="no-print mt-3 flex items-center justify-end gap-3 text-[var(--ink)] opacity-90"
    >
      <span className="font-mono-tabular text-[10.5px] tracking-wide text-[var(--ink-muted)]">
        Sketching outcomes since 2000
      </span>
      <svg viewBox="0 0 110 86" fill="none" className="h-[72px] w-[92px] shrink-0">
        {/* Ground hairline */}
        <path d="M8 76 Q55 73.5 102 76" stroke="var(--border-strong)" strokeWidth="1.35" {...STROKE_BASE} />

        {/* Floating glowing idea bulb */}
        <g className="sketch-bob-fast">
          <path
            d="M82 13 C75 13 71 18 71 24 C71 28.5 74 31 76.5 34 H87.5 C90 31 93 28.5 93 24 C93 18 89 13 82 13 Z"
            stroke="var(--rule-bronze)"
            strokeWidth="1.5"
            fill="var(--bg)"
            {...STROKE_BASE}
          />
          <path d="M78 37.5 H86 M79.5 40.5 H84.5" stroke="var(--rule-bronze)" strokeWidth="1.35" {...STROKE_BASE} />
          <path
            d="M82 5 V9 M66 13 L69 16 M98 13 L95 16 M62 24 H66 M102 24 H98"
            stroke="var(--rule-bronze)"
            strokeWidth="1.3"
            className="sketch-pulse-rays"
            {...STROKE_BASE}
          />
        </g>

        {/* Clean smooth-head stick-line thinker (no crown) */}
        <g className="sketch-bob-slow">
          <circle cx="44" cy="24" r="8.5" stroke="currentColor" strokeWidth="1.7" fill="var(--bg)" />
          <circle cx="41.4" cy="23" r="1" fill="currentColor" />
          <circle cx="47.2" cy="23" r="1" fill="currentColor" />
          <path d="M41.2 27.6 Q44.8 30.2 48.2 27" stroke="currentColor" strokeWidth="1.35" {...STROKE_BASE} />
          {/* Single clean stick spine */}
          <path d="M44 32.5 V55.5" stroke="currentColor" strokeWidth="1.7" {...STROKE_BASE} />
          {/* Left arm resting gently on hip */}
          <path d="M44 39 L34 45 L39 51" stroke="currentColor" strokeWidth="1.6" {...STROKE_BASE} />
          {/* Right arm gesturing toward idea bulb */}
          <path
            d="M44 39 Q56 38 66 30"
            stroke="currentColor"
            strokeWidth="1.6"
            className="sketch-wave"
            {...STROKE_BASE}
          />
          {/* Relaxed stick legs */}
          <path d="M44 55.5 L36.5 74.5 H31" stroke="currentColor" strokeWidth="1.7" {...STROKE_BASE} />
          <path d="M44 55.5 L51.5 74.5 H57" stroke="currentColor" strokeWidth="1.7" {...STROKE_BASE} />
        </g>

        <circle cx="18" cy="34" r="1.7" fill="var(--accent)" className="sketch-pulse-rays" />
        <circle cx="24" cy="22" r="1.3" fill="var(--rule-bronze)" className="sketch-bob-fast" />
      </svg>
    </div>
  );
}

/** Kinetic hairline divider where the smooth-head stick figure walks across strategy nodes */
export function MandateSketchStrip({ enabled }: { enabled: boolean }) {
  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="no-print relative mb-10 h-14 w-full overflow-hidden">
      <svg viewBox="0 0 800 56" fill="none" preserveAspectRatio="none" className="h-full w-full text-[var(--ink)]">
        <path
          d="M20 44 Q200 38 400 44 T780 44"
          stroke="var(--border-strong)"
          strokeWidth="1.4"
          strokeDasharray="6 7"
          {...STROKE_BASE}
        />
        <circle cx="120" cy="41.5" r="4" fill="var(--bg)" stroke="var(--accent)" strokeWidth="1.6" />
        <circle cx="310" cy="42.5" r="4" fill="var(--bg)" stroke="var(--rule-bronze)" strokeWidth="1.6" />
        <circle cx="510" cy="44" r="4" fill="var(--bg)" stroke="var(--accent)" strokeWidth="1.6" />
        <circle cx="690" cy="44" r="4" fill="var(--bg)" stroke="var(--rule-bronze)" strokeWidth="1.6" />
      </svg>

      {/* Traveling smooth-head stick figure carrying rolled blueprint */}
      <div className="sketch-walk-across pointer-events-none absolute bottom-[8px] left-0">
        <svg viewBox="0 0 38 38" fill="none" className="sketch-stride-bob h-10 w-9 text-[var(--ink)]">
          <circle cx="19" cy="10" r="5" stroke="currentColor" strokeWidth="1.55" fill="var(--bg)" />
          <circle cx="20.8" cy="9.4" r="0.85" fill="currentColor" />
          <path d="M19.2 12.2 Q21.2 13.4 22.8 11.8" stroke="currentColor" strokeWidth="1.15" {...STROKE_BASE} />
          <path d="M19 15 V26" stroke="currentColor" strokeWidth="1.6" {...STROKE_BASE} />
          <path d="M19 18.5 L25.5 22" stroke="currentColor" strokeWidth="1.5" className="sketch-arm-front" {...STROKE_BASE} />
          <path d="M19 18.5 L12.5 22.5" stroke="currentColor" strokeWidth="1.5" className="sketch-arm-back" {...STROKE_BASE} />
          <path d="M19 26 L24.5 36 H28" stroke="currentColor" strokeWidth="1.6" className="sketch-leg-front" {...STROKE_BASE} />
          <path d="M19 26 L13.5 36 H16.5" stroke="currentColor" strokeWidth="1.6" className="sketch-leg-back" {...STROKE_BASE} />
          {/* Rolled bronze blueprint */}
          <path d="M9.5 20.5 L15 23.5" stroke="var(--rule-bronze)" strokeWidth="2.1" {...STROKE_BASE} />
        </svg>
      </div>
    </div>
  );
}

/** Small animated stick-line explorer beside the Career Journey heading */
export function CareerSketchSpot({ enabled }: { enabled: boolean }) {
  if (!enabled) return null;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 92 72"
      fill="none"
      className="no-print hidden h-[64px] w-[82px] shrink-0 text-[var(--ink)] sm:block"
    >
      <path
        d="M8 62 Q42 54 78 24"
        stroke="var(--border-strong)"
        strokeWidth="1.4"
        strokeDasharray="4 4"
        className="sketch-dash-flow"
        {...STROKE_BASE}
      />
      <path d="M74 26 V8" stroke="var(--accent)" strokeWidth="1.6" {...STROKE_BASE} />
      <path
        d="M74 8 L88 12.5 L74 17 Z"
        stroke="var(--rule-bronze)"
        strokeWidth="1.45"
        fill="var(--bg)"
        className="sketch-flag-wave"
        {...STROKE_BASE}
      />
      <g className="sketch-bob-slow">
        <circle cx="29" cy="27" r="5.5" stroke="currentColor" strokeWidth="1.5" fill="var(--bg)" />
        <circle cx="31" cy="26.2" r="0.9" fill="currentColor" />
        <path d="M29 32.5 V47" stroke="currentColor" strokeWidth="1.55" {...STROKE_BASE} />
        <path d="M29 37 L37 33" stroke="currentColor" strokeWidth="1.5" {...STROKE_BASE} />
        <path d="M29 37 L21.5 41" stroke="currentColor" strokeWidth="1.5" {...STROKE_BASE} />
        <path d="M29 47 L35 58 H38" stroke="currentColor" strokeWidth="1.55" {...STROKE_BASE} />
        <path d="M29 47 L23.5 59 H20" stroke="currentColor" strokeWidth="1.55" {...STROKE_BASE} />
      </g>
    </svg>
  );
}

/** Friendly waving stick-line figure beside a looping paper plane in Correspondence */
export function ContactSketchSpot({ enabled }: { enabled: boolean }) {
  if (!enabled) return null;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 80"
      fill="none"
      className="no-print hidden h-[72px] w-[108px] shrink-0 text-[var(--ink)] sm:block"
    >
      <path
        d="M12 36 C 28 8, 66 52, 86 18"
        stroke="var(--border-strong)"
        strokeWidth="1.3"
        strokeDasharray="4 4"
        className="sketch-dash-flow"
        {...STROKE_BASE}
      />
      <g className="sketch-bob-fast">
        <path
          d="M84 18 L108 8 L95 28 L91 21 Z"
          stroke="var(--rule-bronze)"
          strokeWidth="1.45"
          fill="var(--bg)"
          {...STROKE_BASE}
        />
      </g>
      <g className="sketch-bob-slow">
        <circle cx="41" cy="31" r="6" stroke="currentColor" strokeWidth="1.55" fill="var(--bg)" />
        <circle cx="39" cy="30" r="0.85" fill="currentColor" />
        <circle cx="43.2" cy="30" r="0.85" fill="currentColor" />
        <path d="M38.8 33.4 Q41.5 35.3 44 33" stroke="currentColor" strokeWidth="1.2" {...STROKE_BASE} />
        <path d="M41 37 V54" stroke="currentColor" strokeWidth="1.6" {...STROKE_BASE} />
        <path d="M41 42 L51 34" stroke="currentColor" strokeWidth="1.5" className="sketch-wave" {...STROKE_BASE} />
        <path d="M41 42 L32.5 47" stroke="currentColor" strokeWidth="1.5" {...STROKE_BASE} />
        <path d="M41 54 L46.5 68 H50" stroke="currentColor" strokeWidth="1.6" {...STROKE_BASE} />
        <path d="M41 54 L35.5 68 H32" stroke="currentColor" strokeWidth="1.6" {...STROKE_BASE} />
      </g>
      <path d="M18 69 H64" stroke="var(--border-strong)" strokeWidth="1.35" {...STROKE_BASE} />
    </svg>
  );
}

/** Special touch: animated fountain-pen calligraphic flourish & executive initials */
export function SignatureStroke({ initials, enabled }: { initials: string; enabled: boolean }) {
  return (
    <div className="no-print mt-6 flex items-center gap-3" aria-hidden="true">
      <svg viewBox="0 0 210 42" fill="none" className="h-9 w-44 text-[var(--rule-bronze)]">
        <path
          d="M6 28 C 22 6, 36 36, 52 20 C 66 6, 62 35, 80 24 C 94 15, 102 28, 120 22 C 136 16, 152 28, 174 18 C 186 12, 194 20, 204 16"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={enabled ? 'signature-draw' : ''}
        />
        <path
          d="M14 35 Q102 31 198 34"
          stroke="var(--accent)"
          strokeWidth="1"
          strokeLinecap="round"
          className={enabled ? 'signature-draw-delay opacity-65' : 'opacity-65'}
        />
      </svg>
      <span className="font-mono-tabular text-[12px] tracking-[0.1em] text-[var(--ink-muted)]">
        {initials}
      </span>
    </div>
  );
}
