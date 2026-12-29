import { useEffect, useState } from 'react';
import { Shield } from 'lucide-react';

interface ContentProtectionProps {
  ownerMode: boolean;
  ownerName: string;
}

const EDITABLE_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [data-allow-copy="true"], .allow-select';

function isAllowedTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest(EDITABLE_SELECTOR));
}

/**
 * Polite, client-side anti-copy and image-drag deterrent for public visitors.
 * Automatically pauses inside editable controls, explicitly selectable contact
 * details ([data-allow-copy]), and whenever Owner Edit Mode is unlocked.
 */
export function ContentProtection({ ownerMode, ownerName }: ContentProtectionProps) {
  const [notice, setNotice] = useState(false);

  useEffect(() => {
    if (ownerMode) {
      setNotice(false);
      return;
    }

    let timer: number | undefined;
    const showNotice = () => {
      setNotice(true);
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => setNotice(false), 2200);
    };

    const onContextMenu = (e: MouseEvent) => {
      if (isAllowedTarget(e.target)) return;
      e.preventDefault();
      showNotice();
    };

    const onCopyOrCut = (e: ClipboardEvent) => {
      if (isAllowedTarget(e.target)) return;
      const sel = window.getSelection();
      const anchorEl =
        sel?.anchorNode instanceof Element
          ? sel.anchorNode
          : sel?.anchorNode?.parentElement ?? null;
      if (anchorEl && anchorEl.closest(EDITABLE_SELECTOR)) return;
      e.preventDefault();
      showNotice();
    };

    const onDragStart = (e: DragEvent) => {
      if (isAllowedTarget(e.target)) return;
      if (
        e.target instanceof HTMLImageElement ||
        (e.target instanceof Element && e.target.closest('img, svg'))
      ) {
        e.preventDefault();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      // Never intercept Owner Mode unlock shortcut (Ctrl/Cmd + Alt + Shift + K)
      if ((e.metaKey || e.ctrlKey) && e.altKey && e.shiftKey) return;
      if (isAllowedTarget(e.target)) return;

      const key = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && !e.altKey && (key === 's' || key === 'u')) {
        e.preventDefault();
        showNotice();
      }
    };

    document.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('copy', onCopyOrCut);
    document.addEventListener('cut', onCopyOrCut);
    document.addEventListener('dragstart', onDragStart);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      if (timer) window.clearTimeout(timer);
      document.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('copy', onCopyOrCut);
      document.removeEventListener('cut', onCopyOrCut);
      document.removeEventListener('dragstart', onDragStart);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [ownerMode]);

  if (ownerMode || !notice) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print animate-fade-in fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-[12px] text-[var(--ink)] shadow-lg"
    >
      <Shield className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
      <span className="whitespace-nowrap">
        Content is protected · © {ownerName}
      </span>
    </div>
  );
}
