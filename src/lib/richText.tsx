import { createElement, Fragment, type ReactNode } from 'react';

const ALLOWED_TAGS = new Set([
  'p',
  'div',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'strike',
  'del',
  'ul',
  'ol',
  'li',
  'blockquote',
  'span',
  'a',
]);

export function safeHref(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || /[\u0000-\u001f\u007f]/.test(trimmed)) return null;
  // Allow single-slash same-origin paths, block protocol-relative URLs (//evil.com)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(trimmed)) return trimmed;
  if (/^www\./i.test(trimmed)) return `https://${trimmed}`;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

export function safeEmail(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(trimmed) ? trimmed : null;
}

export function safeTel(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/[^\d+]/g, '');
  if (!cleaned) return null;
  const normalized = cleaned.startsWith('+')
    ? `+${cleaned.slice(1).replace(/\+/g, '')}`
    : cleaned.replace(/\+/g, '');
  return normalized.replace(/\D/g, '').length >= 6 ? normalized : null;
}

const BLOCK_TAGS = new Set(['p', 'div', 'ul', 'ol', 'li', 'blockquote']);

const ALLOWED_ALIGN = new Set(['left', 'center', 'right', 'justify']);
const ALLOWED_WHITE_SPACE = new Set(['normal', 'pre-wrap', 'pre', 'nowrap']);
const ALLOWED_OVERFLOW_WRAP = new Set(['normal', 'break-word', 'anywhere']);

export function hasRichMarkup(value: string): boolean {
  return /<[a-z][\s\S]*>/i.test(value);
}

export function extractPlainText(value: string): string {
  if (!value) return '';
  if (!hasRichMarkup(value)) return value;
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const doc = new DOMParser().parseFromString(value, 'text/html');
  return (doc.body.textContent ?? '').replace(/\u00a0/g, ' ').trim();
}

function validateStyleMap(el: HTMLElement): Record<string, string> {
  const styles: Record<string, string> = {};

  // Normalize legacy align attribute (e.g. from execCommand) into text-align
  const legacyAlign = el.getAttribute('align')?.toLowerCase().trim();
  if (legacyAlign && ALLOWED_ALIGN.has(legacyAlign)) {
    styles['text-align'] = legacyAlign;
  }

  const rawStyle = el.getAttribute('style') ?? '';
  if (rawStyle) {
    for (const declaration of rawStyle.split(';')) {
      const colonIdx = declaration.indexOf(':');
      if (colonIdx === -1) continue;
      const prop = declaration.slice(0, colonIdx).trim().toLowerCase();
      const val = declaration.slice(colonIdx + 1).trim().toLowerCase();

      if (prop === 'text-align' && ALLOWED_ALIGN.has(val)) {
        styles['text-align'] = val;
      } else if (prop === 'white-space' && ALLOWED_WHITE_SPACE.has(val)) {
        styles['white-space'] = val;
      } else if (prop === 'overflow-wrap' && ALLOWED_OVERFLOW_WRAP.has(val)) {
        styles['overflow-wrap'] = val;
      } else if (prop === 'line-height') {
        const num = Number.parseFloat(val);
        if (Number.isFinite(num) && num >= 1 && num <= 3) {
          styles['line-height'] = String(num);
        }
      } else if (
        (prop === 'margin-left' || prop === 'padding-left') &&
        /^\d+(\.\d+)?(px|rem|em)$/.test(val)
      ) {
        styles[prop] = val;
      }
    }
  }

  return styles;
}

function styleMapToCss(styles: Record<string, string>): string {
  return Object.entries(styles)
    .map(([k, v]) => `${k}: ${v}`)
    .join('; ');
}

function styleMapToReact(styles: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(styles)) {
    const camel = k.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
    out[camel] = v;
  }
  return out;
}

