import { useState, type ElementType, type KeyboardEvent } from 'react';
import { RichTextView } from '../lib/richText';
import { RichTextEditor } from './RichTextEditor';

interface InlineTextProps {
  as?: ElementType;
  value: string;
  editable: boolean;
  onSave: (next: string) => void;
  className?: string;
  multiline?: boolean;
  title?: string;
}

export function InlineText({
  as: Tag = 'span',
  value,
  editable,
  onSave,
  className = '',
  multiline = false,
  title,
}: InlineTextProps) {
  const [richEditing, setRichEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  if (multiline) {
    if (!editable) {
      return <RichTextView value={value} className={className} />;
    }

    if (richEditing) {
      return (
        <div className="no-print my-2 space-y-2">
          <RichTextEditor
            value={draft}
            onChange={setDraft}
            minRows={4}
            autoFocus
            placeholder="Write executive copy…"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = draft.trim();
                if (next && next !== value) onSave(next);
                setRichEditing(false);
              }}
              className="min-h-[32px] cursor-pointer rounded-sm bg-[var(--accent)] px-3.5 py-1 text-[12px] font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft(value);
                setRichEditing(false);
              }}
              className="min-h-[32px] cursor-pointer rounded-sm border border-[var(--border)] px-3 py-1 text-[12px] text-[var(--ink-secondary)] hover:border-[var(--accent)]"
            >
              Cancel
            </button>
          </div>
        </div>
      );
    }

    return (
      <div
        role="button"
        tabIndex={0}
        title={title ?? 'Click to open formatting editor'}
        onClick={() => {
          setDraft(value);
          setRichEditing(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setDraft(value);
            setRichEditing(true);
          }
        }}
        className="editable-field"
      >
        <RichTextView value={value} className={className} />
      </div>
    );
  }

  if (!editable) {
    return <Tag className={className}>{value}</Tag>;
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
    }
    if (e.key === 'Escape') {
      e.currentTarget.textContent = value;
      e.currentTarget.blur();
    }
  };

  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      title={title ?? 'Click to edit directly'}
      onKeyDown={handleKeyDown}
      onBlur={(e: { currentTarget: HTMLElement }) => {
        const next = (e.currentTarget.textContent ?? '').trim();
        if (next && next !== value) {
          onSave(next);
        } else if (!next) {
          e.currentTarget.textContent = value;
        }
      }}
      className={`${className} editable-field`}
    >
      {value}
    </Tag>
  );
}
