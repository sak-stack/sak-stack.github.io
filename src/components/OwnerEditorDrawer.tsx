import { useState, useEffect, useRef, type ChangeEvent } from 'react';
import {
  Check,
  Copy,
  Download,
  Lock,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  AwardItem,
  CertificationItem,
  ClientItem,
  ClientSector,
  EducationItem,
  ExperienceItem,
  PortfolioContent,
} from '../data/portfolioData';
export type EditorTab = 'profile' | 'metrics' | 'journey' | 'clients' | 'credentials';

interface OwnerEditorDrawerProps {
  open: boolean;
  initialTab?: EditorTab;
  content: PortfolioContent;
  hasUnsavedDraft: boolean;
  onChange: (next: PortfolioContent) => void;
  onReset: () => void;
  onClose: () => void;
  onLockOwner: () => void;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-[var(--border)] bg-[var(--surface-solid)] px-3 py-2 text-[13px] text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none';
const LABEL_CLASS = 'mb-1 block text-[11px] font-medium text-[var(--ink-muted)]';

const CLIENT_SECTORS: ClientSector[] = [
  'Banking & Insurance',
  'Aviation & Logistics',
  'Energy & Industry',
  'Telecom & Media',
  'Consumer & Retail',
  'Healthcare & Life Sciences',
];

const CERT_GROUPS = [
  'Cloud & Architecture',
  'Governance & Risk',
  'Leadership & Delivery',
  'Data & Emerging',
  'Foundations',
];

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
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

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
    window.setTimeout(() => setStatusNote(null), 2600);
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
      flashNote('Copy failed — use Download instead.');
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
        if (!parsed || !parsed.profile || !Array.isArray(parsed.experience)) {
          throw new Error('Invalid');
        }
        onChange(parsed);
        flashNote('Imported JSON draft.');
      } catch {
        setImportError('File is not a valid content.json export.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAddRole = () => {
    const newRole: ExperienceItem = {
      id: `role-${Date.now()}`,
      period: '2026 — Present',
      role: 'New Leadership Role',
      company: 'Organization',
      location: 'Europe',
      progression: ['Role Track'],
      summary: 'Concise overview of scope and accountability.',
      highlights: ['Key quantified impact delivered.'],
      disciplines: ['Enterprise Architecture'],
    };
    onChange({ ...content, experience: [newRole, ...content.experience] });
  };

  const handleAddClient = () => {
    const clean = newClientName.trim();
    if (!clean) return;
    const entry: ClientItem = { name: clean, sector: newClientSector };
    onChange({ ...content, clients: [entry, ...content.clients] });
    setNewClientName('');
  };

  const handleAddCertification = () => {
    const newCert: CertificationItem = {
      name: 'New Certification',
      issuer: 'Issuing Organization',
      group: CERT_GROUPS[0],
      featured: true,
    };
    onChange({ ...content, certifications: [newCert, ...content.certifications] });
    flashNote('Added certification at top (featured).');
  };

  const handleAddAward = () => {
    const newAward: AwardItem = {
      year: String(new Date().getFullYear()),
      title: 'New Honor or Award',
      org: 'Organization',
    };
    onChange({ ...content, awards: [newAward, ...content.awards] });
    flashNote('Added award at top.');
  };

  const handleAddEducation = () => {
    const newEdu: EducationItem = {
      year: String(new Date().getFullYear()),
      degree: 'New Degree or Program',
      institution: 'Institution',
    };
    onChange({ ...content, education: [newEdu, ...content.education] });
    flashNote('Added academic entry at top.');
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
        className="animate-fade-in fixed inset-0 cursor-pointer bg-black/45 backdrop-blur-sm"
      />

      <div className="animate-panel-in relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-[var(--border)] bg-[var(--bg)] shadow-2xl">
        {/* Top Bar */}
        <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface-solid)] px-5 md:px-6">
          <div className="min-w-0">
            <h2 id="owner-studio-title" className="font-display text-2xl font-medium text-[var(--ink)] truncate">
              Owner Editor
            </h2>
            <p className="text-[11px] text-[var(--ink-muted)] truncate">
              {hasUnsavedDraft
                ? 'Local browser draft saved · Export content.json to publish live'
                : 'Showing published content.json'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onLockOwner}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lock</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close editor"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink)] hover:border-[var(--accent)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-[var(--border)] bg-[var(--bg-subtle)] px-5 py-2 md:px-6">
          {(
            [
              ['profile', 'Profile'],
              ['metrics', 'Metrics'],
              ['journey', 'Journey'],
              ['clients', 'Clients'],
              ['credentials', 'Credentials'],
            ] as [EditorTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`min-h-[34px] cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors ${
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
                  <label className={LABEL_CLASS}>Full Name</label>
                  <input
                    className={INPUT_CLASS}
                    value={content.profile.name}
                    onChange={(e) => updateProfile('name', e.target.value)}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Monogram</label>
                  <input
                    className={INPUT_CLASS}
                    value={content.profile.initials}
                    onChange={(e) => updateProfile('initials', e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className={LABEL_CLASS}>Profile Picture URL (GitHub avatar or image link)</label>
                <input
                  className={INPUT_CLASS}
                  placeholder="https://avatars.githubusercontent.com/u/219034945?v=4"
                  value={content.profile.avatarUrl ?? ''}
                  onChange={(e) => updateProfile('avatarUrl', e.target.value)}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Executive Title</label>
                <input
                  className={INPUT_CLASS}
                  value={content.profile.title}
                  onChange={(e) => updateProfile('title', e.target.value)}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Positioning Line</label>
                <input
                  className={INPUT_CLASS}
                  value={content.profile.role}
                  onChange={(e) => updateProfile('role', e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Headline Lead</label>
                  <input
                    className={INPUT_CLASS}
                    value={content.profile.headlineLead}
                    onChange={(e) => updateProfile('headlineLead', e.target.value)}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Headline Italic Accent</label>
                  <input
                    className={INPUT_CLASS}
                    value={content.profile.headlineEmphasis}
                    onChange={(e) => updateProfile('headlineEmphasis', e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className={LABEL_CLASS}>Executive Summary</label>
                <textarea
                  rows={4}
                  className={INPUT_CLASS}
                  value={content.profile.summary}
                  onChange={(e) => updateProfile('summary', e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Email</label>
                  <input
                    className={INPUT_CLASS}
                    value={content.profile.email}
                    onChange={(e) => updateProfile('email', e.target.value)}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Location</label>
                  <input
                    className={INPUT_CLASS}
                    value={content.profile.location}
                    onChange={(e) => updateProfile('location', e.target.value)}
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
              <div>
                <label className={LABEL_CLASS}>Languages (comma-separated)</label>
                <input
                  className={INPUT_CLASS}
                  value={content.profile.languages.join(', ')}
                  onChange={(e) =>
                    updateProfile(
                      'languages',
                      e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)
                    )
                  }
                />
              </div>
            </div>
          )}

          {tab === 'metrics' && (
            <div className="space-y-4">
              {content.metrics.map((m, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-solid)]/60 p-4 sm:grid-cols-3"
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

          {tab === 'journey' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-[var(--ink-muted)]">
                  {content.experience.length} career milestones
                </span>
                <button
                  type="button"
                  onClick={handleAddRole}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--accent)] px-3 py-1 text-[12px] font-medium text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Role</span>
                </button>
              </div>
              {content.experience.map((exp, idx) => (
                <div
                  key={exp.id}
                  className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface-solid)]/60 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tabular text-[12px] text-[var(--accent)]">
                      {exp.period}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...content,
                          experience: content.experience.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label={`Delete ${exp.role}`}
                      className="cursor-pointer p-1 text-[var(--ink-muted)] hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <input
                    className={INPUT_CLASS}
                    value={exp.role}
                    onChange={(e) => {
                      const next = [...content.experience];
                      next[idx] = { ...next[idx], role: e.target.value };
                      onChange({ ...content, experience: next });
                    }}
                  />
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      className={INPUT_CLASS}
                      value={exp.company}
                      onChange={(e) => {
                        const next = [...content.experience];
                        next[idx] = { ...next[idx], company: e.target.value };
                        onChange({ ...content, experience: next });
                      }}
                    />
                    <input
                      className={INPUT_CLASS}
                      value={exp.location}
                      onChange={(e) => {
                        const next = [...content.experience];
                        next[idx] = { ...next[idx], location: e.target.value };
                        onChange({ ...content, experience: next });
                      }}
                    />
                    <input
                      className={INPUT_CLASS}
                      value={exp.period}
                      onChange={(e) => {
                        const next = [...content.experience];
                        next[idx] = { ...next[idx], period: e.target.value };
                        onChange({ ...content, experience: next });
                      }}
                    />
                  </div>
                  <textarea
                    rows={2}
                    className={INPUT_CLASS}
                    value={exp.summary}
                    onChange={(e) => {
                      const next = [...content.experience];
                      next[idx] = { ...next[idx], summary: e.target.value };
                      onChange({ ...content, experience: next });
                    }}
                  />
                  <div>
                    <label className={LABEL_CLASS}>Highlights (one per line)</label>
                    <textarea
                      rows={4}
                      className={INPUT_CLASS}
                      value={exp.highlights.join('\n')}
                      onChange={(e) => {
                        const next = [...content.experience];
                        next[idx] = {
                          ...next[idx],
                          highlights: e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        };
                        onChange({ ...content, experience: next });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'clients' && (
            <div className="space-y-5">
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  className={INPUT_CLASS}
                  placeholder="Add client name"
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
                  onClick={handleAddClient}
                  className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1 rounded-full bg-[var(--accent)] px-4 text-[12px] font-medium text-[var(--accent-ink)] whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>
              <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface-solid)]/60">
                {content.clients.map((client, idx) => (
                  <div key={`${client.name}-${idx}`} className="flex items-center justify-between gap-3 px-4 py-2.5 text-[13px]">
                    <div className="min-w-0">
                      <span className="font-medium text-[var(--ink)]">{client.name}</span>
                      <span className="ml-2 text-[11px] text-[var(--ink-muted)]">{client.sector}</span>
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
                ))}
              </div>
            </div>
          )}

          {tab === 'credentials' && (
            <div className="space-y-6">
              {/* Certifications */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-[13px] font-semibold text-[var(--ink)]">
                      Certifications ({content.certifications.length})
                    </h3>
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      Starred items appear in the default Featured view.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddCertification}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--accent)] px-3 py-1 text-[12px] font-medium text-[var(--accent)] whitespace-nowrap shrink-0 hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Certification</span>
                  </button>
                </div>
                {content.certifications.map((cert, idx) => (
                  <div
                    key={idx}
                    className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--surface-solid)]/60 p-3"
                  >
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center">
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
                        className={`${INPUT_CLASS} w-auto min-w-[190px] py-1.5 text-[12px]`}
                        aria-label={`Category for ${cert.name}`}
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
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...content.certifications];
                            next[idx] = { ...next[idx], featured: !next[idx].featured };
                            onChange({ ...content, certifications: next });
                          }}
                          aria-pressed={cert.featured}
                          title={cert.featured ? 'Featured on main view' : 'Show only under View All'}
                          className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border px-2.5 text-[11px] font-medium transition-colors ${
                            cert.featured
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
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

              {/* Awards */}
              <div className="space-y-3 border-t border-[var(--border)] pt-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[13px] font-semibold text-[var(--ink)]">
                    Awards ({content.awards.length})
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddAward}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--accent)] px-3 py-1 text-[12px] font-medium text-[var(--accent)] whitespace-nowrap shrink-0 hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Award</span>
                  </button>
                </div>
                {content.awards.map((award, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-solid)]/60 p-3 sm:grid-cols-12 sm:items-center"
                  >
                    <input
                      className={`${INPUT_CLASS} sm:col-span-2`}
                      placeholder="Year"
                      value={award.year}
                      onChange={(e) => {
                        const next = [...content.awards];
                        next[idx] = { ...next[idx], year: e.target.value };
                        onChange({ ...content, awards: next });
                      }}
                    />
                    <input
                      className={`${INPUT_CLASS} sm:col-span-5`}
                      placeholder="Award title"
                      value={award.title}
                      onChange={(e) => {
                        const next = [...content.awards];
                        next[idx] = { ...next[idx], title: e.target.value };
                        onChange({ ...content, awards: next });
                      }}
                    />
                    <input
                      className={`${INPUT_CLASS} sm:col-span-4`}
                      placeholder="Organization"
                      value={award.org}
                      onChange={(e) => {
                        const next = [...content.awards];
                        next[idx] = { ...next[idx], org: e.target.value };
                        onChange({ ...content, awards: next });
                      }}
                    />
                    <div className="flex justify-end sm:col-span-1">
                      <button
                        type="button"
                        onClick={() =>
                          onChange({
                            ...content,
                            awards: content.awards.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label={`Delete ${award.title}`}
                        className="cursor-pointer p-1.5 text-[var(--ink-muted)] hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Academics */}
              <div className="space-y-3 border-t border-[var(--border)] pt-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-[13px] font-semibold text-[var(--ink)]">
                    Academics ({content.education.length})
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddEducation}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--accent)] px-3 py-1 text-[12px] font-medium text-[var(--accent)] whitespace-nowrap shrink-0 hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Academic</span>
                  </button>
                </div>
                {content.education.map((edu, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-solid)]/60 p-3 sm:grid-cols-12 sm:items-center"
                  >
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
                      className={`${INPUT_CLASS} sm:col-span-5`}
                      placeholder="Degree or program"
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
                    <div className="flex justify-end sm:col-span-1">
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

        </div>

        {/* Footer Actions */}
        <div className="shrink-0 space-y-2 border-t border-[var(--border)] bg-[var(--surface-solid)] px-5 py-4 md:px-6">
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
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-[12px] font-medium text-[var(--accent-ink)] whitespace-nowrap hover:bg-[var(--accent-hover)]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download content.json</span>
              </button>
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] px-3.5 py-2 text-[12px] font-medium text-[var(--ink)] whitespace-nowrap hover:border-[var(--accent)]"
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
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] px-3.5 py-2 text-[12px] font-medium text-[var(--ink)] whitespace-nowrap hover:border-[var(--accent)]"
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
                    flashNote('Reset to published content.json.');
                  }}
                  className="min-h-[36px] cursor-pointer rounded-full border border-red-600 px-3 py-1 text-[12px] font-medium text-red-600 hover:bg-red-600 hover:text-white"
                >
                  Confirm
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
