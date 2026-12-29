import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, X } from 'lucide-react';
import type { ProfileData } from '../data/portfolioData';
import { safeEmail, safeHref, safeTel } from '../lib/richText';

interface AdvisoryModalProps {
  profile: ProfileData;
  open: boolean;
  onClose: () => void;
}

export function AdvisoryModal({ profile, open, onClose }: AdvisoryModalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  const emailSafe = safeEmail(profile.email);
  const linkedinHref = safeHref(profile.linkedin);

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="briefing-dialog-title"
    >
      <button
        type="button"
        aria-label="Close contact dialog"
        onClick={onClose}
        className="animate-fade-in fixed inset-0 cursor-pointer bg-black/45 backdrop-blur-[2px]"
      />

      <div className="animate-modal-rise relative z-10 w-full max-w-lg border border-[var(--border-strong)] bg-[var(--surface)] p-7 shadow-2xl sm:p-9">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-5">
          <div>
            <p className="text-[12px] text-[var(--ink-muted)]">Direct Executive Contact</p>
            <h2
              id="briefing-dialog-title"
              className="mt-1 font-display text-[2rem] font-medium leading-tight text-[var(--ink)]"
            >
              Schedule a Briefing
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[var(--border)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-5 text-[14px] leading-[1.7] text-[var(--ink-secondary)]">
          {profile.ctaSubtitle}
        </p>

        <div
          data-allow-copy="true"
          className="allow-select mt-6 divide-y divide-[var(--border)] border-y border-[var(--border)]"
        >
          {emailSafe && (
            <div className="flex items-center justify-between gap-4 py-3.5">
              <div className="min-w-0">
                <p className="text-[11px] text-[var(--ink-muted)]">Email</p>
                <a
                  href={`mailto:${emailSafe}`}
                  className="font-mono-tabular block truncate text-[13px] text-[var(--ink)] hover:text-[var(--accent)]"
                >
                  {emailSafe}
                </a>
              </div>
              <button
                type="button"
                onClick={() => copy('email', emailSafe)}
                className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border border-[var(--border)] px-3 py-1.5 text-[12px] text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {copiedKey === 'email' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          )}

          {[...profile.phones]
            .sort((a, b) => {
              const aPl = a.region.toLowerCase().includes('poland') ? 0 : 1;
              const bPl = b.region.toLowerCase().includes('poland') ? 0 : 1;
              return aPl - bPl;
            })
            .map((phone, idx) => {
              const isPrimary =
                idx === 0 || phone.region.toLowerCase().includes('poland');
              const cleanRegion = phone.region
                .replace(/\s*[—–-]\s*primary$/i, '')
                .trim();
              const telHref = safeTel(phone.number);
              return (
                <div
                  key={phone.number}
                  className={`flex items-center justify-between gap-4 py-3.5 ${
                    isPrimary ? 'border-l-2 border-[var(--accent)] pl-3' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--ink-muted)]">
                      <span>{cleanRegion}</span>
                      {isPrimary && (
                        <span className="font-mono-tabular text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[var(--accent)]">
                          Primary · Current Base
                        </span>
                      )}
                    </p>
                    {telHref ? (
                      <a
                        href={`tel:${telHref}`}
                        className={`font-mono-tabular text-[13px] hover:text-[var(--accent)] ${
                          isPrimary ? 'font-semibold text-[var(--ink)]' : 'text-[var(--ink-secondary)]'
                        }`}
                      >
                        {phone.number}
                      </a>
                    ) : (
                      <span
                        className={`font-mono-tabular text-[13px] ${
                          isPrimary ? 'font-semibold text-[var(--ink)]' : 'text-[var(--ink-secondary)]'
                        }`}
                      >
                        {phone.number}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => copy(phone.number, phone.number)}
                    className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border border-[var(--border)] px-3 py-1.5 text-[12px] text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {copiedKey === phone.number ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {emailSafe && (
            <a
              href={`mailto:${emailSafe}?subject=Executive%20Briefing%20Request`}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-sm bg-[var(--accent)] px-5 py-2.5 text-[13px] font-medium text-[var(--accent-ink)] whitespace-nowrap transition-colors hover:bg-[var(--accent-hover)]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Send Email</span>
            </a>
          )}
          {linkedinHref && (
            <a
              href={linkedinHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-1 px-2 text-[13px] font-medium text-[var(--ink-secondary)] whitespace-nowrap hover:text-[var(--accent)]"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
