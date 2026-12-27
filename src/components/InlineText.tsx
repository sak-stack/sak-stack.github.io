import type { ElementType, KeyboardEvent } from 'react';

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
  if (!editable) {
    return <Tag className={className}>{value}</Tag>;
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (!multiline && e.key === 'Enter') {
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