function sanitizeNode(node: Node, outDoc: Document): Node | null {
  if (node.nodeType === Node.TEXT_NODE) {
    return outDoc.createTextNode(node.textContent ?? '');
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return null;

  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();

  // Drop dangerous or embedded containers entirely
  if (['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math'].includes(tag)) {
    return null;
  }

  if (tag === 'br') {
    return outDoc.createElement('br');
  }

  if (!ALLOWED_TAGS.has(tag)) {
    const frag = outDoc.createDocumentFragment();
    for (const child of Array.from(el.childNodes)) {
      const cleaned = sanitizeNode(child, outDoc);
      if (cleaned) frag.appendChild(cleaned);
    }
    return frag;
  }

  const normalizedTag = tag === 'b' ? 'strong' : tag === 'i' ? 'em' : tag === 'strike' || tag === 'del' ? 's' : tag;
  const cleanEl = outDoc.createElement(normalizedTag);

  const styles = validateStyleMap(el);
  const cssText = styleMapToCss(styles);
  if (cssText) {
    cleanEl.setAttribute('style', cssText);
  }

  if (normalizedTag === 'a') {
    const valid = safeHref(el.getAttribute('href'));
    if (!valid) {
      const frag = outDoc.createDocumentFragment();
      for (const child of Array.from(el.childNodes)) {
        const cleaned = sanitizeNode(child, outDoc);
        if (cleaned) frag.appendChild(cleaned);
      }
      return frag;
    }
    cleanEl.setAttribute('href', valid);
    cleanEl.setAttribute('target', '_blank');
    cleanEl.setAttribute('rel', 'noopener noreferrer');
  }

  for (const child of Array.from(el.childNodes)) {
    const cleaned = sanitizeNode(child, outDoc);
    if (cleaned) cleanEl.appendChild(cleaned);
  }

  return cleanEl;
}

export function sanitizeRichHtml(input: string): string {
  if (!input.trim()) return '';
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return input
      .trim()
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
  const parser = new DOMParser();
  const parsed = parser.parseFromString(input, 'text/html');
  const outDoc = document.implementation.createHTMLDocument('');
  const wrapper = outDoc.createElement('div');

  for (const child of Array.from(parsed.body.childNodes)) {
    const cleaned = sanitizeNode(child, outDoc);
    if (cleaned) wrapper.appendChild(cleaned);
  }

  return wrapper.innerHTML.trim();
}

export function plainOrHtmlToEditorHtml(value: string): string {
  if (!value) return '';
  if (hasRichMarkup(value)) return sanitizeRichHtml(value);

  const escaped = value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const paragraphs = escaped.split(/\n{2,}/);
  return paragraphs
    .map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`)
    .join('');
}

export function arrayToBulletHtml(items: string[]): string {
  const clean = items.map((item) => item.trim()).filter(Boolean);
  if (clean.length === 0) return '';
  const listItems = clean
    .map((item) => {
      const escaped = item
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      return `<li>${escaped}</li>`;
    })
    .join('');
  return `<ul>${listItems}</ul>`;
}

function domNodeToReact(node: Node, key: string): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return null;

  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();

  if (['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math'].includes(tag)) {
    return null;
  }

  if (tag === 'br') {
    return createElement('br', { key });
  }

  const children = Array.from(el.childNodes).map((child, idx) =>
    domNodeToReact(child, `${key}-${idx}`)
  );

  if (!ALLOWED_TAGS.has(tag)) {
    return createElement(Fragment, { key }, ...children);
  }

  const normalizedTag = tag === 'b' ? 'strong' : tag === 'i' ? 'em' : tag === 'strike' || tag === 'del' ? 's' : tag;
  const styleMap = validateStyleMap(el);
  const props: Record<string, unknown> = { key };
  if (Object.keys(styleMap).length > 0) {
    props.style = styleMapToReact(styleMap);
  }

  if (normalizedTag === 'a') {
    const valid = safeHref(el.getAttribute('href'));
    if (!valid) {
      return createElement(Fragment, { key }, ...children);
    }
    props.href = valid;
    if (!valid.startsWith('mailto:')) {
      props.target = '_blank';
      props.rel = 'noopener noreferrer';
    }
  }

  return createElement(normalizedTag, props, ...children);
}

interface RichTextViewProps {
  value: string;
  className?: string;
}

export function RichTextView({ value, className = '' }: RichTextViewProps) {
  if (!value) return null;

  if (!hasRichMarkup(value) || typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return <div className={`rich-prose whitespace-pre-line ${className}`}>{value}</div>;
  }

  const parsed = new DOMParser().parseFromString(value, 'text/html');
  const nodes = Array.from(parsed.body.childNodes).map((node, idx) =>
    domNodeToReact(node, `rt-${idx}`)
  );

  // If the HTML has no block wrapper (inline tags only), keep natural wrapping
  const hasBlock = Array.from(parsed.body.children).some((el) =>
    BLOCK_TAGS.has(el.tagName.toLowerCase())
  );

  return (
    <div className={`rich-prose ${hasBlock ? '' : 'whitespace-pre-line'} ${className}`}>
      {nodes}
    </div>
  );
}
