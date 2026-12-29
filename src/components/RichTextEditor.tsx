import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  IndentDecrease,
  IndentIncrease,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Underline,
  Undo2,
  Unlink,
  WrapText,
} from 'lucide-react';
import {
  extractPlainText,
  plainOrHtmlToEditorHtml,
  safeHref,
  sanitizeRichHtml,
} from '../lib/richText';

export interface RichTextEditorProps {
  value: string;
  onChange: (nextHtml: string) => void;
  placeholder?: string;
  minRows?: number;
  compact?: boolean;
  label?: string;
  autoFocus?: boolean;
}

type AlignValue = 'left' | 'center' | 'right' | 'justify';

const LINE_HEIGHT_OPTIONS = [
  { value: '1.4', label: 'Tight (1.4)' },
  { value: '1.65', label: 'Normal (1.65)' },
  { value: '1.85', label: 'Relaxed (1.85)' },
  { value: '2.1', label: 'Loose (2.1)' },
];

interface ToolbarState {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  unorderedList: boolean;
  orderedList: boolean;
  align: AlignValue;
}

function detectInitialWrap(html: string): boolean {
  return !/white-space\s*:\s*(pre|nowrap)/i.test(html);
}

function detectInitialLineHeight(html: string): string {
  const match = html.match(/line-height\s*:\s*(\d+(?:\.\d+)?)/i);
  if (!match) return '1.65';
  const found = LINE_HEIGHT_OPTIONS.find((opt) => opt.value === match[1]);
  return found ? found.value : '1.65';
}

