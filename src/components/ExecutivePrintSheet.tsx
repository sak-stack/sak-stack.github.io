import { useEffect, useMemo } from 'react';
import { Printer, X } from 'lucide-react';
import { DEFAULT_CONTENT, type ExecutiveContent } from '../data/portfolioData';
import { RichTextView } from '../lib/richText';
import portraitGraphiteTransparent from '../assets/images/portrait_graphite_transparent.png';

interface ExecutivePrintSheetProps {
  content: ExecutiveContent;
  /** 'preview' displays two scaled A4 paper cards side-by-side on screen. 'print' outputs real print pages. */
  mode?: 'preview' | 'print';
}

export function ExecutivePrintSheet({
  content,
  mode = 'print',
}: ExecutivePrintSheetProps) {
  const profile = content.profile;
  const useCases = useMemo(
    () =>
      Array.isArray(content.useCases) && content.useCases.length > 0
        ? content.useCases
        : (DEFAULT_CONTENT.useCases ?? []),
    [content.useCases]
  );

  const sortedPhones = useMemo(
    () =>
      [...(profile.phones ?? [])].sort((a, b) => {
        const aPl = a.region.toLowerCase().includes('poland') ? 0 : 1;
        const bPl = b.region.toLowerCase().includes('poland') ? 0 : 1;
        return aPl - bPl;
      }),
    [profile.phones]
  );

  const primaryPhone = sortedPhones[0] ?? null;
  const secondaryPhones = sortedPhones.slice(1);

  const sectorCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of content.clients) {
      map.set(c.sector, (map.get(c.sector) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [content.clients]);

  const featuredCerts = useMemo(
    () => content.certifications.filter((c) => c.featured),
    [content.certifications]
  );

  const isPreview = mode === 'preview';
  const pageClass = isPreview
    ? 'print-sheet-card mx-auto flex w-full max-w-[560px] flex-col justify-between bg-white text-[#141923] shadow-xl ring-1 ring-black/10 p-6 sm:p-7 aspect-[210/297] overflow-hidden'
    : 'print-sheet-page flex flex-col justify-between bg-white text-[#141923]';

  const namePrefix = profile.name.slice(0, 5);
  const nameRest = profile.name.slice(5);

  return (
    <div
      className={
        isPreview
          ? 'grid grid-cols-1 gap-6 xl:grid-cols-2'
          : 'print-sheet-root'
      }
    >
      {/* ================================================================
          PAGE 1 — Executive Profile, Value Proposition, Figures & Mandates
          ================================================================ */}
      <article className={`${pageClass} ${isPreview ? '' : 'print-page-break'}`}>
        <div className="space-y-3.5 print:space-y-5">
          {/* Header Identity Strip */}
          <header className="flex items-start justify-between gap-4 border-b border-[#162c5b]/25 pb-3 print:pb-4">
            <div className="min-w-0 flex-1">
              <p className="font-mono-tabular text-[7.5px] uppercase tracking-[0.14em] text-[#8c6d3f] print:text-[9px]">
                Executive Brief · {profile.handle}
              </p>
              <h1 className="mt-0.5 font-display text-[22px] font-medium leading-[1.05] tracking-[-0.015em] text-[#141923] print:text-[30px]">
                <span className="font-bold text-[#162c5b] underline decoration-[#8c6d3f] decoration-[1.2px] underline-offset-[3px]">
                  {namePrefix}
                </span>
                {nameRest}
              </h1>
              <p className="mt-1 text-[8.5px] leading-snug text-[#475569] print:text-[10.5px]">
                {profile.kicker}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono-tabular text-[7.5px] text-[#334155] print:text-[8.8px]">
                {primaryPhone && (
                  <span>
                    <strong className="font-semibold text-[#162c5b]">PL (Primary):</strong>{' '}
                    {primaryPhone.number}
                  </span>
                )}
                {secondaryPhones.map((p) => (
                  <span key={p.number}>
                    {p.region.replace(/\s*[—–-]\s*primary$/i, '').trim()}: {p.number}
                  </span>
                ))}
                <span>{profile.email}</span>
                <span>in/srinivasarunkomandoor</span>
              </div>
            </div>

            <div className="h-[66px] w-[66px] shrink-0 overflow-hidden print:h-[88px] print:w-[88px]">
              <img
                src={portraitGraphiteTransparent}
                alt={profile.name}
                referrerPolicy="no-referrer"
                draggable={false}
                className="h-full w-full object-cover object-center"
              />
            </div>
          </header>

          {/* Headline */}
          <div>
            <h2 className="font-display text-[17.5px] font-medium leading-[1.12] tracking-[-0.015em] text-[#141923] print:text-[23px]">
              {profile.headline}
            </h2>
            <div className="mt-1.5 text-[8.6px] leading-[1.52] text-[#334155] print:text-[10.2px] print:leading-[1.58]">
              <RichTextView value={profile.valueProposition} />
            </div>
          </div>

          {/* 4-Figure Executive Proof Strip */}
          <div className="grid grid-cols-4 gap-3 border-y border-[#d6d3cb] py-2.5 print:gap-5 print:py-4">
            {content.metrics.map((m, i) => (
              <div key={i} className="min-w-0">
                <p className="font-display text-[18px] font-medium leading-none tracking-[-0.02em] text-[#162c5b] tabular-nums print:text-[24px]">
                  {m.value}
                </p>
                <p className="mt-1 text-[8px] font-semibold leading-tight text-[#141923] print:text-[9.5px]">
                  {m.label}
                </p>
                <p className="mt-0.5 text-[7px] leading-snug text-[#5c6676] print:text-[8.2px]">
                  {m.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Metadata Line */}
          <dl className="grid grid-cols-3 gap-3 border-b border-[#e5e2da] pb-2.5 text-[7.5px] print:gap-5 print:pb-3.5 print:text-[9px]">
            <div>
              <dt className="font-mono-tabular uppercase tracking-[0.1em] text-[#8c6d3f]">
                Footprint
              </dt>
              <dd className="mt-0.5 font-medium text-[#141923]">{profile.location}</dd>
            </div>
            <div>
              <dt className="font-mono-tabular uppercase tracking-[0.1em] text-[#8c6d3f]">
                Languages
              </dt>
              <dd className="mt-0.5 text-[#334155]">{profile.languages.join(' · ')}</dd>
            </div>
            <div>
              <dt className="font-mono-tabular uppercase tracking-[0.1em] text-[#8c6d3f]">
                Key Credentials
              </dt>
              <dd className="mt-0.5 text-[#334155]">{profile.credentialLine}</dd>
            </div>
          </dl>

          {/* Executive Summary */}
          <div>
            <p className="font-mono-tabular text-[7.5px] uppercase tracking-[0.12em] text-[#8c6d3f] print:text-[8.8px]">
              01 · Executive Profile
            </p>
            <div className="mt-1 text-[8.4px] leading-[1.52] text-[#334155] print:text-[10px] print:leading-[1.56]">
              <RichTextView value={profile.executiveSummary} />
            </div>
          </div>

          {/* Mandate Pillars Grid */}
          <div>
            <p className="font-mono-tabular text-[7.5px] uppercase tracking-[0.12em] text-[#8c6d3f] print:text-[8.8px]">
              02 · Core Mandate Pillars
            </p>
            <div className="mt-1.5 grid grid-cols-2 gap-x-5 gap-y-2 border-t border-[#d6d3cb] pt-2 print:gap-x-7 print:gap-y-3 print:pt-3">
              {content.mandates.map((pillar) => (
                <div key={pillar.index} className="border-b border-[#ece9e2] pb-2 print:pb-3">
                  <p className="text-[8.5px] font-semibold leading-snug text-[#141923] print:text-[10.2px]">
                    <span className="mr-1.5 font-mono-tabular text-[7.5px] text-[#8c6d3f] print:text-[8.8px]">
                      {pillar.index}
                    </span>
                    {pillar.title}
                  </p>
                  <p className="mt-0.5 text-[7.3px] leading-[1.45] text-[#475569] print:text-[8.8px] print:leading-[1.5]">
                    {pillar.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Page 1 Footer */}
        <footer className="mt-3 flex items-center justify-between border-t border-[#d6d3cb] pt-2 font-mono-tabular text-[6.8px] text-[#64748b] print:text-[8px]">
          <span>© {new Date().getFullYear()} {profile.name} · {profile.handle}</span>
          <span>Current Base: Warsaw, Poland · Page 1 of 2</span>
        </footer>
      </article>

      {/* ================================================================
          PAGE 2 — Realized Programs, Career, Sectors, Honors & Education
          ================================================================ */}
      <article className={pageClass}>
        <div className="space-y-3.5 print:space-y-5">
          {/* Running Header */}
          <header className="flex items-baseline justify-between border-b border-[#162c5b]/25 pb-2 print:pb-3">
            <p className="font-display text-[13.5px] font-medium text-[#141923] print:text-[18px]">
              {profile.name}{' '}
              <span className="font-mono-tabular text-[7.5px] uppercase tracking-[0.12em] text-[#8c6d3f] print:text-[8.8px]">
                · Realized Programs &amp; Ledger
              </span>
            </p>
            <p className="font-mono-tabular text-[7.2px] text-[#475569] print:text-[8.5px]">
              {primaryPhone ? `Warsaw, PL · ${primaryPhone.number}` : profile.email}
            </p>
          </header>

          {/* All Use Cases <-> Realized Programs Table */}
          <div>
            <p className="font-mono-tabular text-[7.5px] uppercase tracking-[0.12em] text-[#8c6d3f] print:text-[8.8px]">
              03 · Use Cases ↔ Realized Programs ({useCases.length})
            </p>
            <table className="mt-1.5 w-full border-collapse text-left text-[7.2px] leading-[1.35] print:text-[8.6px] print:leading-[1.42]">
              <thead>
                <tr className="border-y border-[#162c5b]/25 font-mono-tabular text-[6.6px] uppercase tracking-[0.06em] text-[#5c6676] print:text-[7.6px]">
                  <th className="py-1 pr-2 font-medium w-[18px] print:py-1.5">#</th>
                  <th className="py-1 pr-2 font-medium w-[22%] print:py-1.5">Use Case Mandate</th>
                  <th className="py-1 pr-2 font-medium print:py-1.5">Realized Program</th>
                  <th className="py-1 pr-2 font-medium whitespace-nowrap w-[19%] print:py-1.5">Role / Period</th>
                  <th className="py-1 font-medium w-[22%] print:py-1.5">Outcome Signal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e2da]">
                {useCases.map((item) => (
                  <tr key={item.id} className="align-top">
                    <td className="py-1.5 pr-2 font-mono-tabular text-[#8c6d3f] print:py-2.5">
                      {item.index}
                    </td>
                    <td className="py-1.5 pr-2 font-semibold text-[#141923] print:py-2.5">
                      {item.useCaseLabel}
                    </td>
                    <td className="py-1.5 pr-2 text-[#334155] print:py-2.5">
                      {item.programTitle}
                    </td>
                    <td className="py-1.5 pr-2 font-mono-tabular text-[6.8px] text-[#5c6676] print:py-2.5 print:text-[7.8px]">
                      {item.company} · {item.period}
                    </td>
                    <td className="py-1.5 font-medium text-[#162c5b] print:py-2.5">
                      {item.outcomeSignal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Career Progression Summary */}
          <div>
            <p className="font-mono-tabular text-[7.5px] uppercase tracking-[0.12em] text-[#8c6d3f] print:text-[8.8px]">
              04 · Career Progression
            </p>
            <div className="mt-1 divide-y divide-[#e5e2da] border-t border-[#d6d3cb]">
              {content.career.map((role) => (
                <div
                  key={role.id}
                  className="grid grid-cols-12 items-baseline gap-2 py-1.5 text-[7.4px] print:py-2 print:text-[9px]"
                >
                  <span className="col-span-2 font-mono-tabular text-[6.8px] text-[#5c6676] print:text-[8px]">
                    {role.period}
                  </span>
                  <div className="col-span-7">
                    <span className="font-semibold text-[#141923]">{role.company}</span>
                    <span className="text-[#475569]"> — {role.role}</span>
                  </div>
                  <span className="col-span-3 text-right font-mono-tabular text-[6.7px] text-[#64748b] print:text-[7.8px]">
                    {role.location}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Enterprise Client Sector Breakdown */}
          <div>
            <p className="font-mono-tabular text-[7.5px] uppercase tracking-[0.12em] text-[#8c6d3f] print:text-[8.8px]">
              05 · Enterprise Clients ({content.clients.length} Organizations)
            </p>
            <div className="mt-1.5 grid grid-cols-3 gap-x-4 gap-y-1 border-y border-[#d6d3cb] py-2 text-[7.3px] print:gap-x-6 print:gap-y-1.5 print:py-3 print:text-[8.8px]">
              {sectorCounts.map(([sector, count]) => (
                <div key={sector} className="flex items-baseline justify-between gap-2">
                  <span className="text-[#334155] truncate">{sector}</span>
                  <span className="font-mono-tabular font-semibold text-[#162c5b]">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom 2-Column Ledger: Honors & Certifications | Education */}
          <div className="grid grid-cols-12 gap-5 print:gap-7">
            <div className="col-span-7 space-y-2.5">
              <div>
                <p className="font-mono-tabular text-[7.5px] uppercase tracking-[0.12em] text-[#8c6d3f] print:text-[8.8px]">
                  06 · Selected Honors ({content.honors.length})
                </p>
                <ul className="mt-1 divide-y divide-[#ece9e2] border-t border-[#d6d3cb] text-[7.2px] print:text-[8.6px]">
                  {content.honors.map((h, i) => (
                    <li key={i} className="flex items-baseline justify-between gap-2 py-1 print:py-1.5">
                      <span className="font-medium text-[#141923]">{h.award}</span>
                      <span className="shrink-0 font-mono-tabular text-[6.5px] text-[#64748b] print:text-[7.5px]">
                        {h.issuer} · {h.period}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="col-span-5 space-y-2.5 print:space-y-4">
              <div>
                <p className="font-mono-tabular text-[7.5px] uppercase tracking-[0.12em] text-[#8c6d3f] print:text-[8.8px]">
                  Featured Certifications ({content.certifications.length} Total)
                </p>
                <ul className="mt-1 space-y-0.5 border-t border-[#d6d3cb] pt-1 text-[7px] leading-[1.38] text-[#334155] print:space-y-1 print:pt-2 print:text-[8.4px]">
                  {featuredCerts.map((cert, i) => (
                    <li key={i} className="flex items-baseline gap-1.5">
                      <span className="h-[1px] w-2 shrink-0 bg-[#8c6d3f]" />
                      <span>{cert.name}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-mono-tabular text-[7.5px] uppercase tracking-[0.12em] text-[#8c6d3f] print:text-[8.8px]">
                  Education
                </p>
                <ul className="mt-1 divide-y divide-[#ece9e2] border-t border-[#d6d3cb] text-[7px] print:text-[8.4px]">
                  {content.education.map((edu, i) => (
                    <li key={i} className="flex items-baseline justify-between gap-2 py-1 print:py-1.5">
                      <span className="text-[#141923]">{edu.degree}</span>
                      <span className="shrink-0 font-mono-tabular text-[6.5px] text-[#64748b] print:text-[7.5px]">
                        {edu.year}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <p className="border-t border-[#e5e2da] pt-2 text-[7px] text-[#5c6676] print:pt-3 print:text-[8.4px]">
            Verified peer, client, and executive recommendations published at{' '}
            <span className="font-mono-tabular text-[#162c5b]">
              linkedin.com/in/srinivasarunkomandoor
            </span>
          </p>
        </div>

        {/* Page 2 Footer */}
        <footer className="mt-3 flex items-center justify-between border-t border-[#d6d3cb] pt-2 font-mono-tabular text-[6.8px] text-[#64748b] print:text-[8px]">
          <span>© {new Date().getFullYear()} {profile.name} · {profile.handle}</span>
          <span>Executive Brief · Page 2 of 2</span>
        </footer>
      </article>
    </div>
  );
}

interface ExecutivePrintPreviewModalProps {
  open: boolean;
  content: ExecutiveContent;
  onClose: () => void;
}

export function ExecutivePrintPreviewModal({
  open,
  content,
  onClose,
}: ExecutivePrintPreviewModalProps) {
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

  return (
    <div
      className="no-print fixed inset-0 z-50 flex flex-col bg-black/75 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-preview-title"
    >
      {/* Top Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-5 py-3.5 sm:px-8">
        <div>
          <p className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--accent)]">
            2-Page Printable Brief · Preview
          </p>
          <h2
            id="print-preview-title"
            className="font-display text-[1.35rem] font-medium leading-tight text-[var(--ink)]"
          >
            Executive Dossier (A4 / Letter · 2 Pages)
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-sm bg-[var(--accent)] px-4 py-2 text-[12.5px] font-medium text-[var(--accent-ink)] whitespace-nowrap transition-colors hover:bg-[var(--accent-hover)]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print / Save as PDF</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close print preview"
            className="inline-flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-sm border border-[var(--border-strong)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Scrollable Side-by-Side Paper Sheets */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
        <div className="mx-auto max-w-[1180px]">
          <ExecutivePrintSheet content={content} mode="preview" />
          <p className="mt-4 text-center text-[11.5px] text-white/70">
            Preview only — your live interactive website stays unchanged. Press Print / Save as PDF to test the real 2-page PDF output.
          </p>
        </div>
      </div>
    </div>
  );
}
