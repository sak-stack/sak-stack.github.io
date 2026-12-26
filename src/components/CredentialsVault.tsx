import { useState } from 'react';
import type { AwardItem, CertificationItem, EducationItem } from '../data/portfolioData';
import { SpotlightCard } from './SpotlightCard';

interface CredentialsVaultProps {
  certifications: CertificationItem[];
  awards: AwardItem[];
  education: EducationItem[];
  languages: string[];
}

type VaultTab = 'certifications' | 'awards' | 'academics';

const GROUP_ACCENT: Record<string, string> = {
  'Cloud & Architecture': 'var(--accent)',
  'Governance & Risk': 'var(--accent-2)',
  'Leadership & Delivery': 'var(--accent-3)',
  'Data & Emerging': 'var(--accent-3)',
  Foundations: 'var(--ink-muted)',
};

export function CredentialsVault({
  certifications,
  awards,
  education,
  languages,
}: CredentialsVaultProps) {
  const [tab, setTab] = useState<VaultTab>('certifications');
  const [showAllCerts, setShowAllCerts] = useState(false);

  const visibleCerts = showAllCerts
    ? certifications
    : certifications.filter((c) => c.featured);

  return (
    <div className="space-y-8">
      {/* Clean Segmented Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="glass-plane-quiet inline-flex items-center gap-1 rounded-full p-1"
          role="tablist"
          aria-label="Credentials categories"
        >
          {(
            [
              ['certifications', `Certifications (${certifications.length})`],
              ['awards', `Honors & Awards (${awards.length})`],
              ['academics', `Academics (${education.length})`],
            ] as [VaultTab, string][]
          ).map(([id, label]) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(id)}
                className={`min-h-[36px] cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-150 ${
                  active
                    ? 'prism-btn'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <p className="text-[13px] text-[var(--ink-muted)]">
          Languages: <span className="text-[var(--ink-secondary)]">{languages.join(' · ')}</span>
        </p>
      </div>

      {/* Certifications View */}
      {tab === 'certifications' && (
        <div className="animate-fade-in space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visibleCerts.map((cert, idx) => {
              const color = GROUP_ACCENT[cert.group] ?? 'var(--accent)';
              return (
                <SpotlightCard
                  key={`${cert.name}-${idx}`}
                  tilt
                  className="glass-plane-quiet flex flex-col justify-between rounded-xl p-5 hover:border-[var(--border-strong)]"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: color }}
                        aria-hidden="true"
                      />
                      <span
                        className="font-mono-tabular text-[11px] font-medium"
                        style={{ color }}
                      >
                        {cert.group}
                      </span>
                    </div>
                    <h3 className="mt-2.5 font-display text-[1.28rem] font-medium leading-snug text-[var(--ink)]">
                      {cert.name}
                    </h3>
                  </div>
                  <p className="mt-4 border-t border-[var(--border)] pt-3 text-[12px] text-[var(--ink-muted)]">
                    {cert.issuer}
                  </p>
                </SpotlightCard>
              );
            })}
          </div>

          {certifications.length > 6 && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllCerts((prev) => !prev)}
                className="glass-plane-quiet min-h-[40px] cursor-pointer rounded-full px-5 py-2 text-[13px] font-medium text-[var(--ink)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {showAllCerts
                  ? 'Show Featured Credentials'
                  : `View All ${certifications.length} Certifications & Badges`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Honors & Awards View */}
      {tab === 'awards' && (
        <div className="animate-fade-in prism-frame">
          <div className="glass-plane divide-y divide-[var(--border)] rounded-[1.56rem] px-6 md:px-8">
            {awards.map((award, idx) => (
              <div
                key={`${award.year}-${award.title}-${idx}`}
                className="grid grid-cols-1 gap-2 py-5 transition-colors hover:bg-[var(--accent-soft)]/35 md:grid-cols-12 md:items-baseline md:gap-6 md:px-2"
              >
                <span className="text-prism font-mono-tabular text-[13px] font-semibold md:col-span-2">
                  {award.year}
                </span>
                <h3 className="font-display text-[1.4rem] font-medium text-[var(--ink)] md:col-span-6">
                  {award.title}
                </h3>
                <span className="text-[13px] text-[var(--ink-muted)] md:col-span-4 md:text-right">
                  {award.org}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Academics View */}
      {tab === 'academics' && (
        <div className="animate-fade-in grid grid-cols-1 gap-5 md:grid-cols-3">
          {education.map((edu, idx) => (
            <SpotlightCard
              key={`${edu.degree}-${idx}`}
              tilt
              className="glass-plane flex flex-col justify-between rounded-2xl p-6 hover:border-[var(--border-strong)]"
            >
              <div>
                <span className="text-prism font-mono-tabular text-[12px] font-semibold">
                  {edu.year}
                </span>
                <h3 className="mt-3 font-display text-[1.45rem] font-medium leading-snug text-[var(--ink)]">
                  {edu.degree}
                </h3>
              </div>
              <p className="mt-5 border-t border-[var(--border)] pt-4 text-[13px] text-[var(--ink-secondary)]">
                {edu.institution}
              </p>
            </SpotlightCard>
          ))}
        </div>
      )}
    </div>
  );
}
