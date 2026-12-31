import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  GripVertical,
  Lock,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  DEFAULT_CONTENT,
  type CareerItem,
  type CertificationItem,
  type ClientItem,
  type ClientSector,
  type EducationItem,
  type ExecutiveContent,
  type HonorItem,
  type MandateItem,
  type RecommendationItem,
  type UseCaseProgram,
} from '../data/portfolioData';
import { RichTextEditor } from './RichTextEditor';
import { arrayToBulletHtml } from '../lib/richText';
import { parseLinkedInRecommendationsCsv } from '../lib/linkedinCsv';

export type EditorTab =
  | 'profile'
  | 'figures'
  | 'usecases'
  | 'mandate'
  | 'career'
  | 'honors'
  | 'credentials'
  | 'clients'
  | 'contact'
  | 'recommendations';

interface EditorSectionGroup {
  id: 'overview' | 'use-cases' | 'ledger' | 'footprint';
  label: string;
  tabs: { id: EditorTab; label: string }[];
}

const EDITOR_SECTIONS: EditorSectionGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    tabs: [
      { id: 'profile', label: 'Profile' },
      { id: 'figures', label: 'Figures' },
    ],
  },
  {
    id: 'use-cases',
    label: 'Use Cases',
    tabs: [
      { id: 'usecases', label: 'Use Cases' },
      { id: 'mandate', label: 'Mandate Pillars' },
      { id: 'career', label: 'Career Roles' },
      { id: 'clients', label: 'Sector Clients' },
    ],
  },
  {
    id: 'ledger',
    label: 'Ledger',
    tabs: [
      { id: 'honors', label: 'Honors' },
      { id: 'credentials', label: 'Credentials' },
    ],
  },
  {
    id: 'footprint',
    label: 'Footprint',
    tabs: [
      { id: 'contact', label: 'Contact & Links' },
      { id: 'recommendations', label: 'Recommendations' },
    ],
  },
];

interface OwnerEditorDrawerProps {
  open: boolean;
  initialTab?: EditorTab;
  content: ExecutiveContent;
  hasUnsavedDraft: boolean;
  onChange: (next: ExecutiveContent) => void;
  onReset: () => void;
  onClose: () => void;
  onLockOwner: () => void;
}

const INPUT_CLASS =
  'w-full rounded-sm border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[13px] text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none';
const LABEL_CLASS = 'mb-1 block text-[11px] font-medium text-[var(--ink-muted)]';

const CLIENT_SECTORS: ClientSector[] = [
  'Banking & Insurance',
  'Aviation & Logistics',
  'Energy & Industry',
  'Telecom & Media',
  'Consumer & Retail',
  'Healthcare & Life Sciences',
];

const CERT_GROUPS = ['Architecture', 'Cloud', 'Governance', 'Delivery', 'Data', 'Foundations'];

