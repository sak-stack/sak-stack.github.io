import { useState, useEffect, useRef, type ChangeEvent } from 'react';
import {
  Check,
  Copy,
  Download,
  Lock,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  CaseCategory,
  CaseStudy,
  Certification,
  ExperienceItem,
  PortfolioContent,
  Testimonial,
} from '../data/portfolioData';

type EditorTab = 'profile' | 'impact' | 'cases' | 'trajectory' | 'credentials';

interface OwnerEditorDrawerProps {
  open: boolean;
  content: PortfolioContent;
  hasUnsavedDraft: boolean;
  onChange: (next: PortfolioContent) => void;
  onReset: () => void;
  onClose: () => void;
  onLockOwner: () => void;
}

const INPUT_CLASS =
  'w-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-muted)]/60 focus:border-[var(--accent)] focus:outline-none';

const LABEL_CLASS = 'mb-1 block text-[11px] font-medium text-[var(--ink-muted)]';

const CASE_CATEGORIES: CaseCategory[] = ['Cloud', 'Transformation', 'Governance', 'AI & Data'];

export function OwnerEditorDrawer({
  open,
  content,
  hasUnsavedDraft,
  onChange,
  onReset,
  onClose,
  onLockOwner,
}: OwnerEditorDrawerProps) {
  const [tab, setTab] = useState<EditorTab>('profile');
  const [copiedJson, setCopiedJson] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const flashNote = (msg: string) => {
    setStatusNote(msg);
    window.setTimeout(() => setStatusNote(null), 2400);
  };

  const updateProfile = <K extends keyof PortfolioContent['profile']>(
    key: K,
    value: PortfolioContent['profile'][K]
  ) => {
    onChange({
      ...content,
      profile: { ...content.profile, [key]: value },
    });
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
    flashNote('Downloaded content.json — replace src/data/content.json on GitHub to publish.');
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(content, null, 2));
      setCopiedJson(true);
      flashNote('Copied content JSON to clipboard.');
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      flashNote('Could not copy automatically — use Download instead.');
    }
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PortfolioContent;
        if (!parsed || !parsed.profile || !Array.isArray(parsed.caseStudies)) {
          throw new Error('Invalid content.json format.');
        }
        onChange(parsed);
        flashNote('Imported JSON draft successfully.');
      } catch {
        setImportError('File is not a valid content.json export.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAddCase = () => {
    const nextIdx = content.caseStudies.length + 1;
    const newCase: CaseStudy = {
      id: `mandate-${Date.now()}`,
      index: `Plate ${String(nextIdx).padStart(2, '0')}`,
      category: 'Cloud',
      metric: 'New Outcome',
      client: 'Client Organization',
      title: 'New Transformation Mandate',
      summary: 'Concise overview of the enterprise challenge and outcome.',
      challenge: 'Describe the legacy constraint or strategic problem.',
      approach: 'Describe the architecture and transformation delivery approach.',
      outcomes: ['Primary quantified outcome delivered.'],
      disciplines: ['Cloud', 'Enterprise Architecture'],
      image: 'src/assets/images/case_banking_monolith_1798298267701.jpg',
      imageAlt: 'Minimalist architectural plate',
      plateNote: 'Region · Architecture Mandate',
    };
    onChange({ ...content, caseStudies: [...content.caseStudies, newCase] });
  };

  const handleUpdateCase = (index: number, patch: Partial<CaseStudy>) => {
    const next = [...content.caseStudies];
    next[index] = { ...next[index], ...patch };
    onChange({ ...content, caseStudies: next });
  };

  const handleDeleteCase = (index: number) => {
    const next = content.caseStudies.filter((_, i) => i !== index);
    onChange({ ...content, caseStudies: next });
  };

  const handleAddRole = () => {
    const newRole: ExperienceItem = {
      id: `role-${Date.now()}`,
      role: 'New Leadership Role',
      company: 'Organization Name',
      location: 'Europe / Global',
      period: '2026 — Present',
      summary: 'Summary of mandate and portfolio scope.',
      bullets: ['Key achievement with quantified impact.'],
      focusAreas: ['Strategy', 'Architecture'],
    };
    onChange({ ...content, experience: [newRole, ...content.experience] });
  };

  const handleUpdateRole = (index: number, patch: Partial<ExperienceItem>) => {
    const next = [...content.experience];
    next[index] = { ...next[index], ...patch };
    onChange({ ...content, experience: next });
  };

  const handleDeleteRole = (index: number) => {
    onChange({ ...content, experience: content.experience.filter((_, i) => i !== index) });
  };

  const handleUpdateCert = (index: number, patch: Partial<Certification>) => {
    const next = [...content.certifications];
    next[index] = { ...next[index], ...patch };
    onChange({ ...content, certifications: next });
  };

  const handleAddCert = () => {
    onChange({
      ...content,
      certifications: [
        ...content.certifications,
        { code: 'NEW', name: 'New Certification', issuer: 'Issuing Body', year: '2026' },
      ],
    });
  };

  const handleDeleteCert = (index: number) => {
    onChange({
      ...content,
      certifications: content.certifications.filter((_, i) => i !== index),
    });
  };

  const handleUpdateTestimonial = (index: number, patch: Partial<Testimonial>) => {
    const next = [...content.testimonials];
    next[index] = { ...next[index], ...patch };
    onChange({ ...content, testimonials: next });
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-studio-title"
    >
      <button
        type="button"
        aria-label="Close owner editor"
        onClick={onClose}
        className="animate-fade-in fixed inset-0 cursor-pointer bg-black/50 backdrop-blur-[2px]"
      />

      <div className="animate-panel-in relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-[var(--border)] bg-[var(--bg)] shadow-2xl">
        {/* Top Bar */}
        <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface)] px-5 md:px-6">
          <div className="min-w-0">
            <h2
              id="owner-studio-title"
              className="font-display text-2xl font-medium leading-none text-[var(--ink)] truncate"
            >
              Owner Editor
            </h2>
            <p className="mt-1 text-[11px] text-[var(--ink-muted)] truncate">
              {hasUnsavedDraft
                ? 'Local draft saved in this browser · Export content.json to publish live'
                : 'Showing published content.json'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onLockOwner}
              title="Lock & hide Edit button"
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 border border-[var(--border)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink-secondary)] whitespace-nowrap transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lock</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close editor"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[var(--border)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-[var(--border)] bg-[var(--bg-subtle)] px-5 py-2 md:px-6">
          {(
            [
              ['profile', 'Profile'],
              ['impact', 'Impact'],
              ['cases', 'Cases'],
              ['trajectory', 'Trajectory'],
              ['credentials', 'Credentials'],
            ] as [EditorTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`min-h-[34px] cursor-pointer px-3 py-1.5 text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                tab === id
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-6 md:px-6">
          {tab === 'profile' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS} htmlFor="ed-name">
                    Full Name
                  </label>
                  <input
                    id="ed-name"
                    className={INPUT_CLASS}
                    value={content.profile.name}
                    onChange={(e) => updateProfile('name', e.target.value)}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="ed-initials">
                    Monogram
                  </label>
                  <input
                    id="ed-initials"
                    className={INPUT_CLASS}
                    value={content.profile.initials}
                    onChange={(e) => updateProfile('initials', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS} htmlFor="ed-role">
                  Role Line
                </label>
                <input
                  id="ed-role"
                  className={INPUT_CLASS}
                  value={content.profile.role}
                  onChange={(e) => updateProfile('role', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS} htmlFor="ed-hl-lead">
                    Headline Lead
                  </label>
                  <input
                    id="ed-hl-lead"
                    className={INPUT_CLASS}
                    value={content.profile.headlineLead}
                    onChange={(e) => updateProfile('headlineLead', e.target.value)}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="ed-hl-emp">
                    Headline Accent (Italic)
                  </label>
                  <input
                    id="ed-hl-emp"
                    className={INPUT_CLASS}
                    value={content.profile.headlineEmphasis}
                    onChange={(e) => updateProfile('headlineEmphasis', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS} htmlFor="ed-summary">
                  Executive Summary
                </label>
                <textarea
                  id="ed-summary"
                  rows={4}
                  className={INPUT_CLASS}
                  value={content.profile.summary}
                  onChange={(e) => updateProfile('summary', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLASS} htmlFor="ed-location">
                    Location
                  </label>
                  <input
                    id="ed-location"
                    className={INPUT_CLASS}
                    value={content.profile.location}
                    onChange={(e) => updateProfile('location', e.target.value)}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="ed-years">
                    Experience
                  </label>
                  <input
                    id="ed-years"
                    className={INPUT_CLASS}
                    value={content.profile.experienceYears}
                    onChange={(e) => updateProfile('experienceYears', e.target.value)}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="ed-focus">
                    Focus
                  </label>
                  <input
                    id="ed-focus"
                    className={INPUT_CLASS}
                    value={content.profile.focus}
                    onChange={(e) => updateProfile('focus', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-[var(--border)] pt-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS} htmlFor="ed-email">
                    Email
                  </label>
                  <input
                    id="ed-email"
                    className={INPUT_CLASS}
                    value={content.profile.email}
                    onChange={(e) => updateProfile('email', e.target.value)}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="ed-hero-img">
                    Hero Image Path or URL
                  </label>
                  <input
                    id="ed-hero-img"
                    className={INPUT_CLASS}
                    value={content.profile.heroImage}
                    onChange={(e) => updateProfile('heroImage', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS} htmlFor="ed-linkedin">
                    LinkedIn URL
                  </label>
                  <input
                    id="ed-linkedin"
                    className={INPUT_CLASS}
                    value={content.profile.linkedin}
                    onChange={(e) => updateProfile('linkedin', e.target.value)}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="ed-github">
                    GitHub URL
                  </label>
                  <input
                    id="ed-github"
                    className={INPUT_CLASS}
                    value={content.profile.github}
                    onChange={(e) => updateProfile('github', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {content.profile.phones.map((phone, idx) => (
                  <div key={idx} className="grid grid-cols-3 gap-2">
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
                    <div className="col-span-2">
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

              <div className="border-t border-[var(--border)] pt-4 space-y-4">
                <div>
                  <label className={LABEL_CLASS} htmlFor="ed-cta-title">
                    Closing CTA Headline
                  </label>
                  <input
                    id="ed-cta-title"
                    className={INPUT_CLASS}
                    value={content.profile.ctaTitle}
                    onChange={(e) => updateProfile('ctaTitle', e.target.value)}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="ed-cta-sub">
                    Closing CTA Description
                  </label>
                  <textarea
                    id="ed-cta-sub"
                    rows={2}
                    className={INPUT_CLASS}
                    value={content.profile.ctaSubtitle}
                    onChange={(e) => updateProfile('ctaSubtitle', e.target.value)}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS} htmlFor="ed-marquee">
                    Marquee Phrases (one per line)
                  </label>
                  <textarea
                    id="ed-marquee"
                    rows={4}
                    className={INPUT_CLASS}
                    value={content.profile.marquee.join('\n')}
                    onChange={(e) =>
                      updateProfile(
                        'marquee',
                        e.target.value
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean)
                      )
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {tab === 'impact' && (
            <div className="space-y-5">
              {content.impactMetrics.map((metric, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-3 border border-[var(--border)] bg-[var(--bg-subtle)]/40 p-4 sm:grid-cols-3"
                >
                  <div>
                    <label className={LABEL_CLASS}>Figure</label>
                    <input
                      className={INPUT_CLASS}
                      value={metric.value}
                      onChange={(e) => {
                        const next = [...content.impactMetrics];
                        next[idx] = { ...next[idx], value: e.target.value };
                        onChange({ ...content, impactMetrics: next });
                      }}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Label</label>
                    <input
                      className={INPUT_CLASS}
                      value={metric.label}
                      onChange={(e) => {
                        const next = [...content.impactMetrics];
                        next[idx] = { ...next[idx], label: e.target.value };
                        onChange({ ...content, impactMetrics: next });
                      }}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Context</label>
                    <input
                      className={INPUT_CLASS}
                      value={metric.detail}
                      onChange={(e) => {
                        const next = [...content.impactMetrics];
                        next[idx] = { ...next[idx], detail: e.target.value };
                        onChange({ ...content, impactMetrics: next });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'cases' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-[12px] text-[var(--ink-muted)]">
                  {content.caseStudies.length} archival mandate plates
                </p>
                <button
                  type="button"
                  onClick={handleAddCase}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 border border-[var(--accent)] px-3 py-1.5 text-[12px] font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Mandate</span>
                </button>
              </div>

              {content.caseStudies.map((study, idx) => (
                <div
                  key={study.id}
                  className="space-y-3 border border-[var(--border)] bg-[var(--bg-subtle)]/40 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-[12px] text-[var(--accent)]">
                      {study.index}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteCase(idx)}
                      aria-label={`Delete ${study.title}`}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[var(--ink-muted)] transition-colors hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className={LABEL_CLASS}>Category</label>
                      <select
                        className={INPUT_CLASS}
                        value={study.category}
                        onChange={(e) =>
                          handleUpdateCase(idx, { category: e.target.value as CaseCategory })
                        }
                      >
                        {CASE_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Client</label>
                      <input
                        className={INPUT_CLASS}
                        value={study.client}
                        onChange={(e) => handleUpdateCase(idx, { client: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Headline Metric</label>
                      <input
                        className={INPUT_CLASS}
                        value={study.metric}
                        onChange={(e) => handleUpdateCase(idx, { metric: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={LABEL_CLASS}>Title</label>
                    <input
                      className={INPUT_CLASS}
                      value={study.title}
                      onChange={(e) => handleUpdateCase(idx, { title: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Summary</label>
                    <textarea
                      rows={2}
                      className={INPUT_CLASS}
                      value={study.summary}
                      onChange={(e) => handleUpdateCase(idx, { summary: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Challenge</label>
                    <textarea
                      rows={2}
                      className={INPUT_CLASS}
                      value={study.challenge}
                      onChange={(e) => handleUpdateCase(idx, { challenge: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Approach</label>
                    <textarea
                      rows={2}
                      className={INPUT_CLASS}
                      value={study.approach}
                      onChange={(e) => handleUpdateCase(idx, { approach: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Outcomes (one per line)</label>
                    <textarea
                      rows={3}
                      className={INPUT_CLASS}
                      value={study.outcomes.join('\n')}
                      onChange={(e) =>
                        handleUpdateCase(idx, {
                          outcomes: e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Disciplines (comma-separated)</label>
                    <input
                      className={INPUT_CLASS}
                      value={study.disciplines.join(', ')}
                      onChange={(e) =>
                        handleUpdateCase(idx, {
                          disciplines: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'trajectory' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <p className="text-[12px] text-[var(--ink-muted)]">
                  {content.experience.length} leadership roles
                </p>
                <button
                  type="button"
                  onClick={handleAddRole}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 border border-[var(--accent)] px-3 py-1.5 text-[12px] font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Role</span>
                </button>
              </div>

              {content.experience.map((item, idx) => (
                <div
                  key={item.id}
                  className="space-y-3 border border-[var(--border)] bg-[var(--bg-subtle)]/40 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-[12px] text-[var(--accent)]">
                      {item.period}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteRole(idx)}
                      aria-label={`Delete ${item.role}`}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[var(--ink-muted)] transition-colors hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div>
                    <label className={LABEL_CLASS}>Role Title</label>
                    <input
                      className={INPUT_CLASS}
                      value={item.role}
                      onChange={(e) => handleUpdateRole(idx, { role: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className={LABEL_CLASS}>Company</label>
                      <input
                        className={INPUT_CLASS}
                        value={item.company}
                        onChange={(e) => handleUpdateRole(idx, { company: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Location</label>
                      <input
                        className={INPUT_CLASS}
                        value={item.location}
                        onChange={(e) => handleUpdateRole(idx, { location: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Period</label>
                      <input
                        className={INPUT_CLASS}
                        value={item.period}
                        onChange={(e) => handleUpdateRole(idx, { period: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Summary</label>
                    <textarea
                      rows={2}
                      className={INPUT_CLASS}
                      value={item.summary}
                      onChange={(e) => handleUpdateRole(idx, { summary: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Achievements (one per line)</label>
                    <textarea
                      rows={4}
                      className={INPUT_CLASS}
                      value={item.bullets.join('\n')}
                      onChange={(e) =>
                        handleUpdateRole(idx, {
                          bullets: e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Focus Areas (comma-separated)</label>
                    <input
                      className={INPUT_CLASS}
                      value={item.focusAreas.join(', ')}
                      onChange={(e) =>
                        handleUpdateRole(idx, {
                          focusAreas: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'credentials' && (
            <div className="space-y-8">
              {/* Certifications */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-semibold text-[var(--ink)]">Certifications</h3>
                  <button
                    type="button"
                    onClick={handleAddCert}
                    className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 border border-[var(--accent)] px-3 py-1 text-[12px] font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add</span>
                  </button>
                </div>

                {content.certifications.map((cert, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 gap-2 border border-[var(--border)] bg-[var(--bg-subtle)]/40 p-3 sm:grid-cols-12 sm:items-end"
                  >
                    <div className="sm:col-span-2">
                      <label className={LABEL_CLASS}>Code</label>
                      <input
                        className={INPUT_CLASS}
                        value={cert.code}
                        onChange={(e) => handleUpdateCert(idx, { code: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <label className={LABEL_CLASS}>Name</label>
                      <input
                        className={INPUT_CLASS}
                        value={cert.name}
                        onChange={(e) => handleUpdateCert(idx, { name: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className={LABEL_CLASS}>Issuer</label>
                      <input
                        className={INPUT_CLASS}
                        value={cert.issuer}
                        onChange={(e) => handleUpdateCert(idx, { issuer: e.target.value })}
                      />
                    </div>
                    <div className="flex items-end gap-1 sm:col-span-2">
                      <div className="flex-1">
                        <label className={LABEL_CLASS}>Year</label>
                        <input
                          className={INPUT_CLASS}
                          value={cert.year}
                          onChange={(e) => handleUpdateCert(idx, { year: e.target.value })}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteCert(idx)}
                        aria-label={`Delete ${cert.name}`}
                        className="inline-flex h-[34px] w-8 shrink-0 cursor-pointer items-center justify-center text-[var(--ink-muted)] hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Testimonials */}
              <div className="space-y-4 border-t border-[var(--border)] pt-6">
                <h3 className="text-[13px] font-semibold text-[var(--ink)]">
                  Executive Testimonials
                </h3>
                {content.testimonials.map((t, idx) => (
                  <div
                    key={idx}
                    className="space-y-3 border border-[var(--border)] bg-[var(--bg-subtle)]/40 p-4"
                  >
                    <div>
                      <label className={LABEL_CLASS}>Quote</label>
                      <textarea
                        rows={3}
                        className={INPUT_CLASS}
                        value={t.quote}
                        onChange={(e) => handleUpdateTestimonial(idx, { quote: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className={LABEL_CLASS}>Name</label>
                        <input
                          className={INPUT_CLASS}
                          value={t.name}
                          onChange={(e) => handleUpdateTestimonial(idx, { name: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Title</label>
                        <input
                          className={INPUT_CLASS}
                          value={t.title}
                          onChange={(e) => handleUpdateTestimonial(idx, { title: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Organization</label>
                        <input
                          className={INPUT_CLASS}
                          value={t.organization}
                          onChange={(e) =>
                            handleUpdateTestimonial(idx, { organization: e.target.value })
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Industries */}
              <div className="border-t border-[var(--border)] pt-6">
                <label className={LABEL_CLASS} htmlFor="ed-industries">
                  Sectors Advised (comma-separated)
                </label>
                <input
                  id="ed-industries"
                  className={INPUT_CLASS}
                  value={content.industries.join(', ')}
                  onChange={(e) =>
                    onChange({
                      ...content,
                      industries: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>
            </div>
          )}
        </div>

        {/* Bottom Publish / Export Bar */}
        <div className="shrink-0 space-y-2.5 border-t border-[var(--border)] bg-[var(--surface)] px-5 py-4 md:px-6">
          {(statusNote || importError) && (
            <p
              className={`text-[12px] ${
                importError ? 'text-red-600' : 'text-[var(--accent)]'
              }`}
            >
              {importError || statusNote}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-sm bg-[var(--accent)] px-4 py-2 text-[12px] font-medium text-[var(--accent-ink)] whitespace-nowrap transition-colors hover:bg-[var(--accent-hover)]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download content.json</span>
              </button>

              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border border-[var(--border)] px-3 py-2 text-[12px] font-medium text-[var(--ink)] whitespace-nowrap transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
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
                onChange={handleImportFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border border-[var(--border)] px-3 py-2 text-[12px] font-medium text-[var(--ink)] whitespace-nowrap transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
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
                    setConfirmReset(false);
                    flashNote('Reverted to published content.json defaults.');
                  }}
                  className="min-h-[38px] cursor-pointer border border-red-600 px-3 py-1.5 text-[12px] font-medium text-red-600 whitespace-nowrap hover:bg-red-600 hover:text-white"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[38px] cursor-pointer px-2 py-1.5 text-[12px] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 px-2.5 py-2 text-[12px] text-[var(--ink-muted)] whitespace-nowrap transition-colors hover:text-[var(--ink)]"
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
