import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { CertificationItem, EducationItem, HonorItem } from '../data/portfolioData';
import { RichTextView, safeHref } from '../lib/richText';

interface RecognitionSectionProps {
  honors: HonorItem[];
  certifications: CertificationItem[];
  education: EducationItem[];
}

type TabId = 'honors' | 'certifications' | 'academics';

export function RecognitionSection({
  honors,
  certifications,
  education,
}: RecognitionSectionProps) {
  const [tab, setTab] = useState<TabId>('honors');
  const [showAllCerts, setShowAllCerts] = useState(false);

  const visibleCerts = showAllCerts
    ? certifications
    : certifications.filter((c) => c.featured);

  return (
    <div className="space-y-10">
      {/* Functional segmented tab bar */}
      <div
        className="flex flex-wrap items-center gap-6 border-b border-[var(--border)]"
        role="tablist"
        aria-label="Recognition categories"
      >
        {(
          [
            ['honors', `Selected Honors (${honors.length})`],
            ['certifications', `Certifications (${certifications.length})`],
            ['academics', `Academics (${education.length})`],
          ] as [TabId, string][]
        ).map(([id, label]) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(id)}
              className={`-mb-px min-h-[44px] cursor-pointer border-b-2 pb-3 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'border-[var(--accent)] text-[var(--ink)]'
                  : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Selected Honors Ledger */}
      {tab === 'honors' && (
        <div className="animate-fade-in divide-y divide-[var(--border)] border-b border-[var(--border)]">
          {honors.map((item, idx) => {
            const href = safeHref(item.url);
            return (
              <div
                key={`${item.award}-${idx}`}
                className="grid grid-cols-1 gap-3 py-6 md:grid-cols-12 md:items-baseline md:gap-8"
              >
                <div className="font-mono-tabular text-[12px] text-[var(--ink-muted)] md:col-span-2">
                  {item.period}
                </div>
                <div className="md:col-span-6">
                  <h3 className="font-display text-[1.6rem] font-medium leading-snug text-[var(--ink)]">
                    {href ? (
                      <a
                        href={href}
                        target={href.startsWith('mailto:') ? undefined : '_blank'}
                        rel={href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                        className="inline-flex items-baseline gap-1.5 transition-colors hover:text-[var(--accent)]"
                      >
                        <span>{item.award}</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 self-center text-[var(--accent)]" aria-hidden="true" />
                      </a>
                    ) : (
                      item.award
                    )}
                  </h3>
                  <RichTextView
                    value={item.detail}
                    className="mt-1.5 max-w-[60ch] text-[14px] leading-[1.65] text-[var(--ink-secondary)]"
                  />
                  {href && (
                    <a
                      href={href}
                      target={href.startsWith('mailto:') ? undefined : '_blank'}
                      rel={href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                      className="mt-2.5 inline-flex items-center gap-1 border-b border-[var(--border-strong)] pb-0.5 text-[12.5px] font-medium text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
                    >
                      <span>{item.linkLabel?.trim() || 'View reference'}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
                <div className="text-[13px] text-[var(--ink-muted)] md:col-span-4 md:text-right">
                  {item.issuer}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Certifications Grid */}
      {tab === 'certifications' && (
        <div className="animate-fade-in space-y-8">
          <div className="grid grid-cols-1 gap-x-8 gap-y-0 border-t border-[var(--border)] md:grid-cols-2 lg:grid-cols-3">
            {visibleCerts.map((cert, idx) => (
              <div
                key={`${cert.name}-${idx}`}
                className="flex flex-col justify-between border-b border-[var(--border)] py-5"
              >
                <div>
                  <p className="text-[12px] text-[var(--ink-muted)]">
                    {cert.group} · {cert.issuer}
                  </p>
                  <h3 className="mt-1.5 font-display text-[1.35rem] font-medium leading-snug text-[var(--ink)]">
                    {cert.name}
                  </h3>
                </div>
              </div>
            ))}
          </div>

          {certifications.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAllCerts((prev) => !prev)}
              className="min-h-[40px] cursor-pointer border-b border-[var(--ink)] pb-1 text-[13px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {showAllCerts
                ? 'Show Featured Credentials Only'
                : `View All ${certifications.length} Certifications & Badges`}
            </button>
          )}
        </div>
      )}

      {/* Academics */}
      {tab === 'academics' && (
        <div className="animate-fade-in divide-y divide-[var(--border)] border-b border-[var(--border)]">
          {education.map((edu, idx) => (
            <div
              key={`${edu.degree}-${idx}`}
              className="grid grid-cols-1 gap-2 py-6 md:grid-cols-12 md:items-baseline md:gap-8"
            >
              <span className="font-mono-tabular text-[12px] text-[var(--ink-muted)] md:col-span-2">
                {edu.year}
              </span>
              <h3 className="font-display text-[1.55rem] font-medium leading-snug text-[var(--ink)] md:col-span-6">
                {edu.degree}
              </h3>
              <span className="text-[13px] text-[var(--ink-secondary)] md:col-span-4 md:text-right">
                {edu.institution}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
