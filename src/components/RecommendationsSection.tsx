import { ArrowUpRight } from 'lucide-react';
import type { RecommendationItem } from '../data/portfolioData';
import { getLinkedInRecommendationsUrl } from '../lib/linkedinCsv';
import { RichTextView, safeHref } from '../lib/richText';

interface RecommendationsSectionProps {
  recommendations: RecommendationItem[];
  linkedinUrl: string;
  ownerMode?: boolean;
  onEdit?: () => void;
}

export function RecommendationsSection({
  recommendations,
  linkedinUrl,
  ownerMode = false,
  onEdit,
}: RecommendationsSectionProps) {
  const verifiedListHref = safeHref(getLinkedInRecommendationsUrl(linkedinUrl));
  const hasItems = recommendations.length > 0;

  return (
    <section
      id="recommendations"
      className="scroll-mt-20 border-t border-[var(--border)] pt-16 pb-10 md:pt-24 md:pb-12"
    >
      <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="font-mono-tabular text-[12px] text-[var(--ink-muted)]">
            05. Recommendations
          </p>
          <h2 className="mt-2 font-display text-[clamp(2.1rem,3.6vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.015em] text-[var(--ink)] [text-wrap:balance]">
            Peer &amp; executive endorsements.
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          {verifiedListHref && (
            <a
              href={verifiedListHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-[34px] items-center gap-1.5 border-b border-[var(--border-strong)] pb-0.5 text-[13px] font-medium text-[var(--ink-secondary)] whitespace-nowrap transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <span>View on LinkedIn</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          )}
          {ownerMode && onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="no-print cursor-pointer border-b border-[var(--accent)] pb-0.5 text-[12px] font-medium text-[var(--accent)] whitespace-nowrap"
            >
              {hasItems ? 'Edit recommendations' : 'Add or import recommendations'}
            </button>
          )}
        </div>
      </div>

      {hasItems ? (
        <div
          className={`grid grid-cols-1 gap-x-10 gap-y-10 border-t border-[var(--border)] pt-10 ${
            recommendations.length > 1 ? 'lg:grid-cols-2' : 'max-w-3xl'
          }`}
        >
          {recommendations.map((rec) => {
            const authorHref = safeHref(rec.url);
            const subtitle = [rec.role, rec.company].filter(Boolean).join(' · ');
            const metaLine = [rec.relationship, rec.date].filter(Boolean).join(' · ');

            return (
              <figure
                key={rec.id}
                className="flex h-full flex-col justify-between border-b border-[var(--border)] pb-8"
              >
                <div>
                  <span
                    aria-hidden="true"
                    className="block font-display text-5xl leading-[0.7] text-[var(--rule-bronze)] select-none"
                  >
                    “
                  </span>
                  <blockquote className="mt-4 text-[15px] leading-[1.78] text-[var(--ink-secondary)]">
                    <RichTextView value={rec.quote} />
                  </blockquote>
                </div>

                <figcaption className="mt-6 flex flex-wrap items-end justify-between gap-3 pt-2">
                  <div className="min-w-0">
                    {authorHref ? (
                      <a
                        href={authorHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1 font-display text-[1.25rem] font-medium leading-tight text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                      >
                        <span>{rec.author}</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 shrink-0 opacity-60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <div className="font-display text-[1.25rem] font-medium leading-tight text-[var(--ink)]">
                        {rec.author}
                      </div>
                    )}
                    {subtitle && (
                      <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">{subtitle}</p>
                    )}
                    {metaLine && (
                      <p className="mt-1 font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                        {metaLine}
                      </p>
                    )}
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col justify-between gap-6 border-t border-[var(--border)] pt-8 md:flex-row md:items-center">
          <p className="max-w-[58ch] text-[14.5px] leading-[1.72] text-[var(--ink-secondary)]">
            Verified peer, client, and executive recommendations are published on LinkedIn.
          </p>
          {verifiedListHref && (
            <a
              href={verifiedListHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-sm border border-[var(--border-strong)] px-5 py-2 text-[13px] font-medium text-[var(--ink)] whitespace-nowrap transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <span>Read recommendations on LinkedIn</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          )}
        </div>
      )}
    </section>
  );
}
