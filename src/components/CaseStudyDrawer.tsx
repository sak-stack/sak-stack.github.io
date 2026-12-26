import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { resolveAssetUrl, type CaseStudy } from '../data/portfolioData';
import { ResilientImage } from './ResilientImage';

interface CaseStudyDrawerProps {
  study: CaseStudy | null;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
  onOpenInquiry: () => void;
}

export function CaseStudyDrawer({
  study,
  onClose,
  onNavigate,
  onOpenInquiry,
}: CaseStudyDrawerProps) {
  useEffect(() => {
    if (!study) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate('next');
      if (e.key === 'ArrowLeft') onNavigate('prev');
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [study, onClose, onNavigate]);

  if (!study) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close case study monograph"
        onClick={onClose}
        className="animate-fade-in fixed inset-0 cursor-pointer bg-black/55 backdrop-blur-[2px]"
      />

      {/* Drawer Panel */}
      <div className="animate-panel-in relative z-10 flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-[var(--border)] bg-[var(--bg)] shadow-2xl">
        {/* Drawer Sticky Bar */}
        <div className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--bg)]/95 px-6 backdrop-blur-md md:px-8">
          <div className="flex items-center gap-2.5 text-[13px] text-[var(--ink-muted)]">
            <span className="font-mono-tabular text-[var(--accent)]">{study.index}</span>
            <span aria-hidden="true">·</span>
            <span>{study.category}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-[var(--border)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Visual Plate */}
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--plate-tint)]">
          <ResilientImage
            src={resolveAssetUrl(study.image)}
            alt={study.imageAlt}
            fallbackTitle={study.client}
            className="h-full w-full object-cover"
          />
          <div
            className="absolute inset-x-0 bottom-0 h-28"
            style={{
              background:
                'linear-gradient(to top, var(--scrim-from), var(--scrim-via), transparent)',
            }}
          />
          <div className="absolute inset-x-6 bottom-5 flex items-end justify-between gap-4 text-white md:inset-x-8">
            <span className="text-[13px] font-medium tracking-wide opacity-90">
              {study.plateNote}
            </span>
            <span className="font-display text-2xl font-semibold tabular-nums md:text-3xl">
              {study.metric}
            </span>
          </div>
        </div>

        {/* Editorial Body */}
        <div className="flex-1 px-6 py-8 md:px-8 md:py-10">
          <p className="text-[13px] font-medium text-[var(--ink-muted)]">{study.client}</p>
          <h2
            id="drawer-title"
            className="mt-2 font-display text-[clamp(2rem,3.6vw,2.75rem)] font-medium leading-[1.08] tracking-tight text-[var(--ink)] [text-wrap:balance]"
          >
            {study.title}
          </h2>
          <p className="mt-4 text-[15px] leading-[1.7] text-[var(--ink-secondary)]">
            {study.summary}
          </p>

          <div className="mt-8 grid grid-cols-1 gap-8 border-t border-[var(--border)] pt-8">
            <div>
              <h3 className="text-[13px] font-semibold text-[var(--ink)]">The Challenge</h3>
              <p className="mt-2.5 text-[15px] leading-[1.7] text-[var(--ink-secondary)]">
                {study.challenge}
              </p>
            </div>

            <div>
              <h3 className="text-[13px] font-semibold text-[var(--ink)]">
                Architectural Approach
              </h3>
              <p className="mt-2.5 text-[15px] leading-[1.7] text-[var(--ink-secondary)]">
                {study.approach}
              </p>
            </div>

            <div className="border-t border-[var(--border)] pt-7">
              <h3 className="text-[13px] font-semibold text-[var(--ink)]">Measured Outcomes</h3>
              <ul className="mt-4 divide-y divide-[var(--border)]/70">
                {study.outcomes.map((outcome, idx) => (
                  <li
                    key={outcome}
                    className="flex items-baseline gap-4 py-3 text-[15px] leading-[1.6] text-[var(--ink)]"
                  >
                    <span className="font-mono-tabular text-[12px] text-[var(--accent)]">
                      0{idx + 1}
                    </span>
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-[var(--border)] pt-6">
              <span className="text-[12px] font-medium text-[var(--ink-muted)]">
                Key Disciplines
              </span>
              <p className="mt-2 text-[14px] leading-[1.7] text-[var(--ink-secondary)]">
                {study.disciplines.join(' · ')}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Navigation & CTA */}
        <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] bg-[var(--surface)] px-6 py-4 md:px-8">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('prev')}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border border-[var(--border)] px-3 py-2 text-[13px] font-medium text-[var(--ink)] whitespace-nowrap transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('next')}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border border-[var(--border)] px-3 py-2 text-[13px] font-medium text-[var(--ink)] whitespace-nowrap transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <span>Next</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenInquiry();
            }}
            className="min-h-[40px] cursor-pointer rounded-sm bg-[var(--accent)] px-5 py-2 text-[13px] font-medium text-[var(--accent-ink)] whitespace-nowrap transition-colors hover:bg-[var(--accent-hover)]"
          >
            Discuss Similar Mandate
          </button>
        </div>
      </div>
    </div>
  );
}
