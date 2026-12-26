import { useState, useEffect, type FormEvent } from 'react';
import { Check, Copy, X } from 'lucide-react';
import type { ProfileData } from '../data/portfolioData';

interface AdvisoryModalProps {
  profile: ProfileData;
  open: boolean;
  onClose: () => void;
}

export function AdvisoryModal({ profile, open, onClose }: AdvisoryModalProps) {
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Senior Managing Consulting');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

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

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setName('');
    setOrganization('');
    setEmail('');
    setMessage('');
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-title"
    >
      <button
        type="button"
        aria-label="Close advisory dialog"
        onClick={handleResetAndClose}
        className="animate-fade-in fixed inset-0 cursor-pointer bg-black/45 backdrop-blur-sm"
      />

      <div className="animate-modal-rise glass-plane relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl p-6 md:p-9">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-5">
          <div>
            <p className="font-mono-tabular text-[11px] text-[var(--accent)]">Direct Advisory Desk</p>
            <h2
              id="inquiry-title"
              className="mt-1 font-display text-3xl font-medium tracking-tight text-[var(--ink)]"
            >
              Connect with {profile.name.split(' ')[0]}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close dialog"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Direct copyable contact lines */}
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[var(--border)] pb-5 text-[13px] text-[var(--ink-secondary)]">
          <button
            type="button"
            onClick={() => handleCopy('email', profile.email)}
            className="inline-flex cursor-pointer items-center gap-1.5 transition-colors hover:text-[var(--accent)]"
          >
            <span className="font-mono-tabular">{profile.email}</span>
            {copiedKey === 'email' ? (
              <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
            )}
          </button>
          {profile.phones.map((phone) => (
            <button
              key={phone.number}
              type="button"
              onClick={() => handleCopy(phone.number, phone.number)}
              className="inline-flex cursor-pointer items-center gap-1.5 transition-colors hover:text-[var(--accent)]"
            >
              <span className="font-mono-tabular">{phone.number}</span>
              {copiedKey === phone.number ? (
                <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>

        {submitted ? (
          <div className="py-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent)] text-[var(--accent)]">
              <Check className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-display text-2xl font-medium text-[var(--ink)]">
              Briefing Ready
            </h3>
            <p className="mx-auto mt-2.5 max-w-md text-[14px] leading-[1.65] text-[var(--ink-secondary)]">
              Thank you, {name}. Your note on{' '}
              <span className="font-medium text-[var(--ink)]">{topic}</span> is prepared to open in
              your email client.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <a
                href={`mailto:${profile.email}?subject=${encodeURIComponent(
                  `Advisory Inquiry: ${topic} — ${organization || name}`
                )}&body=${encodeURIComponent(
                  `Name: ${name}\nOrganization: ${organization}\nEmail: ${email}\n\n${message}`
                )}`}
                className="inline-flex min-h-[42px] items-center rounded-full bg-[var(--accent)] px-6 py-2 text-[13px] font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
              >
                Open Mail Client
              </a>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="inline-flex min-h-[42px] cursor-pointer items-center rounded-full border border-[var(--border)] px-5 py-2 text-[13px] font-medium text-[var(--ink)] hover:border-[var(--accent)]"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="inq-name" className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                  Full Name
                </label>
                <input
                  id="inq-name"
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-solid)]/80 px-3.5 py-2.5 text-[14px] text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="inq-org" className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                  Organization
                </label>
                <input
                  id="inq-org"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Company"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-solid)]/80 px-3.5 py-2.5 text-[14px] text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="inq-email" className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                  Work Email
                </label>
                <input
                  id="inq-email"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-solid)]/80 px-3.5 py-2.5 text-[14px] text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="inq-topic" className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                  Topic
                </label>
                <select
                  id="inq-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-solid)]/80 px-3.5 py-2.5 text-[14px] text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                >
                  <option>Senior Managing Consulting</option>
                  <option>Enterprise Architecture Advisory</option>
                  <option>Transition &amp; Transformation (T&amp;T)</option>
                  <option>DORA, Risk &amp; Governance</option>
                  <option>Platform Strategy &amp; FinOps</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="inq-msg" className="mb-1.5 block text-[12px] font-medium text-[var(--ink-secondary)]">
                Message
              </label>
              <textarea
                id="inq-msg"
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share a brief summary of the role, mandate, or transformation challenge."
                className="w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--surface-solid)]/80 px-3.5 py-2.5 text-[14px] leading-[1.6] text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="min-h-[40px] cursor-pointer px-4 py-2 text-[13px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[40px] cursor-pointer rounded-full bg-[var(--accent)] px-6 py-2 text-[13px] font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
              >
                Prepare Briefing
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
