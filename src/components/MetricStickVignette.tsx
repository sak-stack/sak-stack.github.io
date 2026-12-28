/**
 * Original smooth-head stick-line cartoon micro-vignettes framing each executive
 * proof-strip figure:
 *  - Transformation TCV (~$3B): builder hoisting transformation blocks with a transition arc & gear
 *  - Consult Shaping (~$600M): advisor sketching an upward strategy curve on an easel blueprint
 *  - FTE Portfolio (~500): leader guiding a coordinated formation of teammates
 *  - International Leadership (~25 yrs): stick-line figure leaping & celebrating with confetti & flag
 */

interface MetricStickVignetteProps {
  metricValue: string;
  metricLabel: string;
  index: number;
  enabled: boolean;
}

const STROKE = {
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

type VignetteKind = 'transform' | 'consult' | 'team' | 'celebrate';

function pickKind(value: string, label: string, index: number): VignetteKind {
  const text = `${value} ${label}`.toLowerCase();
  if (text.includes('tcv') || text.includes('transform') || text.includes('3b')) return 'transform';
  if (text.includes('consult') || text.includes('shap') || text.includes('600m')) return 'consult';
  if (text.includes('fte') || text.includes('portfolio') || text.includes('team') || text.includes('500')) return 'team';
  if (text.includes('yr') || text.includes('year') || text.includes('leader') || text.includes('25')) return 'celebrate';
  const order: VignetteKind[] = ['transform', 'consult', 'team', 'celebrate'];
  return order[index % order.length];
}

/** Transformation work: smooth-head builder hoisting ascending T&T blocks beneath a transition arc */
function TransformVignette({ enabled }: { enabled: boolean }) {
  return (
    <svg
      viewBox="0 0 88 54"
      fill="none"
      aria-hidden="true"
      className="h-[52px] w-[92px] shrink-0 text-[var(--ink)]"
    >
      {/* Hairline ground */}
      <path d="M6 48 H82" stroke="var(--border-strong)" strokeWidth="1.2" {...STROKE} />

      {/* Subtle spinning transformation gear */}
      <g
        className={enabled ? 'sketch-spin-slow' : ''}
        style={{ transformOrigin: '69px 14px' }}
      >
        <circle cx="69" cy="14" r="4.8" stroke="var(--rule-bronze)" strokeWidth="1.25" strokeDasharray="2.4 2" />
        <circle cx="69" cy="14" r="1.8" fill="var(--bg)" stroke="var(--rule-bronze)" strokeWidth="1.15" />
      </g>

      {/* Stacked ascending transformation blocks */}
      <rect x="38" y="38" width="13" height="10" rx="1" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.25" />
      <rect x="53" y="32" width="13" height="16" rx="1" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.25" />
      {/* Top hoisted block lifting smoothly */}
      <g className={enabled ? 'sketch-stack-lift' : ''}>
        <rect x="68" y="24" width="12" height="11" rx="1" fill="var(--bg)" stroke="var(--rule-bronze)" strokeWidth="1.35" />
        <path d="M71 29.5 H77" stroke="var(--rule-bronze)" strokeWidth="1.15" {...STROKE} />
      </g>
      <rect x="68" y="36" width="12" height="12" rx="1" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.25" />

      {/* Transition arc sweeping across the blocks */}
      <path
        d="M36 30 C46 14, 58 14, 67 20"
        stroke="var(--rule-bronze)"
        strokeWidth="1.1"
        strokeDasharray="3 3"
        className={enabled ? 'sketch-dash-flow' : ''}
        {...STROKE}
      />

      {/* Smooth-head stick-line builder pushing / assembling */}
      <g className={enabled ? 'sketch-bob-fast' : ''}>
        <circle cx="22" cy="21" r="4.5" fill="var(--bg)" stroke="currentColor" strokeWidth="1.45" />
        <circle cx="23.6" cy="20.4" r="0.6" fill="currentColor" />
        <path d="M22.2 22.8 Q23.8 23.8 24.9 22.6" stroke="currentColor" strokeWidth="1" {...STROKE} />
        <path d="M22 25.5 V37" stroke="currentColor" strokeWidth="1.45" {...STROKE} />
        {/* Leaning arms hoisting into the first transformation block */}
        <path d="M22 29.5 L34 31" stroke="currentColor" strokeWidth="1.35" {...STROKE} />
        <path d="M22 31 L36.5 39" stroke="currentColor" strokeWidth="1.35" {...STROKE} />
        {/* Braced legs */}
        <path d="M22 37 L16.5 47.5" stroke="currentColor" strokeWidth="1.45" {...STROKE} />
        <path d="M22 37 L27 47.5" stroke="currentColor" strokeWidth="1.45" {...STROKE} />
      </g>
    </svg>
  );
}

/** Consult shaping: smooth-head architect sketching an upward strategy curve on a board */
function ConsultVignette({ enabled }: { enabled: boolean }) {
  return (
    <svg
      viewBox="0 0 88 54"
      fill="none"
      aria-hidden="true"
      className="h-[52px] w-[92px] shrink-0 text-[var(--ink)]"
    >
      <path d="M6 48 H82" stroke="var(--border-strong)" strokeWidth="1.2" {...STROKE} />

      {/* Minimalist easel / strategy blueprint */}
      <path d="M44 37 L38 48 M68 37 L74 48" stroke="var(--border-strong)" strokeWidth="1.25" {...STROKE} />
      <rect x="40" y="12" width="32" height="25" rx="1.5" fill="var(--bg)" stroke="var(--accent)" strokeWidth="1.3" />
      <path
        d="M45 31 L52 24 L58 27 L67 17"
        stroke="var(--rule-bronze)"
        strokeWidth="1.4"
        strokeDasharray="36"
        className={enabled ? 'sketch-dash-flow' : ''}
        {...STROKE}
      />
      <circle cx="67" cy="17" r="2" fill="var(--rule-bronze)" className={enabled ? 'sketch-pulse-rays' : ''} />

      {/* Floating spark accent */}
      <path d="M56 6 V9 M51 8 L53 10 M61 8 L59 10" stroke="var(--rule-bronze)" strokeWidth="1.15" className={enabled ? 'sketch-pulse-rays' : ''} {...STROKE} />

      {/* Smooth-head stick-line consultant pointing & shaping */}
      <g className={enabled ? 'sketch-bob-slow' : ''}>
        <circle cx="24" cy="20" r="4.5" fill="var(--bg)" stroke="currentColor" strokeWidth="1.45" />
        <circle cx="25.6" cy="19.5" r="0.6" fill="currentColor" />
        <path d="M24 21.8 Q25.6 22.9 26.8 21.7" stroke="currentColor" strokeWidth="1" {...STROKE} />
        <path d="M24 24.5 V36.5" stroke="currentColor" strokeWidth="1.45" {...STROKE} />
        {/* Pointing arm with bronze stylus toward the chart */}
        <path d="M24 28.5 L37.5 23.5" stroke="currentColor" strokeWidth="1.35" className={enabled ? 'sketch-wave' : ''} {...STROKE} />
        <path d="M37.5 23.5 L42.5 21.5" stroke="var(--rule-bronze)" strokeWidth="1.35" {...STROKE} />
        {/* Relaxed arm holding rolled note */}
        <path d="M24 29 L17.5 34" stroke="currentColor" strokeWidth="1.35" {...STROKE} />
        <path d="M24 36.5 L19 47.5" stroke="currentColor" strokeWidth="1.45" {...STROKE} />
        <path d="M24 36.5 L29 47.5" stroke="currentColor" strokeWidth="1.45" {...STROKE} />
      </g>
    </svg>
  );
}

/** Leading ~500 FTEs: smooth-head leader out front guiding a coordinated team of stick-line figures */
function TeamVignette({ enabled }: { enabled: boolean }) {
  const teamXs = [41, 53.5, 66, 77];

  return (
    <svg
      viewBox="0 0 88 54"
      fill="none"
      aria-hidden="true"
      className="h-[52px] w-[92px] shrink-0 text-[var(--ink)]"
    >
      <path d="M4 48 H84" stroke="var(--border-strong)" strokeWidth="1.2" {...STROKE} />

      {/* Subtle unity arc linking leader and team */}
      <path
        d="M19 14 Q48 4 76 18"
        stroke="var(--rule-bronze)"
        strokeWidth="1.1"
        strokeDasharray="3 4"
        className={enabled ? 'sketch-dash-flow' : ''}
        {...STROKE}
      />

      {/* Team lead figure up front guiding with baton/flag */}
      <g className={enabled ? 'sketch-bob-slow' : ''}>
        <circle cx="19" cy="19" r="4.6" fill="var(--bg)" stroke="var(--accent)" strokeWidth="1.55" />
        <circle cx="20.6" cy="18.4" r="0.6" fill="var(--accent)" />
        <path d="M19 21 Q20.6 22 21.8 20.8" stroke="var(--accent)" strokeWidth="1" {...STROKE} />
        <path d="M19 23.6 V36.5" stroke="var(--accent)" strokeWidth="1.55" {...STROKE} />
        {/* Guiding raised arm holding small leadership pennant */}
        <path d="M19 28 L12 22.5" stroke="var(--accent)" strokeWidth="1.45" {...STROKE} />
        <path d="M12 22.5 V11" stroke="var(--rule-bronze)" strokeWidth="1.25" {...STROKE} />
        <path
          d="M12 11 L20 13.5 L12 16 Z"
          fill="var(--bg)"
          stroke="var(--rule-bronze)"
          strokeWidth="1.15"
          className={enabled ? 'sketch-flag-wave' : ''}
          {...STROKE}
        />
        {/* Back arm beckoning the team forward */}
        <path d="M19 28.5 L28 26.5" stroke="var(--accent)" strokeWidth="1.45" className={enabled ? 'sketch-wave' : ''} {...STROKE} />
        <path d="M19 36.5 L14 47.5" stroke="var(--accent)" strokeWidth="1.55" {...STROKE} />
        <path d="M19 36.5 L24 47.5" stroke="var(--accent)" strokeWidth="1.55" {...STROKE} />
      </g>

      {/* Row of coordinated stick-line teammates walking in unison */}
      {teamXs.map((x, idx) => (
        <g
          key={x}
          className={enabled ? 'sketch-team-bob' : ''}
          style={enabled ? { animationDelay: `${idx * 160}ms` } : undefined}
        >
          <circle cx={x} cy="25.5" r="3.2" fill="var(--bg)" stroke="currentColor" strokeWidth="1.3" />
          <path d={`M${x} 28.7 V38.5`} stroke="currentColor" strokeWidth="1.3" {...STROKE} />
          <path d={`M${x} 32 L${x - 4} 34.5 M${x} 32 L${x + 4} 30.5`} stroke="currentColor" strokeWidth="1.2" {...STROKE} />
          <path d={`M${x} 38.5 L${x - 3} 47.5 M${x} 38.5 L${x + 3} 47.5`} stroke="currentColor" strokeWidth="1.25" {...STROKE} />
        </g>
      ))}
    </svg>
  );
}

/** Celebrating ~25 years: smooth-head stick-line figure leaping & cheering beside a milestone pennant */
function CelebrateVignette({ enabled }: { enabled: boolean }) {
  return (
    <svg
      viewBox="0 0 88 54"
      fill="none"
      aria-hidden="true"
      className="h-[52px] w-[92px] shrink-0 text-[var(--ink)]"
    >
      <path d="M8 48 H80" stroke="var(--border-strong)" strokeWidth="1.2" {...STROKE} />

      {/* Milestone flagpole on the right */}
      <path d="M67 48 V12" stroke="var(--accent)" strokeWidth="1.35" {...STROKE} />
      <path
        d="M67 12 L81 16.5 L67 21 Z"
        fill="var(--accent-soft)"
        stroke="var(--rule-bronze)"
        strokeWidth="1.25"
        className={enabled ? 'sketch-flag-wave' : ''}
        {...STROKE}
      />

      {/* Celebratory ink burst arcs & confetti dots */}
      <g className={enabled ? 'sketch-pulse-rays' : ''}>
        <path d="M18 11 L15 7 M28 7 L28 3 M44 9 L47 5 M52 16 L56 14" stroke="var(--rule-bronze)" strokeWidth="1.3" {...STROKE} />
        <circle cx="14" cy="18" r="1.4" fill="var(--rule-bronze)" />
        <circle cx="53" cy="24" r="1.3" fill="var(--accent)" />
        <circle cx="38" cy="5.5" r="1.2" fill="var(--rule-bronze)" />
      </g>

      {/* Joyful smooth-head stick-line guy leaping & cheering */}
      <g className={enabled ? 'builder-cheer-hop' : ''}>
        <circle cx="34" cy="18.5" r="4.6" fill="var(--bg)" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="32.4" cy="17.8" r="0.6" fill="currentColor" />
        <circle cx="35.6" cy="17.8" r="0.6" fill="currentColor" />
        {/* Big happy smile */}
        <path d="M32.2 20.1 Q34 21.8 35.8 20.1" stroke="currentColor" strokeWidth="1.1" {...STROKE} />
        <path d="M34 23.1 V34.8" stroke="currentColor" strokeWidth="1.5" {...STROKE} />
        {/* Arms thrown high in celebration */}
        <path d="M34 26.5 L24 17.5" stroke="currentColor" strokeWidth="1.45" {...STROKE} />
        <path d="M34 26.5 L44 17.5" stroke="currentColor" strokeWidth="1.45" {...STROKE} />
        {/* Mid-air jubilant legs */}
        <path d="M34 34.8 L27.5 43.5 L24.5 42" stroke="currentColor" strokeWidth="1.45" {...STROKE} />
        <path d="M34 34.8 L40.5 43.5 L43.5 42" stroke="currentColor" strokeWidth="1.45" {...STROKE} />
      </g>
    </svg>
  );
}

export function MetricStickVignette({
  metricValue,
  metricLabel,
  index,
  enabled,
}: MetricStickVignetteProps) {
  const kind = pickKind(metricValue, metricLabel, index);

  if (kind === 'transform') return <TransformVignette enabled={enabled} />;
  if (kind === 'consult') return <ConsultVignette enabled={enabled} />;
  if (kind === 'team') return <TeamVignette enabled={enabled} />;
  return <CelebrateVignette enabled={enabled} />;
}
