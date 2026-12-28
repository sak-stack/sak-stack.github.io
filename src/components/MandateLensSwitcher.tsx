import type { MandateLensItem } from '../data/portfolioData';
import { RichTextView } from '../lib/richText';

interface MandateLensSwitcherProps {
  lenses: MandateLensItem[];
  activeLensId: string | null;
  onSelectLens: (id: string | null) => void;
}

export function MandateLensSwitcher({
  lenses,
  activeLensId,
  onSelectLens,
}: MandateLensSwitcherProps) {
  if (!lenses || lenses.length === 0) return null;

  const activeLens = activeLensId
    ? lenses.find((l) => l.id === activeLensId) ?? null
    : null;

  return (
    <div className="mb-10">
      {/* Hairline underline perspective strip */}
      <div
        role="tablist"
        aria-label="View mandate by audience perspective"
        className="flex flex-wrap items-center gap-x-7 gap-y-2 border-b border-[var(--border)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeLens === null}
          onClick={() => onSelectLens(null)}
          className={`relative -mb-[1px] min-h-[40px] cursor-pointer border-b-2 pb-2.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
            activeLens === null
              ? 'border-[var(--accent)] text-[var(--ink)]'
              : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
          }`}
        >
          All Pillars
        </button>

        {lenses.map((lens) => {
          const isActive = activeLens?.id === lens.id;
          return (
            <button
              key={lens.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectLens(isActive ? null : lens.id)}
              className={`relative -mb-[1px] min-h-[40px] cursor-pointer border-b-2 pb-2.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? 'border-[var(--accent)] text-[var(--ink)]'
                  : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {lens.label}
            </button>
          );
        })}
      </div>

      {/* Focused perspective brief */}
      {activeLens && (
        <div
          key={activeLens.id}
          role="tabpanel"
          aria-label={activeLens.label}
          className="animate-fade-in grid grid-cols-1 gap-8 border-b border-[var(--border)] bg-[var(--bg-subtle)]/55 px-6 py-8 md:px-8 lg:grid-cols-12 lg:gap-10"
        >
          <div className="lg:col-span-7">
            <p className="font-mono-tabular text-[11px] text-[var(--accent)]">
              {activeLens.label}
              {activeLens.mandateIndices.length > 0 && (
                <span className="text-[var(--ink-muted)]">
                  {' '}
                  · Highlighting Pillars {activeLens.mandateIndices.join(', ')}
                </span>
              )}
            </p>
            <h3 className="mt-2.5 font-display text-[clamp(1.6rem,2.4vw,2.1rem)] font-medium leading-[1.15] tracking-[-0.015em] text-[var(--ink)] [text-wrap:balance]">
              {activeLens.headline}
            </h3>
            <RichTextView
              value={activeLens.summary}
              className="mt-3.5 max-w-[60ch] text-[14.5px] leading-[1.72] text-[var(--ink-secondary)]"
            />
          </div>

          {activeLens.focus.length > 0 && (
            <div className="lg:col-span-5 lg:border-l lg:border-[var(--border)] lg:pl-8">
              <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                Primary Focus Areas
              </p>
              <ul className="mt-3 divide-y divide-[var(--border)] text-[13.5px] leading-[1.58] text-[var(--ink)]">
                {activeLens.focus.map((point, i) => (
                  <li key={i} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
                    <span className="font-mono-tabular mt-[1px] text-[11px] text-[var(--accent)]">
                      0{i + 1}
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