export function OwnerEditorDrawer({
  open,
  initialTab = 'profile',
  content,
  hasUnsavedDraft,
  onChange,
  onReset,
  onClose,
  onLockOwner,
}: OwnerEditorDrawerProps) {
  const [tab, setTab] = useState<EditorTab>(initialTab);
  const [copiedJson, setCopiedJson] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [newClientName, setNewClientName] = useState('');
  const [newClientSector, setNewClientSector] = useState<ClientSector>('Banking & Insurance');
  const [dragClientIdx, setDragClientIdx] = useState<number | null>(null);
  const [dropClientIdx, setDropClientIdx] = useState<number | null>(null);
  const [compactCareerReorder, setCompactCareerReorder] = useState(false);
  const [dragCareerIdx, setDragCareerIdx] = useState<number | null>(null);
  const [dropCareerIdx, setDropCareerIdx] = useState<number | null>(null);
  const [dragCareerHandleIdx, setDragCareerHandleIdx] = useState<number | null>(null);
  const [dragRecIdx, setDragRecIdx] = useState<number | null>(null);
  const [dropRecIdx, setDropRecIdx] = useState<number | null>(null);
  const [dragRecHandleIdx, setDragRecHandleIdx] = useState<number | null>(null);
  const [dragHonorIdx, setDragHonorIdx] = useState<number | null>(null);
  const [dropHonorIdx, setDropHonorIdx] = useState<number | null>(null);
  const [dragHonorHandleIdx, setDragHonorHandleIdx] = useState<number | null>(null);
  const [recCsvError, setRecCsvError] = useState<string | null>(null);
  const [industriesDraft, setIndustriesDraft] = useState(() =>
    content.profile.industries.join(', ')
  );
  const [languagesDraft, setLanguagesDraft] = useState(() =>
    content.profile.languages.join(', ')
  );
  const [lensFocusDrafts, setLensFocusDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries((content.mandateLenses ?? []).map((l) => [l.id, l.focus.join('\n')]))
  );
  const [useCasePointsDrafts, setUseCasePointsDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      (content.useCases ?? DEFAULT_CONTENT.useCases ?? []).map((u) => [
        u.id,
        u.executionPoints.join('\n'),
      ])
    )
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recCsvInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setIndustriesDraft(content.profile.industries.join(', '));
      setLanguagesDraft(content.profile.languages.join(', '));
      setLensFocusDrafts(
        Object.fromEntries((content.mandateLenses ?? []).map((l) => [l.id, l.focus.join('\n')]))
      );
      setUseCasePointsDrafts(
        Object.fromEntries(
          (content.useCases ?? DEFAULT_CONTENT.useCases ?? []).map((u) => [
            u.id,
            u.executionPoints.join('\n'),
          ])
        )
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialTab]);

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

  const flash = (msg: string) => {
    setStatusNote(msg);
    window.setTimeout(() => setStatusNote(null), 2600);
  };

  const updateProfile = <K extends keyof ExecutiveContent['profile']>(
    key: K,
    value: ExecutiveContent['profile'][K]
  ) => {
    onChange({ ...content, profile: { ...content.profile, [key]: value } });
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'content.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    flash('Downloaded content.json — replace src/data/content.json in GitHub to publish live.');
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(content, null, 2));
      setCopiedJson(true);
      flash('Copied JSON to clipboard.');
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      flash('Copy failed — use Download instead.');
    }
  };

  const handleImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    if (file.size > 2 * 1024 * 1024) {
      setImportError('File is too large (maximum 2 MB allowed).');
      e.target.value = '';
      return;
    }
    if (
      !file.name.toLowerCase().endsWith('.json') &&
      file.type &&
      file.type !== 'application/json'
    ) {
      setImportError('Please select a valid .json file.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result), (key, value) => {
          if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
            return undefined;
          }
          return value;
        }) as ExecutiveContent;
        if (
          !parsed ||
          typeof parsed !== 'object' ||
          !parsed.profile ||
          typeof parsed.profile !== 'object' ||
          !Array.isArray(parsed.career) ||
          !Array.isArray(parsed.mandates) ||
          !Array.isArray(parsed.profile.industries) ||
          !Array.isArray(parsed.profile.languages) ||
          !Array.isArray(parsed.profile.phones)
        ) {
          throw new Error('Invalid schema');
        }
        onChange(parsed);
        setIndustriesDraft(parsed.profile.industries.map(String).join(', '));
        setLanguagesDraft(parsed.profile.languages.map(String).join(', '));
        setLensFocusDrafts(
          Object.fromEntries(
            (Array.isArray(parsed.mandateLenses) ? parsed.mandateLenses : []).map((l) => [
              l.id,
              Array.isArray(l.focus) ? l.focus.join('\n') : '',
            ])
          )
        );
        setUseCasePointsDrafts(
          Object.fromEntries(
            (Array.isArray(parsed.useCases) && parsed.useCases.length > 0
              ? parsed.useCases
              : (DEFAULT_CONTENT.useCases ?? [])
            ).map((u) => [
              u.id,
              Array.isArray(u.executionPoints) ? u.executionPoints.join('\n') : '',
            ])
          )
        );
        flash('Imported draft successfully.');
      } catch {
        setImportError('File is not a valid executive content.json export.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const addMandate = () => {
    const nextIdx = String(content.mandates.length + 1).padStart(2, '0');
    const item: MandateItem = {
      index: nextIdx,
      title: 'New Executive Mandate Pillar',
      summary: 'Concise description of advisory or delivery accountability.',
    };
    onChange({ ...content, mandates: [...content.mandates, item] });
  };

  const reindexUseCases = (items: UseCaseProgram[]): UseCaseProgram[] =>
    items.map((item, i) => ({
      ...item,
      index: String(i + 1).padStart(2, '0'),
    }));

  const currentUseCases: UseCaseProgram[] =
    Array.isArray(content.useCases) && content.useCases.length > 0
      ? content.useCases
      : (DEFAULT_CONTENT.useCases ?? []);

  const addUseCase = () => {
    const id = `use-case-${Date.now()}`;
    const newItem: UseCaseProgram = {
      id,
      index: String(currentUseCases.length + 1).padStart(2, '0'),
      useCaseLabel: 'New Use Case',
      useCasePrompt: 'Describe the client business challenge or executive mandate.',
      programTitle: 'Realized Program Name',
      company: content.career[0]?.company ?? '',
      period: content.career[0]?.period ?? '',
      location: content.career[0]?.location ?? '',
      careerMatch: content.career[0]?.company ?? '',
      mandateIndices: [],
      sectors: [],
      executionPoints: ['Key verified deliverable or scope item.'],
      outcomeSignal: 'Concise factual outcome signal.',
    };
    setUseCasePointsDrafts((prev) => ({
      ...prev,
      [id]: newItem.executionPoints.join('\n'),
    }));
    onChange({
      ...content,
      useCases: reindexUseCases([...currentUseCases, newItem]),
    });
  };

  const updateUseCase = (idx: number, patch: Partial<UseCaseProgram>) => {
    const next = [...currentUseCases];
    next[idx] = { ...next[idx], ...patch };
    onChange({ ...content, useCases: reindexUseCases(next) });
  };

  const moveUseCase = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= currentUseCases.length) return;
    const next = [...currentUseCases];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    onChange({ ...content, useCases: reindexUseCases(next) });
  };

  const removeUseCase = (idx: number) => {
    const removed = currentUseCases[idx];
    const next = currentUseCases.filter((_, i) => i !== idx);
    if (removed) {
      setUseCasePointsDrafts((prev) => {
        const copy = { ...prev };
        delete copy[removed.id];
        return copy;
      });
    }
    onChange({ ...content, useCases: reindexUseCases(next) });
  };

  const addCareer = () => {
    const item: CareerItem = {
      id: `career-${Date.now()}`,
      period: `${new Date().getFullYear()} — Present`,
      company: 'Organization',
      role: 'Executive Role Title',
      location: 'Location',
      summary: 'Brief summary of mandate and scope.',
      highlights: ['Key executive outcome delivered.'],
    };
    onChange({ ...content, career: [item, ...content.career] });
    flash('Added career entry at top.');
  };

  const addHonor = () => {
    const item: HonorItem = {
      award: 'New Executive Recognition',
      issuer: 'Issuing Organization',
      period: String(new Date().getFullYear()),
      detail: 'Concise context for this award or recognition.',
    };
    onChange({ ...content, honors: [item, ...content.honors] });
    flash('Added honor at top.');
  };

  const addCertification = () => {
    const item: CertificationItem = {
      name: 'New Certification',
      issuer: 'Issuing Body',
      group: CERT_GROUPS[0],
      featured: true,
    };
    onChange({ ...content, certifications: [item, ...content.certifications] });
    flash('Added certification at top (featured).');
  };

  const addEducation = () => {
    const item: EducationItem = {
      year: String(new Date().getFullYear()),
      degree: 'Degree or Executive Program',
      institution: 'Institution',
    };
    onChange({ ...content, education: [item, ...content.education] });
    flash('Added academic entry at top.');
  };

  const addClient = () => {
    const clean = newClientName.trim();
    if (!clean) return;
    const item: ClientItem = { name: clean, sector: newClientSector };
    onChange({ ...content, clients: [item, ...content.clients] });
    setNewClientName('');
  };

  const recommendations = content.recommendations ?? [];

  const addRecommendation = () => {
    const item: RecommendationItem = {
      id: `rec-${Date.now()}`,
      author: 'Recommender Name',
      role: 'Role / Title',
      company: 'Organization',
      relationship: '',
      date: '',
      quote: '',
      url: '',
    };
    onChange({ ...content, recommendations: [item, ...recommendations] });
    flash('Added recommendation at top.');
  };

  const handleImportRecCsv = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRecCsvError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const { items, skipped } = parseLinkedInRecommendationsCsv(String(reader.result));
        if (items.length === 0) {
          setRecCsvError('No recommendations with text were found in this CSV file.');
          return;
        }
        const existingKeys = new Set(
          recommendations.map(
            (r) => `${r.author.trim().toLowerCase()}::${r.quote.trim().slice(0, 80).toLowerCase()}`
          )
        );
        const fresh = items.filter((r) => {
          const key = `${r.author.trim().toLowerCase()}::${r.quote.trim().slice(0, 80).toLowerCase()}`;
          if (existingKeys.has(key)) return false;
          existingKeys.add(key);
          return true;
        });
        if (fresh.length === 0) {
          flash('All recommendations from that CSV are already imported.');
          return;
        }
        onChange({ ...content, recommendations: [...fresh, ...recommendations] });
        flash(
          `Imported ${fresh.length} recommendation${fresh.length === 1 ? '' : 's'} from LinkedIn CSV${
            skipped > 0 ? ` (${skipped} skipped)` : ''
          }.`
        );
      } catch (err) {
        setRecCsvError(
          err instanceof Error ? err.message : 'Could not read LinkedIn recommendations CSV.'
        );
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const moveItem = <T,>(list: T[], from: number, to: number): T[] => {
    if (to < 0 || to >= list.length || from === to) return list;
    const next = [...list];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    return next;
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="editor-title"
    >
      <button
        type="button"
        aria-label="Close editor"
        onClick={onClose}
        className="animate-fade-in fixed inset-0 cursor-pointer bg-black/45 backdrop-blur-[2px]"
      />

      <div className="animate-panel-in relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-[var(--border)] bg-[var(--bg)] shadow-2xl">
        {/* Header */}
        <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface)] px-5 md:px-6">
          <div className="min-w-0">
            <h2 id="editor-title" className="font-display text-2xl font-medium text-[var(--ink)] truncate">
              Executive Profile Editor
            </h2>
            <p className="text-[11px] text-[var(--ink-muted)] truncate">
              {hasUnsavedDraft
                ? 'Local browser draft active · Export content.json to publish permanently'
                : 'Showing published content.json'}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onLockOwner}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-sm border border-[var(--border)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lock</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close editor"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm border border-[var(--border)] text-[var(--ink)] hover:border-[var(--accent)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Primary Section Headers matching site navigation */}
        <div className="shrink-0 border-b border-[var(--border)] bg-[var(--bg-subtle)]">
          <div className="flex items-center gap-5 overflow-x-auto px-5 md:px-6">
            {EDITOR_SECTIONS.map((section) => {
              const isActiveSection = section.tabs.some((t) => t.id === tab);
              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => {
                    if (!isActiveSection) setTab(section.tabs[0].id);
                  }}
                  className={`min-h-[44px] cursor-pointer border-b-2 text-[12.5px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    isActiveSection
                      ? 'border-[var(--accent)] text-[var(--ink)]'
                      : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {section.label}
                </button>
              );
            })}
          </div>

          {/* Sub-tabs for the active header */}
          <div className="flex items-center gap-3 overflow-x-auto border-t border-[var(--border)]/70 bg-[var(--bg)]/60 px-5 py-1.5 md:px-6">
            {(
              EDITOR_SECTIONS.find((section) => section.tabs.some((t) => t.id === tab)) ??
              EDITOR_SECTIONS[0]
            ).tabs.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setTab(sub.id)}
                className={`min-h-[30px] cursor-pointer border-b text-[11.5px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  tab === sub.id
                    ? 'border-[var(--rule-bronze)] text-[var(--accent)]'
                    : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 md:px-6">
          {tab === 'profile' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>Full Name</label>
                  <input
                    className={INPUT_CLASS}
                    value={content.profile.name}
                    onChange={(e) => updateProfile('name', e.target.value)}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Initials</label>
                  <input
                    className={INPUT_CLASS}
                    value={content.profile.initials}
                    onChange={(e) => updateProfile('initials', e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Portrait Image URL</label>
                  <input
                    className={INPUT_CLASS}
                    value={content.profile.avatarUrl}
                    onChange={(e) => updateProfile('avatarUrl', e.target.value)}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Executive Brief PDF URL</label>
                  <input
                    className={INPUT_CLASS}
                    value={content.profile.briefPdfUrl}
                    onChange={(e) => updateProfile('briefPdfUrl', e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className={LABEL_CLASS}>Kicker Line</label>
                <input
                  className={INPUT_CLASS}
                  value={content.profile.kicker}
                  onChange={(e) => updateProfile('kicker', e.target.value)}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Headline</label>
                <input
                  className={INPUT_CLASS}
                  value={content.profile.headline}
                  onChange={(e) => updateProfile('headline', e.target.value)}
                />
              </div>
              <RichTextEditor
                label="Executive Value Proposition"
                value={content.profile.valueProposition}
                onChange={(next) => updateProfile('valueProposition', next)}
                minRows={4}
                placeholder="Write executive value proposition…"
              />
              <RichTextEditor
                label="Executive Summary"
                value={content.profile.executiveSummary}
                onChange={(next) => updateProfile('executiveSummary', next)}
                minRows={5}
                placeholder="Write executive summary…"
              />
              <div>
                <label className={LABEL_CLASS}>Certification Line (Dossier)</label>
                <input
                  className={INPUT_CLASS}
                  placeholder="TOGAF® 9 · CGEIT · Azure Solutions Architect · DORA"
                  value={content.profile.credentialLine}
                  onChange={(e) => updateProfile('credentialLine', e.target.value)}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Operating Footprint</label>
                <input
                  className={INPUT_CLASS}
                  value={content.profile.location}
                  onChange={(e) => updateProfile('location', e.target.value)}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>
                  Exposure / Industries (separate with commas or ·)
                </label>
                <textarea
                  rows={2}
                  className={INPUT_CLASS}
                  value={industriesDraft}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setIndustriesDraft(raw);
                    updateProfile(
                      'industries',
                      raw
                        .split(/[·,]/)
                        .map((s) => s.trim())
                        .filter(Boolean)
                    );
                  }}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>
                  Languages (separate with commas or ·)
                </label>
                <input
                  className={INPUT_CLASS}
                  value={languagesDraft}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setLanguagesDraft(raw);
                    updateProfile(
                      'languages',
                      raw
                        .split(/[·,]/)
                        .map((s) => s.trim())
                        .filter(Boolean)
                    );
                  }}
                />
              </div>
            </div>
          )}

          {tab === 'contact' && (
            <div className="space-y-4">
              <div>
                <label className={LABEL_CLASS}>Operating Footprint</label>
                <input
                  className={INPUT_CLASS}
                  value={content.profile.location}
                  onChange={(e) => updateProfile('location', e.target.value)}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Email</label>
                <input
                  className={INPUT_CLASS}
                  value={content.profile.email}
                  onChange={(e) => updateProfile('email', e.target.value)}
                />
              </div>
              <div className="space-y-3">
                <p className={LABEL_CLASS}>Phone Numbers</p>
                {content.profile.phones.map((phone, idx) => (
                  <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <div>
                      <label className={LABEL_CLASS}>Region</label>
                      <input
                        className={INPUT_CLASS}
                        value={phone.region}
                        onChange={(e) => {
                          const next = [...content.profile.phones];
                          next[idx] = { ...next[idx], region: e.target.value };
                          updateProfile('phones', next);
                        }}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={LABEL_CLASS}>Phone</label>
                      <input
                        className={INPUT_CLASS}
                        value={phone.number}
                        onChange={(e) => {
                          const next = [...content.profile.phones];
                          next[idx] = { ...next[idx], number: e.target.value };
                          updateProfile('phones', next);
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-4 pt-2 border-t border-[var(--border)]">
                <div>
                  <label className={LABEL_CLASS}>LinkedIn URL</label>
                  <input
                    className={INPUT_CLASS}
                    value={content.profile.linkedin}
                    onChange={(e) => updateProfile('linkedin', e.target.value)}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>GitHub URL</label>
                  <input
                    className={INPUT_CLASS}
                    value={content.profile.github}
                    onChange={(e) => updateProfile('github', e.target.value)}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Website URL</label>
                  <input
                    className={INPUT_CLASS}
                    value={content.profile.website}
                    onChange={(e) => updateProfile('website', e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {tab === 'figures' && (
            <div className="space-y-4">
              {content.metrics.map((m, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-3 border border-[var(--border)] bg-[var(--surface)] p-4 sm:grid-cols-3"
                >
                  <div>
                    <label className={LABEL_CLASS}>Value</label>
                    <input
                      className={INPUT_CLASS}
                      value={m.value}
                      onChange={(e) => {
                        const next = [...content.metrics];
                        next[idx] = { ...next[idx], value: e.target.value };
                        onChange({ ...content, metrics: next });
                      }}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Label</label>
                    <input
                      className={INPUT_CLASS}
                      value={m.label}
                      onChange={(e) => {
                        const next = [...content.metrics];
                        next[idx] = { ...next[idx], label: e.target.value };
                        onChange({ ...content, metrics: next });
                      }}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Detail</label>
                    <input
                      className={INPUT_CLASS}
                      value={m.detail}
                      onChange={(e) => {
                        const next = [...content.metrics];
                        next[idx] = { ...next[idx], detail: e.target.value };
                        onChange({ ...content, metrics: next });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'usecases' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12px] text-[var(--ink-muted)]">
                  {currentUseCases.length} use case{currentUseCases.length === 1 ? '' : 's'} shown live
                </span>
                <button
                  type="button"
                  onClick={addUseCase}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-sm border border-[var(--accent)] px-3 py-1 text-[12px] font-medium text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Use Case</span>
                </button>
              </div>

              {currentUseCases.map((item, idx) => {
                const availableSectors = Array.from(
                  new Set(content.clients.map((c) => c.sector))
                );
                const draftPoints =
                  useCasePointsDrafts[item.id] ?? item.executionPoints.join('\n');

                return (
                  <div
                    key={item.id}
                    className="space-y-3 border border-[var(--border)] bg-[var(--bg)]/50 p-4"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--border)]/70 pb-2.5">
                      <span className="font-mono-tabular text-[11.5px] font-medium text-[var(--accent)]">
                        {item.index} · {item.useCaseLabel || 'Untitled Use Case'}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveUseCase(idx, -1)}
                          disabled={idx === 0}
                          aria-label={`Move ${item.useCaseLabel} up`}
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-sm border border-[var(--border)] text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveUseCase(idx, 1)}
                          disabled={idx === currentUseCases.length - 1}
                          aria-label={`Move ${item.useCaseLabel} down`}
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-sm border border-[var(--border)] text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeUseCase(idx)}
                          aria-label={`Delete ${item.useCaseLabel}`}
                          className="ml-1 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-sm border border-[var(--border)] text-[var(--ink-muted)] hover:border-red-500 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={LABEL_CLASS}>Use Case Label</label>
                        <input
                          className={INPUT_CLASS}
                          value={item.useCaseLabel}
                          onChange={(e) =>
                            updateUseCase(idx, { useCaseLabel: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Realized Program Title</label>
                        <input
                          className={INPUT_CLASS}
                          value={item.programTitle}
                          onChange={(e) =>
                            updateUseCase(idx, { programTitle: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className={LABEL_CLASS}>Company</label>
                        <input
                          className={INPUT_CLASS}
                          value={item.company}
                          onChange={(e) =>
                            updateUseCase(idx, { company: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Period</label>
                        <input
                          className={INPUT_CLASS}
                          value={item.period}
                          onChange={(e) =>
                            updateUseCase(idx, { period: e.target.value })
                          }
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Location</label>
                        <input
                          className={INPUT_CLASS}
                          value={item.location}
                          onChange={(e) =>
                            updateUseCase(idx, { location: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Business Challenge</label>
                      <textarea
                        rows={2}
                        className={INPUT_CLASS}
                        value={item.useCasePrompt}
                        onChange={(e) =>
                          updateUseCase(idx, { useCasePrompt: e.target.value })
                        }
                      />
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Outcome Signal</label>
                      <input
                        className={INPUT_CLASS}
                        value={item.outcomeSignal}
                        onChange={(e) =>
                          updateUseCase(idx, { outcomeSignal: e.target.value })
                        }
                      />
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>
                        Executed Scope &amp; Deliverables (one bullet per line)
                      </label>
                      <textarea
                        rows={4}
                        className={INPUT_CLASS}
                        value={draftPoints}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setUseCasePointsDrafts((prev) => ({
                            ...prev,
                            [item.id]: raw,
                          }));
                          updateUseCase(idx, {
                            executionPoints: raw
                              .split('\n')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          });
                        }}
                      />
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Linked Career Role Record</label>
                      <select
                        className={INPUT_CLASS}
                        value={item.careerMatch}
                        onChange={(e) =>
                          updateUseCase(idx, { careerMatch: e.target.value })
                        }
                      >
                        <option value="">None</option>
                        {content.career.map((c) => (
                          <option key={c.id} value={c.company}>
                            {c.company} ({c.period})
                          </option>
                        ))}
                        {item.careerMatch &&
                          !content.career.some((c) =>
                            c.company.toLowerCase().includes(item.careerMatch.toLowerCase())
                          ) && (
                            <option value={item.careerMatch}>{item.careerMatch}</option>
                          )}
                      </select>
                    </div>

                    <div>
                      <p className={LABEL_CLASS}>Aligned Mandate Pillars</p>
                      <div className="flex flex-wrap gap-1.5">
                        {content.mandates.map((m) => {
                          const selected = item.mandateIndices.includes(m.index);
                          return (
                            <button
                              key={m.index}
                              type="button"
                              onClick={() => {
                                const nextIndices = selected
                                  ? item.mandateIndices.filter((v) => v !== m.index)
                                  : [...item.mandateIndices, m.index].sort();
                                updateUseCase(idx, { mandateIndices: nextIndices });
                              }}
                              className={`cursor-pointer border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                selected
                                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--accent)]'
                              }`}
                            >
                              {m.index} · {m.title}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p className={LABEL_CLASS}>Applicable Client Sectors</p>
                      <div className="flex flex-wrap gap-1.5">
                        {availableSectors.map((sector) => {
                          const selected = item.sectors.includes(sector);
                          return (
                            <button
                              key={sector}
                              type="button"
                              onClick={() => {
                                const nextSectors = selected
                                  ? item.sectors.filter((s) => s !== sector)
                                  : [...item.sectors, sector];
                                updateUseCase(idx, { sectors: nextSectors });
                              }}
                              className={`cursor-pointer border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                selected
                                  ? 'border-[var(--rule-bronze)] bg-[var(--rule-bronze)] text-white'
                                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--rule-bronze)]'
                              }`}
                            >
                              {sector}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'mandate' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-[var(--ink-muted)]">
                  {content.mandates.length} mandate pillars
                </span>
                <button
                  type="button"
                  onClick={addMandate}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-sm border border-[var(--accent)] px-3 py-1 text-[12px] font-medium text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Pillar</span>
                </button>
              </div>
              {content.mandates.map((m, idx) => (
                <div key={idx} className="space-y-2.5 border border-[var(--border)] bg-[var(--surface)] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-[12px] text-[var(--accent)]">{m.index}</span>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...content,
                          mandates: content.mandates.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label={`Remove ${m.title}`}
                      className="cursor-pointer p-1 text-[var(--ink-muted)] hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <input
                    className={INPUT_CLASS}
                    value={m.title}
                    onChange={(e) => {
                      const next = [...content.mandates];
                      next[idx] = { ...next[idx], title: e.target.value };
                      onChange({ ...content, mandates: next });
                    }}
                  />
                  <RichTextEditor
                    compact
                    minRows={2}
                    value={m.summary}
                    placeholder="Mandate pillar summary…"
                    onChange={(nextHtml) => {
                      const next = [...content.mandates];
                      next[idx] = { ...next[idx], summary: nextHtml };
                      onChange({ ...content, mandates: next });
                    }}
                  />
                </div>
              ))}

              {/* Audience Perspectives (Sample 1 Switcher Tabs) */}
              <div className="space-y-4 border-t border-[var(--border)] pt-6">
                <div>
                  <h3 className="text-[13px] font-semibold text-[var(--ink)]">
                    Audience Perspectives ({(content.mandateLenses ?? []).length})
                  </h3>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    Controls the perspective tabs above the Mandate pillars and which pillars they
                    highlight.
                  </p>
                </div>
                {(content.mandateLenses ?? []).map((lens, idx) => (
                  <div
                    key={lens.id}
                    className="space-y-3 border border-[var(--border)] bg-[var(--surface)] p-4"
                  >
                    <input
                      className={INPUT_CLASS}
                      placeholder="Tab label"
                      value={lens.label}
                      onChange={(e) => {
                        const next = [...(content.mandateLenses ?? [])];
                        next[idx] = { ...next[idx], label: e.target.value };
                        onChange({ ...content, mandateLenses: next });
                      }}
                    />
                    <input
                      className={INPUT_CLASS}
                      placeholder="Perspective headline"
                      value={lens.headline}
                      onChange={(e) => {
                        const next = [...(content.mandateLenses ?? [])];
                        next[idx] = { ...next[idx], headline: e.target.value };
                        onChange({ ...content, mandateLenses: next });
                      }}
                    />
                    <RichTextEditor
                      compact
                      minRows={2}
                      value={lens.summary}
                      placeholder="Perspective summary…"
                      onChange={(nextHtml) => {
                        const next = [...(content.mandateLenses ?? [])];
                        next[idx] = { ...next[idx], summary: nextHtml };
                        onChange({ ...content, mandateLenses: next });
                      }}
                    />
                    <div>
                      <label className={LABEL_CLASS}>Primary Focus Areas (one per line)</label>
                      <textarea
                        rows={3}
                        className={INPUT_CLASS}
                        value={lensFocusDrafts[lens.id] ?? lens.focus.join('\n')}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setLensFocusDrafts((prev) => ({ ...prev, [lens.id]: raw }));
                          const next = [...(content.mandateLenses ?? [])];
                          next[idx] = {
                            ...next[idx],
                            focus: raw
                              .split('\n')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          };
                          onChange({ ...content, mandateLenses: next });
                        }}
                      />
                    </div>
                    <div>
                      <span className={LABEL_CLASS}>Highlighted Mandate Pillars</span>
                      <div className="flex flex-wrap gap-1.5">
                        {content.mandates.map((m) => {
                          const active = lens.mandateIndices.includes(m.index);
                          return (
                            <button
                              key={m.index}
                              type="button"
                              aria-pressed={active}
                              onClick={() => {
                                const next = [...(content.mandateLenses ?? [])];
                                const set = new Set(next[idx].mandateIndices);
                                if (set.has(m.index)) set.delete(m.index);
                                else set.add(m.index);
                                next[idx] = {
                                  ...next[idx],
                                  mandateIndices: Array.from(set).sort(),
                                };
                                onChange({ ...content, mandateLenses: next });
                              }}
                              className={`font-mono-tabular cursor-pointer rounded-sm border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                active
                                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                                  : 'border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                              }`}
                            >
                              {m.index}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'career' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12px] text-[var(--ink-muted)]">
                  {content.career.length} career milestones
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCompactCareerReorder((v) => !v);
                      setDragCareerIdx(null);
                      setDropCareerIdx(null);
                      setDragCareerHandleIdx(null);
                    }}
                    className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-sm border px-3 py-1 text-[12px] font-medium transition-colors ${
                      compactCareerReorder
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border)] text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{compactCareerReorder ? 'Done Reordering' : 'Reorder List'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCompactCareerReorder(false);
                      addCareer();
                    }}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-sm border border-[var(--accent)] px-3 py-1 text-[12px] font-medium text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Role</span>
                  </button>
                </div>
              </div>
              <p className="text-[11.5px] text-[var(--ink-muted)]">
                Drag any milestone by its handle or use the arrows to reorder. The top entry appears
                on the right (latest) of the Career Journey horizon.
              </p>

              {compactCareerReorder ? (
                <div className="divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
                  {content.career.map((item, idx) => {
                    const isDragging = dragCareerIdx === idx;
                    const isDropTarget =
                      dropCareerIdx === idx && dragCareerIdx !== null && dragCareerIdx !== idx;
                    const dropAbove = isDropTarget && dragCareerIdx > idx;
                    const dropBelow = isDropTarget && dragCareerIdx < idx;

                    return (
                      <div
                        key={item.id}
                        draggable
                        onDragStart={(e) => {
                          setDragCareerIdx(idx);
                          e.dataTransfer.effectAllowed = 'move';
                          try {
                            e.dataTransfer.setData('text/plain', String(idx));
                          } catch {
                            // Ignore browsers blocking setData
                          }
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                          if (dropCareerIdx !== idx) {
                            setDropCareerIdx(idx);
                          }
                        }}
                        onDragLeave={(e) => {
                          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                            if (dropCareerIdx === idx) setDropCareerIdx(null);
                          }
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          const fromIdx = dragCareerIdx;
                          setDragCareerIdx(null);
                          setDropCareerIdx(null);
                          if (fromIdx === null || fromIdx === idx) return;
                          onChange({
                            ...content,
                            career: moveItem(content.career, fromIdx, idx),
                          });
                        }}
                        onDragEnd={() => {
                          setDragCareerIdx(null);
                          setDropCareerIdx(null);
                        }}
                        className={`group flex items-center justify-between gap-2 px-3 py-2.5 text-[13px] transition-colors ${
                          isDragging
                            ? 'bg-[var(--bg-subtle)] opacity-45'
                            : 'hover:bg-[var(--surface-hover)]'
                        } ${
                          dropAbove
                            ? 'border-t-2 border-t-[var(--accent)]'
                            : dropBelow
                              ? 'border-b-2 border-b-[var(--accent)]'
                              : ''
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            title="Drag to reorder"
                            aria-label={`Drag to reorder ${item.company}`}
                            className="inline-flex h-7 w-5 shrink-0 cursor-grab items-center justify-center text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink)] active:cursor-grabbing"
                          >
                            <GripVertical className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-baseline gap-x-2">
                              <span className="font-mono-tabular text-[11px] text-[var(--accent)]">
                                {item.period}
                              </span>
                              <span className="truncate font-medium text-[var(--ink)]">
                                {item.company}
                              </span>
                            </div>
                            <p className="truncate text-[11.5px] text-[var(--ink-muted)]">
                              {item.role}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center rounded-sm border border-[var(--border)]">
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...content,
                                career: moveItem(content.career, idx, idx - 1),
                              })
                            }
                            disabled={idx === 0}
                            aria-label={`Move ${item.company} up`}
                            title="Move up (later on timeline)"
                            className="inline-flex h-7 w-6 cursor-pointer items-center justify-center text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <ArrowUp className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...content,
                                career: moveItem(content.career, idx, idx + 1),
                              })
                            }
                            disabled={idx === content.career.length - 1}
                            aria-label={`Move ${item.company} down`}
                            title="Move down (earlier on timeline)"
                            className="inline-flex h-7 w-6 cursor-pointer items-center justify-center border-l border-[var(--border)] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <ArrowDown className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                content.career.map((item, idx) => {
                  const isDragging = dragCareerIdx === idx;
                  const isDropTarget =
                    dropCareerIdx === idx && dragCareerIdx !== null && dragCareerIdx !== idx;
                  const dropAbove = isDropTarget && dragCareerIdx > idx;
                  const dropBelow = isDropTarget && dragCareerIdx < idx;

                  return (
                    <div
                      key={item.id}
                      draggable={dragCareerHandleIdx === idx}
                      onDragStart={(e) => {
                        if (dragCareerHandleIdx !== idx) {
                          e.preventDefault();
                          return;
                        }
                        setDragCareerIdx(idx);
                        e.dataTransfer.effectAllowed = 'move';
                        try {
                          e.dataTransfer.setData('text/plain', String(idx));
                        } catch {
                          // Ignore browsers blocking setData
                        }
                      }}
                      onDragOver={(e) => {
                        if (dragCareerIdx === null) return;
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                        if (dropCareerIdx !== idx) {
                          setDropCareerIdx(idx);
                        }
                      }}
                      onDragLeave={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                          if (dropCareerIdx === idx) setDropCareerIdx(null);
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const fromIdx = dragCareerIdx;
                        setDragCareerIdx(null);
                        setDropCareerIdx(null);
                        setDragCareerHandleIdx(null);
                        if (fromIdx === null || fromIdx === idx) return;
                        onChange({
                          ...content,
                          career: moveItem(content.career, fromIdx, idx),
                        });
                      }}
                      onDragEnd={() => {
                        setDragCareerIdx(null);
                        setDropCareerIdx(null);
                        setDragCareerHandleIdx(null);
                      }}
                      className={`space-y-3 border border-[var(--border)] bg-[var(--surface)] p-4 transition-opacity ${
                        isDragging ? 'opacity-45' : ''
                      } ${
                        dropAbove
                          ? 'border-t-2 border-t-[var(--accent)]'
                          : dropBelow
                            ? 'border-b-2 border-b-[var(--accent)]'
                            : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span
                            title="Drag to reorder"
                            aria-label={`Drag to reorder ${item.company}`}
                            onMouseDown={() => setDragCareerHandleIdx(idx)}
                            onMouseUp={() => setDragCareerHandleIdx(null)}
                            onTouchStart={() => setDragCareerHandleIdx(idx)}
                            onTouchEnd={() => setDragCareerHandleIdx(null)}
                            className="inline-flex h-7 w-5 shrink-0 cursor-grab items-center justify-center text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] active:cursor-grabbing"
                          >
                            <GripVertical className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <span className="font-mono-tabular truncate text-[12px] text-[var(--accent)]">
                            {item.period}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <div className="flex items-center rounded-sm border border-[var(--border)]">
                            <button
                              type="button"
                              onClick={() =>
                                onChange({
                                  ...content,
                                  career: moveItem(content.career, idx, idx - 1),
                                })
                              }
                              disabled={idx === 0}
                              aria-label={`Move ${item.company} up`}
                              title="Move up (later on timeline)"
                              className="inline-flex h-7 w-6 cursor-pointer items-center justify-center text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onChange({
                                  ...content,
                                  career: moveItem(content.career, idx, idx + 1),
                                })
                              }
                              disabled={idx === content.career.length - 1}
                              aria-label={`Move ${item.company} down`}
                              title="Move down (earlier on timeline)"
                              className="inline-flex h-7 w-6 cursor-pointer items-center justify-center border-l border-[var(--border)] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...content,
                                career: content.career.filter((_, i) => i !== idx),
                              })
                            }
                            aria-label={`Delete ${item.company}`}
                            className="cursor-pointer p-1 text-[var(--ink-muted)] hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      className={INPUT_CLASS}
                      placeholder="Company"
                      value={item.company}
                      onChange={(e) => {
                        const next = [...content.career];
                        next[idx] = { ...next[idx], company: e.target.value };
                        onChange({ ...content, career: next });
                      }}
                    />
                    <input
                      className={INPUT_CLASS}
                      placeholder="Period"
                      value={item.period}
                      onChange={(e) => {
                        const next = [...content.career];
                        next[idx] = { ...next[idx], period: e.target.value };
                        onChange({ ...content, career: next });
                      }}
                    />
                    <input
                      className={INPUT_CLASS}
                      placeholder="Location"
                      value={item.location}
                      onChange={(e) => {
                        const next = [...content.career];
                        next[idx] = { ...next[idx], location: e.target.value };
                        onChange({ ...content, career: next });
                      }}
                    />
                  </div>
                  <input
                    className={INPUT_CLASS}
                    placeholder="Role title"
                    value={item.role}
                    onChange={(e) => {
                      const next = [...content.career];
                      next[idx] = { ...next[idx], role: e.target.value };
                      onChange({ ...content, career: next });
                    }}
                  />
                  <RichTextEditor
                    compact
                    minRows={3}
                    value={item.summary}
                    placeholder="Role summary…"
                    onChange={(nextHtml) => {
                      const next = [...content.career];
                      next[idx] = { ...next[idx], summary: nextHtml };
                      onChange({ ...content, career: next });
                    }}
                  />
                  <div className="border-t border-[var(--border)] pt-3">
                    <RichTextEditor
                      label="Highlights"
                      minRows={4}
                      value={item.highlightsRich ?? arrayToBulletHtml(item.highlights)}
                      placeholder="Add bullet points, bold metrics, justified prose, or links…"
                      onChange={(nextHtml) => {
                        const next = [...content.career];
                        next[idx] = {
                          ...next[idx],
                          highlightsRich: nextHtml,
                        };
                        onChange({ ...content, career: next });
                      }}
                    />
                  </div>
                  </div>
                );
              })
              )}
            </div>
          )}

          {tab === 'honors' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-[var(--ink-muted)]">
                  {content.honors.length} selected honors
                </span>
                <button
                  type="button"
                  onClick={addHonor}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-sm border border-[var(--accent)] px-3 py-1 text-[12px] font-medium text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Honor</span>
                </button>
              </div>
              {content.honors.map((h, idx) => {
                const isDragging = dragHonorIdx === idx;
                const isDropTarget =
                  dropHonorIdx === idx && dragHonorIdx !== null && dragHonorIdx !== idx;
                const dropAbove = isDropTarget && dragHonorIdx > idx;
                const dropBelow = isDropTarget && dragHonorIdx < idx;

                return (
                <div
                  key={idx}
                  draggable={dragHonorHandleIdx === idx}
                  onDragStart={(e) => {
                    if (dragHonorHandleIdx !== idx) {
                      e.preventDefault();
                      return;
                    }
                    setDragHonorIdx(idx);
                    e.dataTransfer.effectAllowed = 'move';
                    try {
                      e.dataTransfer.setData('text/plain', String(idx));
                    } catch {
                      // Ignore browsers blocking setData
                    }
                  }}
                  onDragOver={(e) => {
                    if (dragHonorIdx === null) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    if (dropHonorIdx !== idx) setDropHonorIdx(idx);
                  }}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                      if (dropHonorIdx === idx) setDropHonorIdx(null);
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const fromIdx = dragHonorIdx;
                    setDragHonorIdx(null);
                    setDropHonorIdx(null);
                    setDragHonorHandleIdx(null);
                    if (fromIdx === null || fromIdx === idx) return;
                    onChange({
                      ...content,
                      honors: moveItem(content.honors, fromIdx, idx),
                    });
                  }}
                  onDragEnd={() => {
                    setDragHonorIdx(null);
                    setDropHonorIdx(null);
                    setDragHonorHandleIdx(null);
                  }}
                  className={`space-y-2 border border-[var(--border)] bg-[var(--surface)] p-4 transition-opacity ${
                    isDragging ? 'opacity-45' : ''
                  } ${
                    dropAbove
                      ? 'border-t-2 border-t-[var(--accent)]'
                      : dropBelow
                        ? 'border-b-2 border-b-[var(--accent)]'
                        : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span
                        title="Drag to reorder"
                        aria-label={`Drag to reorder ${h.award}`}
                        onMouseDown={() => setDragHonorHandleIdx(idx)}
                        onMouseUp={() => setDragHonorHandleIdx(null)}
                        onTouchStart={() => setDragHonorHandleIdx(idx)}
                        onTouchEnd={() => setDragHonorHandleIdx(null)}
                        className="inline-flex h-7 w-5 shrink-0 cursor-grab items-center justify-center text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] active:cursor-grabbing"
                      >
                        <GripVertical className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="font-mono-tabular truncate text-[12px] text-[var(--accent)]">
                        {h.period}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <div className="flex items-center rounded-sm border border-[var(--border)]">
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...content,
                              honors: moveItem(content.honors, idx, idx - 1),
                            })
                          }
                          disabled={idx === 0}
                          aria-label={`Move ${h.award} up`}
                          title="Move up"
                          className="inline-flex h-7 w-6 cursor-pointer items-center justify-center text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...content,
                              honors: moveItem(content.honors, idx, idx + 1),
                            })
                          }
                          disabled={idx === content.honors.length - 1}
                          aria-label={`Move ${h.award} down`}
                          title="Move down"
                          className="inline-flex h-7 w-6 cursor-pointer items-center justify-center border-l border-[var(--border)] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onChange({ ...content, honors: content.honors.filter((_, i) => i !== idx) })
                        }
                        aria-label={`Remove ${h.award}`}
                        className="cursor-pointer p-1 text-[var(--ink-muted)] hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <input
                    className={INPUT_CLASS}
                    placeholder="Award title"
                    value={h.award}
                    onChange={(e) => {
                      const next = [...content.honors];
                      next[idx] = { ...next[idx], award: e.target.value };
                      onChange({ ...content, honors: next });
                    }}
                  />
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      className={`${INPUT_CLASS} sm:col-span-2`}
                      placeholder="Issuer"
                      value={h.issuer}
                      onChange={(e) => {
                        const next = [...content.honors];
                        next[idx] = { ...next[idx], issuer: e.target.value };
                        onChange({ ...content, honors: next });
                      }}
                    />
                    <input
                      className={INPUT_CLASS}
                      placeholder="Period / Year"
                      value={h.period}
                      onChange={(e) => {
                        const next = [...content.honors];
                        next[idx] = { ...next[idx], period: e.target.value };
                        onChange({ ...content, honors: next });
                      }}
                    />
                  </div>
                  <RichTextEditor
                    compact
                    minRows={2}
                    value={h.detail}
                    placeholder="Context…"
                    onChange={(nextHtml) => {
                      const next = [...content.honors];
                      next[idx] = { ...next[idx], detail: nextHtml };
                      onChange({ ...content, honors: next });
                    }}
                  />
                  <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-12">
                    <div className="sm:col-span-8">
                      <label className={LABEL_CLASS}>Hyperlink URL (optional)</label>
                      <input
                        type="url"
                        className={INPUT_CLASS}
                        placeholder="https://example.com/award-citation"
                        value={h.url ?? ''}
                        onChange={(e) => {
                          const next = [...content.honors];
                          next[idx] = { ...next[idx], url: e.target.value };
                          onChange({ ...content, honors: next });
                        }}
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <label className={LABEL_CLASS}>Link label</label>
                      <input
                        type="text"
                        className={INPUT_CLASS}
                        placeholder="View reference"
                        value={h.linkLabel ?? ''}
                        onChange={(e) => {
                          const next = [...content.honors];
                          next[idx] = { ...next[idx], linkLabel: e.target.value };
                          onChange({ ...content, honors: next });
                        }}
                      />
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          )}

          {tab === 'credentials' && (
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-[13px] font-semibold text-[var(--ink)]">
                      Certifications ({content.certifications.length})
                    </h3>
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      Starred entries appear in the default Featured view.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addCertification}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-sm border border-[var(--accent)] px-3 py-1 text-[12px] font-medium text-[var(--accent)] whitespace-nowrap shrink-0 hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Certification</span>
                  </button>
                </div>
                {content.certifications.map((cert, idx) => (
                  <div
                    key={idx}
                    className="space-y-2 border border-[var(--border)] bg-[var(--surface)] p-3"
                  >
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                      <input
                        className={`${INPUT_CLASS} sm:col-span-7`}
                        placeholder="Certification name"
                        value={cert.name}
                        onChange={(e) => {
                          const next = [...content.certifications];
                          next[idx] = { ...next[idx], name: e.target.value };
                          onChange({ ...content, certifications: next });
                        }}
                      />
                      <input
                        className={`${INPUT_CLASS} sm:col-span-5`}
                        placeholder="Issuer"
                        value={cert.issuer}
                        onChange={(e) => {
                          const next = [...content.certifications];
                          next[idx] = { ...next[idx], issuer: e.target.value };
                          onChange({ ...content, certifications: next });
                        }}
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <select
                        className={`${INPUT_CLASS} w-auto py-1.5 text-[12px]`}
                        value={cert.group}
                        onChange={(e) => {
                          const next = [...content.certifications];
                          next[idx] = { ...next[idx], group: e.target.value };
                          onChange({ ...content, certifications: next });
                        }}
                      >
                        {!CERT_GROUPS.includes(cert.group) && (
                          <option value={cert.group}>{cert.group}</option>
                        )}
                        {CERT_GROUPS.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                      <div className="flex items-center gap-1.5">
                        <div className="flex items-center rounded-sm border border-[var(--border)]">
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...content,
                                certifications: moveItem(content.certifications, idx, idx - 1),
                              })
                            }
                            disabled={idx === 0}
                            aria-label={`Move ${cert.name} up`}
                            title="Move up"
                            className="inline-flex h-8 w-7 cursor-pointer items-center justify-center text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...content,
                                certifications: moveItem(content.certifications, idx, idx + 1),
                              })
                            }
                            disabled={idx === content.certifications.length - 1}
                            aria-label={`Move ${cert.name} down`}
                            title="Move down"
                            className="inline-flex h-8 w-7 cursor-pointer items-center justify-center border-l border-[var(--border)] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...content.certifications];
                            next[idx] = { ...next[idx], featured: !next[idx].featured };
                            onChange({ ...content, certifications: next });
                          }}
                          aria-pressed={cert.featured}
                          className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-sm border px-2.5 text-[11px] font-medium ${
                            cert.featured
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'border-[var(--border)] text-[var(--ink-muted)]'
                          }`}
                        >
                          <Star
                            className={`h-3 w-3 ${cert.featured ? 'fill-current' : ''}`}
                            aria-hidden="true"
                          />
                          <span>{cert.featured ? 'Featured' : 'Feature'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...content,
                              certifications: content.certifications.filter((_, i) => i !== idx),
                            })
                          }
                          aria-label={`Delete ${cert.name}`}
                          className="cursor-pointer p-1.5 text-[var(--ink-muted)] hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 border-t border-[var(--border)] pt-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[13px] font-semibold text-[var(--ink)]">
                    Academics ({content.education.length})
                  </h3>
                  <button
                    type="button"
                    onClick={addEducation}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-sm border border-[var(--accent)] px-3 py-1 text-[12px] font-medium text-[var(--accent)] whitespace-nowrap shrink-0 hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Academic</span>
                  </button>
                </div>
                {content.education.map((edu, idx) => (
                  <div
                    key={idx}
                    className="space-y-2 border border-[var(--border)] bg-[var(--surface)] p-3"
                  >
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                      <input
                        className={`${INPUT_CLASS} sm:col-span-2`}
                        placeholder="Year"
                        value={edu.year}
                        onChange={(e) => {
                          const next = [...content.education];
                          next[idx] = { ...next[idx], year: e.target.value };
                          onChange({ ...content, education: next });
                        }}
                      />
                      <input
                        className={`${INPUT_CLASS} sm:col-span-6`}
                        placeholder="Degree"
                        value={edu.degree}
                        onChange={(e) => {
                          const next = [...content.education];
                          next[idx] = { ...next[idx], degree: e.target.value };
                          onChange({ ...content, education: next });
                        }}
                      />
                      <input
                        className={`${INPUT_CLASS} sm:col-span-4`}
                        placeholder="Institution"
                        value={edu.institution}
                        onChange={(e) => {
                          const next = [...content.education];
                          next[idx] = { ...next[idx], institution: e.target.value };
                          onChange({ ...content, education: next });
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-end gap-1.5">
                      <div className="flex items-center rounded-sm border border-[var(--border)]">
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...content,
                              education: moveItem(content.education, idx, idx - 1),
                            })
                          }
                          disabled={idx === 0}
                          aria-label={`Move ${edu.degree} up`}
                          title="Move up"
                          className="inline-flex h-8 w-7 cursor-pointer items-center justify-center text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...content,
                              education: moveItem(content.education, idx, idx + 1),
                            })
                          }
                          disabled={idx === content.education.length - 1}
                          aria-label={`Move ${edu.degree} down`}
                          title="Move down"
                          className="inline-flex h-8 w-7 cursor-pointer items-center justify-center border-l border-[var(--border)] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...content,
                            education: content.education.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label={`Delete ${edu.degree}`}
                        className="cursor-pointer p-1.5 text-[var(--ink-muted)] hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'clients' && (
            <div className="space-y-5">
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  className={INPUT_CLASS}
                  placeholder="Client organization name"
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                />
                <select
                  className={INPUT_CLASS}
                  value={newClientSector}
                  onChange={(e) => setNewClientSector(e.target.value as ClientSector)}
                >
                  {CLIENT_SECTORS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addClient}
                  className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1 rounded-sm bg-[var(--accent)] px-4 text-[12px] font-medium text-[var(--accent-ink)] whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
              <p className="text-[11.5px] text-[var(--ink-muted)]">
                Drag any row by its handle (or use the arrows) to reorder clients. Changes update the
                directory immediately.
              </p>
              <div className="divide-y divide-[var(--border)] border border-[var(--border)] bg-[var(--surface)]">
                {content.clients.map((client, idx) => {
                  const isDragging = dragClientIdx === idx;
                  const isDropTarget = dropClientIdx === idx && dragClientIdx !== null && dragClientIdx !== idx;
                  const dropAbove = isDropTarget && dragClientIdx > idx;
                  const dropBelow = isDropTarget && dragClientIdx < idx;

                  return (
                    <div
                      key={idx}
                      draggable
                      onDragStart={(e) => {
                        setDragClientIdx(idx);
                        e.dataTransfer.effectAllowed = 'move';
                        try {
                          e.dataTransfer.setData('text/plain', String(idx));
                        } catch {
                          // Ignore browsers blocking setData
                        }
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                        if (dropClientIdx !== idx) {
                          setDropClientIdx(idx);
                        }
                      }}
                      onDragLeave={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                          if (dropClientIdx === idx) setDropClientIdx(null);
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const fromIdx = dragClientIdx;
                        setDragClientIdx(null);
                        setDropClientIdx(null);
                        if (fromIdx === null || fromIdx === idx) return;
                        onChange({
                          ...content,
                          clients: moveItem(content.clients, fromIdx, idx),
                        });
                      }}
                      onDragEnd={() => {
                        setDragClientIdx(null);
                        setDropClientIdx(null);
                      }}
                      className={`group flex items-center justify-between gap-2 px-3 py-2 text-[13px] transition-colors ${
                        isDragging
                          ? 'bg-[var(--bg-subtle)] opacity-45'
                          : 'hover:bg-[var(--surface-hover)]'
                      } ${
                        dropAbove
                          ? 'border-t-2 border-t-[var(--accent)]'
                          : dropBelow
                            ? 'border-b-2 border-b-[var(--accent)]'
                            : ''
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        <span
                          title="Drag to reorder"
                          aria-label={`Drag to reorder ${client.name}`}
                          className="inline-flex h-7 w-5 shrink-0 cursor-grab items-center justify-center text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink)] active:cursor-grabbing"
                        >
                          <GripVertical className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="grid min-w-0 flex-1 grid-cols-1 gap-1.5 sm:grid-cols-2">
                          <input
                            aria-label={`Client name for row ${idx + 1}`}
                            value={client.name}
                            onChange={(e) => {
                              const next = [...content.clients];
                              next[idx] = { ...next[idx], name: e.target.value };
                              onChange({ ...content, clients: next });
                            }}
                            className="w-full min-w-0 rounded-sm border border-transparent bg-transparent px-2 py-1 text-[13px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--border)] focus:border-[var(--accent)] focus:bg-[var(--bg)] focus:outline-none"
                          />
                          <select
                            aria-label={`Sector for ${client.name}`}
                            value={client.sector}
                            onChange={(e) => {
                              const next = [...content.clients];
                              next[idx] = {
                                ...next[idx],
                                sector: e.target.value as ClientSector,
                              };
                              onChange({ ...content, clients: next });
                            }}
                            className="w-full min-w-0 cursor-pointer rounded-sm border border-transparent bg-transparent px-1.5 py-1 text-[11.5px] text-[var(--ink-muted)] transition-colors hover:border-[var(--border)] focus:border-[var(--accent)] focus:bg-[var(--bg)] focus:text-[var(--ink)] focus:outline-none"
                          >
                            {CLIENT_SECTORS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <div className="flex items-center rounded-sm border border-[var(--border)]">
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...content,
                                clients: moveItem(content.clients, idx, idx - 1),
                              })
                            }
                            disabled={idx === 0}
                            aria-label={`Move ${client.name} up`}
                            title="Move up"
                            className="inline-flex h-7 w-6 cursor-pointer items-center justify-center text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <ArrowUp className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...content,
                                clients: moveItem(content.clients, idx, idx + 1),
                              })
                            }
                            disabled={idx === content.clients.length - 1}
                            aria-label={`Move ${client.name} down`}
                            title="Move down"
                            className="inline-flex h-7 w-6 cursor-pointer items-center justify-center border-l border-[var(--border)] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <ArrowDown className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onChange({
                              ...content,
                              clients: content.clients.filter((_, i) => i !== idx),
                            })
                          }
                          aria-label={`Remove ${client.name}`}
                          className="cursor-pointer p-1 text-[var(--ink-muted)] hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'recommendations' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12px] text-[var(--ink-muted)]">
                  {recommendations.length}{' '}
                  {recommendations.length === 1 ? 'recommendation' : 'recommendations'}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={recCsvInputRef}
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleImportRecCsv}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setRecCsvError(null);
                      recCsvInputRef.current?.click();
                    }}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-sm border border-[var(--border-strong)] px-3 py-1 text-[12px] font-medium text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Import LinkedIn CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={addRecommendation}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-sm border border-[var(--accent)] px-3 py-1 text-[12px] font-medium text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Recommendation</span>
                  </button>
                </div>
              </div>

              <p className="text-[11.5px] leading-[1.6] text-[var(--ink-muted)]">
                Export from LinkedIn via{' '}
                <strong className="font-medium text-[var(--ink-secondary)]">
                  Settings &amp; Privacy → Data privacy → Get a copy of your data → Recommendations
                </strong>
                , then upload <span className="font-mono-tabular">Recommendations_Received.csv</span>{' '}
                or add entries manually.
              </p>

              {recCsvError && <p className="text-[12px] text-red-600">{recCsvError}</p>}

              {recommendations.length === 0 ? (
                <div className="border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-5 py-8 text-center">
                  <p className="text-[13px] font-medium text-[var(--ink)]">
                    No recommendations added yet
                  </p>
                  <p className="mt-1 text-[12px] text-[var(--ink-muted)]">
                    Visitors currently see a direct link to your LinkedIn recommendations page.
                  </p>
                </div>
              ) : (
                recommendations.map((rec, idx) => {
                  const isDragging = dragRecIdx === idx;
                  const isDropTarget =
                    dropRecIdx === idx && dragRecIdx !== null && dragRecIdx !== idx;
                  const dropAbove = isDropTarget && dragRecIdx > idx;
                  const dropBelow = isDropTarget && dragRecIdx < idx;

                  return (
                    <div
                      key={rec.id}
                      draggable={dragRecHandleIdx === idx}
                      onDragStart={(e) => {
                        if (dragRecHandleIdx !== idx) {
                          e.preventDefault();
                          return;
                        }
                        setDragRecIdx(idx);
                        e.dataTransfer.effectAllowed = 'move';
                        try {
                          e.dataTransfer.setData('text/plain', String(idx));
                        } catch {
                          // Ignore browsers blocking setData
                        }
                      }}
                      onDragOver={(e) => {
                        if (dragRecIdx === null) return;
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                        if (dropRecIdx !== idx) {
                          setDropRecIdx(idx);
                        }
                      }}
                      onDragLeave={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                          if (dropRecIdx === idx) setDropRecIdx(null);
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const fromIdx = dragRecIdx;
                        setDragRecIdx(null);
                        setDropRecIdx(null);
                        setDragRecHandleIdx(null);
                        if (fromIdx === null || fromIdx === idx) return;
                        onChange({
                          ...content,
                          recommendations: moveItem(recommendations, fromIdx, idx),
                        });
                      }}
                      onDragEnd={() => {
                        setDragRecIdx(null);
                        setDropRecIdx(null);
                        setDragRecHandleIdx(null);
                      }}
                      className={`space-y-3 border border-[var(--border)] bg-[var(--surface)] p-4 transition-opacity ${
                        isDragging ? 'opacity-45' : ''
                      } ${
                        dropAbove
                          ? 'border-t-2 border-t-[var(--accent)]'
                          : dropBelow
                            ? 'border-b-2 border-b-[var(--accent)]'
                            : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span
                            title="Drag to reorder"
                            aria-label={`Drag to reorder ${rec.author}`}
                            onMouseDown={() => setDragRecHandleIdx(idx)}
                            onMouseUp={() => setDragRecHandleIdx(null)}
                            onTouchStart={() => setDragRecHandleIdx(idx)}
                            onTouchEnd={() => setDragRecHandleIdx(null)}
                            className="inline-flex h-7 w-5 shrink-0 cursor-grab items-center justify-center text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] active:cursor-grabbing"
                          >
                            <GripVertical className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <span className="truncate text-[12px] font-medium text-[var(--ink)]">
                            {rec.author || 'Untitled recommendation'}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <div className="flex items-center rounded-sm border border-[var(--border)]">
                            <button
                              type="button"
                              onClick={() =>
                                onChange({
                                  ...content,
                                  recommendations: moveItem(recommendations, idx, idx - 1),
                                })
                              }
                              disabled={idx === 0}
                              aria-label={`Move ${rec.author} up`}
                              title="Move up"
                              className="inline-flex h-7 w-6 cursor-pointer items-center justify-center text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onChange({
                                  ...content,
                                  recommendations: moveItem(recommendations, idx, idx + 1),
                                })
                              }
                              disabled={idx === recommendations.length - 1}
                              aria-label={`Move ${rec.author} down`}
                              title="Move down"
                              className="inline-flex h-7 w-6 cursor-pointer items-center justify-center border-l border-[var(--border)] text-[var(--ink-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onChange({
                                ...content,
                                recommendations: recommendations.filter((_, i) => i !== idx),
                              })
                            }
                            aria-label={`Delete recommendation from ${rec.author}`}
                            className="cursor-pointer p-1 text-[var(--ink-muted)] hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          className={INPUT_CLASS}
                          placeholder="Author name"
                          value={rec.author}
                          onChange={(e) => {
                            const next = [...recommendations];
                            next[idx] = { ...next[idx], author: e.target.value };
                            onChange({ ...content, recommendations: next });
                          }}
                        />
                        <input
                          className={INPUT_CLASS}
                          placeholder="Organization / Company"
                          value={rec.company}
                          onChange={(e) => {
                            const next = [...recommendations];
                            next[idx] = { ...next[idx], company: e.target.value };
                            onChange({ ...content, recommendations: next });
                          }}
                        />
                      </div>

                      <input
                        className={INPUT_CLASS}
                        placeholder="Role / Title (e.g., CIO, VP Engineering)"
                        value={rec.role}
                        onChange={(e) => {
                          const next = [...recommendations];
                          next[idx] = { ...next[idx], role: e.target.value };
                          onChange({ ...content, recommendations: next });
                        }}
                      />

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          className={INPUT_CLASS}
                          placeholder="Relationship (e.g., Client, Direct Manager)"
                          value={rec.relationship ?? ''}
                          onChange={(e) => {
                            const next = [...recommendations];
                            next[idx] = { ...next[idx], relationship: e.target.value };
                            onChange({ ...content, recommendations: next });
                          }}
                        />
                        <input
                          className={INPUT_CLASS}
                          placeholder="Date (e.g., May 2024)"
                          value={rec.date ?? ''}
                          onChange={(e) => {
                            const next = [...recommendations];
                            next[idx] = { ...next[idx], date: e.target.value };
                            onChange({ ...content, recommendations: next });
                          }}
                        />
                      </div>

                      <RichTextEditor
                        compact
                        minRows={4}
                        value={rec.quote}
                        placeholder="Paste recommendation text from LinkedIn…"
                        onChange={(nextHtml) => {
                          const next = [...recommendations];
                          next[idx] = { ...next[idx], quote: nextHtml };
                          onChange({ ...content, recommendations: next });
                        }}
                      />

                      <div>
                        <label className={LABEL_CLASS}>
                          Recommender LinkedIn / Verification URL (optional)
                        </label>
                        <input
                          type="url"
                          className={INPUT_CLASS}
                          placeholder="https://www.linkedin.com/in/..."
                          value={rec.url ?? ''}
                          onChange={(e) => {
                            const next = [...recommendations];
                            next[idx] = { ...next[idx], url: e.target.value };
                            onChange({ ...content, recommendations: next });
                          }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="shrink-0 space-y-2 border-t border-[var(--border)] bg-[var(--surface)] px-5 py-4 md:px-6">
          {(statusNote || importError) && (
            <p className={`text-[12px] ${importError ? 'text-red-600' : 'text-[var(--accent)]'}`}>
              {importError || statusNote}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-sm bg-[var(--accent)] px-4 py-2 text-[12px] font-medium text-[var(--accent-ink)] whitespace-nowrap hover:bg-[var(--accent-hover)]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download content.json</span>
              </button>
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-sm border border-[var(--border)] px-3.5 py-2 text-[12px] font-medium text-[var(--ink)] whitespace-nowrap hover:border-[var(--accent)]"
              >
                {copiedJson ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy JSON</span>
                  </>
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImport}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-sm border border-[var(--border)] px-3.5 py-2 text-[12px] font-medium text-[var(--ink)] whitespace-nowrap hover:border-[var(--accent)]"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Import</span>
              </button>
            </div>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setIndustriesDraft(DEFAULT_CONTENT.profile.industries.join(', '));
                    setLanguagesDraft(DEFAULT_CONTENT.profile.languages.join(', '));
                    setLensFocusDrafts(
                      Object.fromEntries(
                        (DEFAULT_CONTENT.mandateLenses ?? []).map((l) => [l.id, l.focus.join('\n')])
                      )
                    );
                    setUseCasePointsDrafts(
                      Object.fromEntries(
                        (DEFAULT_CONTENT.useCases ?? []).map((u) => [
                          u.id,
                          u.executionPoints.join('\n'),
                        ])
                      )
                    );
                    setConfirmReset(false);
                    flash('Reset to published content.json.');
                  }}
                  className="min-h-[36px] cursor-pointer rounded-sm border border-red-600 px-3 py-1 text-[12px] font-medium text-red-600 hover:bg-red-600 hover:text-white"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[36px] cursor-pointer px-2 text-[12px] text-[var(--ink-muted)]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 px-2.5 text-[12px] text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