function ToolbarButton({
  active = false,
  title,
  onClick,
  children,
}: {
  active?: boolean;
  title: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      onMouseDown={(e) => {
        // Keep text selection alive inside contentEditable
        e.preventDefault();
        onClick();
      }}
      className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-sm transition-colors ${
        active
          ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
          : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink)]'
      }`}
    >
      {children}
    </button>
  );
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Write executive copy…',
  minRows = 4,
  compact = false,
  label,
  autoFocus = false,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastEmittedRef = useRef<string>('');
  const savedRangeRef = useRef<Range | null>(null);
  const [wrapText, setWrapText] = useState<boolean>(() => detectInitialWrap(value));
  const [lineHeight, setLineHeight] = useState<string>(() => detectInitialLineHeight(value));
  const [linkBarOpen, setLinkBarOpen] = useState(false);
  const [linkInput, setLinkInput] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);
  const [toolbar, setToolbar] = useState<ToolbarState>({
    bold: false,
    italic: false,
    underline: false,
    strike: false,
    unorderedList: false,
    orderedList: false,
    align: 'left',
  });

  // Sync external value changes into the editor without resetting cursor on internal typing
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (value === lastEmittedRef.current) return;
    const normalized = plainOrHtmlToEditorHtml(value);
    el.innerHTML = normalized;
    lastEmittedRef.current = value;
    setWrapText(detectInitialWrap(value));
    setLineHeight(detectInitialLineHeight(value));
  }, [value]);

  useEffect(() => {
    if (autoFocus && editorRef.current) {
      editorRef.current.focus();
      const range = document.createRange();
      range.selectNodeContents(editorRef.current);
      range.collapse(false);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  }, [autoFocus]);

  const emitChange = (nextWrap = wrapText, nextLineHeight = lineHeight) => {
    const el = editorRef.current;
    if (!el) return;

    const raw = sanitizeRichHtml(el.innerHTML);
    if (!raw || extractPlainText(raw) === '') {
      lastEmittedRef.current = '';
      onChange('');
      return;
    }

    // Wrap top-level styles only when non-default wrap or line-height is explicitly set
    const containerStyles: string[] = [];
    if (!nextWrap) containerStyles.push('white-space: pre');
    const numericLineHeight = Number.parseFloat(nextLineHeight);
    if (
      nextLineHeight !== '1.65' &&
      Number.isFinite(numericLineHeight) &&
      numericLineHeight >= 1 &&
      numericLineHeight <= 3
    ) {
      containerStyles.push(`line-height: ${numericLineHeight}`);
    }

    // Avoid nesting redundant outer wrapper if inner already is a single styled div
    const temp = document.createElement('div');
    temp.innerHTML = raw;
    let finalHtml = raw;

    if (
      temp.children.length === 1 &&
      temp.children[0].tagName.toLowerCase() === 'div' &&
      (temp.children[0].hasAttribute('style') &&
        /(white-space|line-height)/i.test(temp.children[0].getAttribute('style') ?? ''))
    ) {
      const inner = temp.children[0].innerHTML;
      finalHtml =
        containerStyles.length > 0
          ? `<div style="${containerStyles.join('; ')}">${inner}</div>`
          : inner;
    } else if (containerStyles.length > 0) {
      finalHtml = `<div style="${containerStyles.join('; ')}">${raw}</div>`;
    }

    lastEmittedRef.current = finalHtml;
    onChange(finalHtml);
  };

  const syncToolbarState = () => {
    const el = editorRef.current;
    if (!el) return;
    const sel = window.getSelection();
    if (!sel || !sel.anchorNode || !el.contains(sel.anchorNode)) return;

    let align: AlignValue = 'left';
    try {
      if (document.queryCommandState('justifyFull')) align = 'justify';
      else if (document.queryCommandState('justifyCenter')) align = 'center';
      else if (document.queryCommandState('justifyRight')) align = 'right';
      else align = 'left';

      setToolbar({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        strike: document.queryCommandState('strikeThrough'),
        unorderedList: document.queryCommandState('insertUnorderedList'),
        orderedList: document.queryCommandState('insertOrderedList'),
        align,
      });
    } catch {
      // Ignore queryCommandState errors in restricted contexts
    }
  };

  useEffect(() => {
    const onSelectionChange = () => syncToolbarState();
    document.addEventListener('selectionchange', onSelectionChange);
    return () => document.removeEventListener('selectionchange', onSelectionChange);
  }, []);

  const runCommand = (cmd: string, arg?: string) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    try {
      document.execCommand('styleWithCSS', false, 'true');
    } catch {
      // Fallback for browsers that ignore styleWithCSS
    }
    document.execCommand(cmd, false, arg);
    syncToolbarState();
    emitChange();
  };

  const applyAlignment = (target: AlignValue) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const cmdMap: Record<AlignValue, string> = {
      left: 'justifyLeft',
      center: 'justifyCenter',
      right: 'justifyRight',
      justify: 'justifyFull',
    };
    try {
      document.execCommand(cmdMap[target], false);
    } catch {
      // Ignore execCommand error
    }

    // Ensure the active block (or all blocks if empty selection) explicitly carries text-align CSS
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && el.contains(sel.anchorNode)) {
      let block: HTMLElement | null =
        sel.anchorNode?.nodeType === Node.ELEMENT_NODE
          ? (sel.anchorNode as HTMLElement)
          : (sel.anchorNode?.parentElement ?? null);

      while (
        block &&
        block !== el &&
        !['P', 'DIV', 'LI', 'BLOCKQUOTE'].includes(block.tagName)
      ) {
        block = block.parentElement;
      }

      if (block && block !== el) {
        block.style.textAlign = target;
      } else if (el.children.length > 0) {
        for (const child of Array.from(el.children) as HTMLElement[]) {
          child.style.textAlign = target;
        }
      } else if (el.textContent?.trim()) {
        const wrapper = document.createElement('p');
        wrapper.style.textAlign = target;
        while (el.firstChild) {
          wrapper.appendChild(el.firstChild);
        }
        el.appendChild(wrapper);
      }
    }

    setToolbar((prev) => ({ ...prev, align: target }));
    emitChange();
  };

  const toggleWrap = () => {
    const next = !wrapText;
    setWrapText(next);
    emitChange(next, lineHeight);
  };

  const handleLineHeightChange = (next: string) => {
    setLineHeight(next);
    emitChange(wrapText, next);
  };

  const openLinkBar = () => {
    const el = editorRef.current;
    if (!el) return;
    setLinkError(null);
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && el.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
      const node =
        sel.anchorNode?.nodeType === Node.ELEMENT_NODE
          ? (sel.anchorNode as HTMLElement)
          : sel.anchorNode?.parentElement;
      const existingAnchor = node?.closest('a');
      setLinkInput(existingAnchor?.getAttribute('href') ?? '');
    } else {
      savedRangeRef.current = null;
      setLinkInput('');
    }
    setLinkBarOpen((prev) => !prev);
  };

  const applyLink = () => {
    const el = editorRef.current;
    if (!el) return;
    const valid = safeHref(linkInput);
    if (!valid) {
      setLinkError('Enter a valid https://, http://, or mailto: address.');
      return;
    }

    el.focus();
    const sel = window.getSelection();
    if (savedRangeRef.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }

    if (sel && sel.isCollapsed) {
      // No text selected — insert the URL itself as clickable text
      const anchor = document.createElement('a');
      anchor.href = valid;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.textContent = linkInput.trim();
      if (savedRangeRef.current) {
        savedRangeRef.current.insertNode(anchor);
      } else {
        el.appendChild(anchor);
      }
    } else {
      document.execCommand('createLink', false, valid);
    }

    setLinkBarOpen(false);
    setLinkInput('');
    setLinkError(null);
    savedRangeRef.current = null;
    emitChange();
  };

  const stats = useMemo(() => {
    const plain = extractPlainText(value);
    const words = plain ? plain.split(/\s+/).filter(Boolean).length : 0;
    return { words, chars: plain.length };
  }, [value]);

  const minHeightPx = Math.max(compact ? 72 : 112, minRows * 24);

  return (
    <div className="space-y-1">
      {label && (
        <label className="mb-1 block text-[11px] font-medium text-[var(--ink-muted)]">
          {label}
        </label>
      )}
      <div className="overflow-hidden rounded-sm border border-[var(--border)] bg-[var(--surface)] transition-colors focus-within:border-[var(--accent)]">
        {/* Toolbar */}
        <div
          role="toolbar"
          aria-label="Text formatting toolbar"
          className="flex flex-wrap items-center gap-0.5 border-b border-[var(--border)] bg-[var(--bg-subtle)] px-2 py-1.5"
        >
          {/* Undo / Redo */}
          <ToolbarButton title="Undo" onClick={() => runCommand('undo')}>
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton title="Redo" onClick={() => runCommand('redo')}>
            <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>

          <span aria-hidden="true" className="mx-1 h-4 w-[1px] bg-[var(--border-strong)]" />

          {/* Emphasis */}
          <ToolbarButton
            active={toolbar.bold}
            title="Bold"
            onClick={() => runCommand('bold')}
          >
            <Bold className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            active={toolbar.italic}
            title="Italic"
            onClick={() => runCommand('italic')}
          >
            <Italic className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            active={toolbar.underline}
            title="Underline"
            onClick={() => runCommand('underline')}
          >
            <Underline className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            active={toolbar.strike}
            title="Strikethrough"
            onClick={() => runCommand('strikeThrough')}
          >
            <Strikethrough className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>

          <span aria-hidden="true" className="mx-1 h-4 w-[1px] bg-[var(--border-strong)]" />

          {/* Alignment & Justification */}
          <ToolbarButton
            active={toolbar.align === 'left'}
            title="Align left"
            onClick={() => applyAlignment('left')}
          >
            <AlignLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            active={toolbar.align === 'center'}
            title="Align center"
            onClick={() => applyAlignment('center')}
          >
            <AlignCenter className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            active={toolbar.align === 'right'}
            title="Align right"
            onClick={() => applyAlignment('right')}
          >
            <AlignRight className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            active={toolbar.align === 'justify'}
            title="Justify text"
            onClick={() => applyAlignment('justify')}
          >
            <AlignJustify className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>

          <span aria-hidden="true" className="mx-1 h-4 w-[1px] bg-[var(--border-strong)]" />

          {/* Lists, Quote & Indent */}
          <ToolbarButton
            active={toolbar.unorderedList}
            title="Bullet list"
            onClick={() => runCommand('insertUnorderedList')}
          >
            <List className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            active={toolbar.orderedList}
            title="Numbered list"
            onClick={() => runCommand('insertOrderedList')}
          >
            <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
          {!compact && (
            <>
              <ToolbarButton
                title="Quote block"
                onClick={() => runCommand('formatBlock', 'BLOCKQUOTE')}
              >
                <Quote className="h-3.5 w-3.5" aria-hidden="true" />
              </ToolbarButton>
              <ToolbarButton title="Decrease indent" onClick={() => runCommand('outdent')}>
                <IndentDecrease className="h-3.5 w-3.5" aria-hidden="true" />
              </ToolbarButton>
              <ToolbarButton title="Increase indent" onClick={() => runCommand('indent')}>
                <IndentIncrease className="h-3.5 w-3.5" aria-hidden="true" />
              </ToolbarButton>
            </>
          )}

          <span aria-hidden="true" className="mx-1 h-4 w-[1px] bg-[var(--border-strong)]" />

          {/* Text Wrap toggle */}
          <button
            type="button"
            title={wrapText ? 'Word wrap enabled (click to disable)' : 'Word wrap disabled (click to enable)'}
            aria-label="Toggle text wrapping"
            aria-pressed={wrapText}
            onMouseDown={(e) => {
              e.preventDefault();
              toggleWrap();
            }}
            className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-sm border px-2 text-[11px] font-medium transition-colors ${
              wrapText
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-strong)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            <WrapText className="h-3 w-3" aria-hidden="true" />
            <span>Wrap</span>
          </button>

          {/* Line Spacing */}
          {!compact && (
            <select
              aria-label="Line spacing"
              title="Line spacing"
              value={lineHeight}
              onChange={(e) => handleLineHeightChange(e.target.value)}
              className="ml-0.5 h-7 cursor-pointer rounded-sm border border-[var(--border)] bg-[var(--surface)] px-1.5 text-[11px] text-[var(--ink-secondary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {LINE_HEIGHT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}

          <ToolbarButton
            active={linkBarOpen}
            title="Insert or edit link"
            onClick={openLinkBar}
          >
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
          <ToolbarButton
            title="Remove link"
            onClick={() => runCommand('unlink')}
          >
            <Unlink className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>

          <ToolbarButton
            title="Clear formatting"
            onClick={() => runCommand('removeFormat')}
          >
            <RemoveFormatting className="h-3.5 w-3.5" aria-hidden="true" />
          </ToolbarButton>
        </div>

        {/* Inline Hyperlink Composer Bar */}
        {linkBarOpen && (
          <div className="space-y-1.5 border-b border-[var(--border)] bg-[var(--surface)] px-2.5 py-2">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="url"
                value={linkInput}
                onChange={(e) => {
                  setLinkInput(e.target.value);
                  if (linkError) setLinkError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    applyLink();
                  } else if (e.key === 'Escape') {
                    setLinkBarOpen(false);
                    setLinkError(null);
                  }
                }}
                placeholder="https://example.com"
                aria-label="Hyperlink URL"
                className="min-w-[180px] flex-1 rounded-sm border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[12px] text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                autoFocus
              />
              <button
                type="button"
                onClick={applyLink}
                className="cursor-pointer rounded-sm bg-[var(--accent)] px-3 py-1 text-[11px] font-medium text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]"
              >
                Apply
              </button>
              <button
                type="button"
                onClick={() => {
                  setLinkBarOpen(false);
                  setLinkError(null);
                }}
                className="cursor-pointer rounded-sm border border-[var(--border)] px-2.5 py-1 text-[11px] text-[var(--ink-secondary)] hover:border-[var(--accent)]"
              >
                Cancel
              </button>
            </div>
            {linkError && <p className="text-[11px] text-red-600">{linkError}</p>}
          </div>
        )}

        {/* Editing Surface */}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label={label ?? placeholder}
          data-placeholder={placeholder}
          onInput={() => emitChange()}
          onKeyUp={syncToolbarState}
          onMouseUp={syncToolbarState}
          onPaste={(e) => {
            // Paste clean plain text to keep typography consistent
            e.preventDefault();
            const text = e.clipboardData.getData('text/plain');
            document.execCommand('insertText', false, text);
            emitChange();
          }}
          style={{
            minHeight: `${minHeightPx}px`,
            lineHeight,
            whiteSpace: wrapText ? 'normal' : 'pre',
            overflowWrap: wrapText ? 'break-word' : 'normal',
          }}
          className={`rich-editor-canvas rich-prose w-full px-3 py-2.5 text-[13.5px] text-[var(--ink)] focus:outline-none ${
            wrapText ? 'overflow-x-hidden' : 'overflow-x-auto'
          }`}
        />

        {/* Quiet status strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-1 text-[10.5px] text-[var(--ink-muted)]">
          <span className="font-mono-tabular">
            {stats.words} {stats.words === 1 ? 'word' : 'words'} · {stats.chars} chars
          </span>
          <span className="capitalize">
            {toolbar.align} · {wrapText ? 'Wrap on' : 'No wrap'} · Line {lineHeight}
          </span>
        </div>
      </div>
    </div>
  );
}
