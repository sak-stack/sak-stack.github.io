import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { CareerItem } from '../data/portfolioData';
import { arrayToBulletHtml, RichTextView } from '../lib/richText';
import { InlineText } from './InlineText';

interface CareerMilestoneVisionProps {
  career: CareerItem[];
  editable?: boolean;
  onUpdateHighlightsRich?: (careerId: string, nextHtml: string) => void;
}

export function CareerMilestoneVision({
  career,
  editable = false,
  onUpdateHighlightsRich,
}: CareerMilestoneVisionProps) {
  // Reverse into chronological order (earliest -> present) for an upward milestone arc
  const timeline = useMemo(() => [...career].reverse(), [career]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (timeline.length === 0) return null;

  // Keep index valid if owner adds or deletes a career entry in Edit Mode
  const safeIndex =
    activeIndex === null
      ? null
      : Math.min(Math.max(activeIndex, 0), Math.max(0, timeline.length - 1));
  const active = safeIndex === null ? null : timeline[safeIndex];

  const progressPct =
    safeIndex === null
      ? 0
      : timeline.length > 1
        ? (safeIndex / (timeline.length - 1)) * 100
        : 100;

  const stepPrev = () =>
    setActiveIndex((i) => (i === null ? 0 : Math.max(0, i - 1)));
  const stepNext = () =>
    setActiveIndex((i) =>
      i === null ? timeline.length - 1 : Math.min(timeline.length - 1, i + 1)
    );

  const consolidatedHighlights = active
    ? active.highlightsRich !== undefined
      ? active.highlightsRich
      : arrayToBulletHtml(active.highlights)
    : '';

  return (
    <div className="space-y-8">
      {/* ================================================================
          INTERACTIVE HORIZONTAL MILESTONE HORIZON (Chronological Arc)
          ================================================================ */}
      <div className="overflow-x-auto pb-2">
        <div
          className="relative min-w-[680px] px-2 pt-3"
          role="tablist"
          aria-label="Career journey milestones"
        >
          {/* Base architectural hairline horizon */}
          <div
            aria-hidden="true"
            className="absolute left-4 right-4 top-[19px] h-[1px] bg-[var(--border-strong)]"
          />
          {/* Progress rule filled up to selected milestone */}
          <div
            aria-hidden="true"
            className="absolute left-4 top-[19px] h-[1.5px] bg-[var(--accent)] transition-all duration-300 ease-out"
            style={{
              width: `calc((100% - 2rem) * ${(progressPct / 100).toFixed(4)})`,
              opacity: safeIndex === null ? 0 : 1,
            }}
          />

          <div
            className="relative grid gap-2"
            style={{
              gridTemplateColumns: `repeat(${timeline.length}, minmax(0, 1fr))`,
            }}
          >
            {timeline.map((item, idx) => {
              const isCurrent = safeIndex !== null && idx === safeIndex;
              const isReached = safeIndex !== null && idx <= safeIndex;
              const yearToken = item.period.split(/[—–-]/)[0]?.trim() || item.period;

              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-expanded={isCurrent}
                  onClick={() =>
                    setActiveIndex((prev) => (prev === idx ? null : idx))
                  }
                  className="group flex cursor-pointer flex-col items-center text-center focus:outline-none"
                >
                  {/* Node marker on horizon line */}
                  <span
                    className={`relative z-10 flex h-3.5 w-3.5 items-center justify-center rounded-full border transition-all duration-200 ${
                      isCurrent
                        ? 'scale-125 border-[var(--accent)] bg-[var(--accent)] ring-4 ring-[var(--accent-soft)]'
                        : isReached
                          ? 'border-[var(--accent)] bg-[var(--bg)] group-hover:bg-[var(--accent-soft)]'
                          : 'border-[var(--border-strong)] bg-[var(--bg)] group-hover:border-[var(--accent)]'
                    }`}
                  />

                  <span
                    className={`mt-4 font-mono-tabular text-[11px] transition-colors ${
                      isCurrent
                        ? 'font-medium text-[var(--accent)]'
                        : 'text-[var(--ink-muted)] group-hover:text-[var(--accent)]'
                    }`}
                  >
                    {yearToken}
                  </span>

                  <span
                    className={`mt-1 max-w-[130px] truncate text-[12.5px] leading-tight transition-colors ${
                      isCurrent
                        ? 'font-semibold text-[var(--ink)]'
                        : 'text-[var(--ink-secondary)] group-hover:text-[var(--ink)]'
                    }`}
                  >
                    {item.company}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ================================================================
          COLLAPSED HINT vs. FOCUSED MILESTONE SPOTLIGHT BRIEFING
          ================================================================ */}
      {!active || safeIndex === null ? (
        <p className="border-t border-[var(--border)] pt-5 text-center text-[13px] text-[var(--ink-muted)]">
          Select a year on the roadmap above to view that milestone.
        </p>
      ) : (
        <article
          key={active.id}
          className="animate-fade-in grid grid-cols-1 gap-8 border-y border-[var(--border)] py-10 md:grid-cols-12 md:gap-12 md:py-12"
        >
          <div className="flex flex-col justify-between gap-6 md:col-span-4">
            <div>
              <p className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
                Milestone {String(safeIndex + 1).padStart(2, '0')} of{' '}
                {String(timeline.length).padStart(2, '0')}
              </p>
              <p className="mt-3 font-display text-[clamp(2rem,3vw,2.65rem)] font-medium leading-none tracking-[-0.02em] text-[var(--accent)] tabular-nums">
                {active.period}
              </p>
              <p className="mt-3 text-[13px] text-[var(--ink-muted)]">{active.location}</p>
            </div>

            <div className="no-print flex flex-wrap items-center gap-2 pt-2">
              <button
                type="button"
                onClick={stepPrev}
                disabled={safeIndex === 0}
                aria-label="Previous milestone"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-[var(--border-strong)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={stepNext}
                disabled={safeIndex === timeline.length - 1}
                aria-label="Next milestone"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-[var(--border-strong)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Collapse milestone details"
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-sm border border-[var(--border)] px-3 text-[12px] font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--ink)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Collapse</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-8">
            <h3 className="font-display text-[clamp(2.1rem,3.4vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.015em] text-[var(--ink)]">
              {active.company}
            </h3>
            <p className="mt-2 text-[15px] font-medium text-[var(--ink-secondary)]">
              {active.role}
            </p>

            <RichTextView
              value={active.summary}
              className="mt-5 max-w-[64ch] text-[15px] leading-[1.78] text-[var(--ink-secondary)]"
            />

            {(consolidatedHighlights || editable) && (
              <div className="mt-6 border-t border-[var(--border)] pt-5">
                <InlineText
                  multiline
                  editable={editable}
                  value={consolidatedHighlights || '<ul><li>Click to add career highlights…</li></ul>'}
                  title="Click to edit highlights with rich text formatting"
                  onSave={(nextHtml) => {
                    if (!onUpdateHighlightsRich) return;
                    onUpdateHighlightsRich(active.id, nextHtml);
                  }}
                  className="text-[14px] leading-[1.72] text-[var(--ink-secondary)]"
                />
              </div>
            )}
          </div>
        </article>
      )}
    </div>
  );
}
