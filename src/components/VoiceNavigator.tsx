import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
  X,
} from 'lucide-react';
import type { UseCaseProgram } from '../data/portfolioData';

export interface ExternalCaseCommand {
  seq: number;
  action: 'select' | 'focus' | 'matrix' | 'collapse';
  caseId?: string;
  scroll?: boolean;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

const NUMBER_WORDS: Record<string, number> = {
  one: 1,
  first: 1,
  two: 2,
  second: 2,
  three: 3,
  third: 3,
  four: 4,
  fourth: 4,
  five: 5,
  fifth: 5,
  six: 6,
  sixth: 6,
  seven: 7,
  seventh: 7,
  eight: 8,
  eighth: 8,
};

function parseRequestedCaseNumber(text: string): number | null {
  const digitMatch = text.match(/\b(?:use\s*case|case|number)\s*(?:0?([1-9]))\b/);
  if (digitMatch) return Number(digitMatch[1]);
  const wordMatch = text.match(
    /\b(?:use\s*case|case)\s+(one|first|two|second|three|third|four|fourth|five|fifth|six|sixth|seven|seventh|eight|eighth)\b/
  );
  if (wordMatch) return NUMBER_WORDS[wordMatch[1]] ?? null;
  return null;
}

const WALKTHROUGH_INTERVAL_MS = 4500;

interface VoiceNavigatorProps {
  useCases: UseCaseProgram[];
  listening: boolean;
  onListeningChange: (next: boolean) => void;
  panelOpen: boolean;
  onPanelOpenChange: (open: boolean) => void;
  onCaseCommand: (command: Omit<ExternalCaseCommand, 'seq'>) => void;
  onOpenInquiry: () => void;
  onOpenPrintPreview: () => void;
  onSetTheme: (dark: boolean) => void;
  disabled?: boolean;
}

export function VoiceNavigator({
  useCases,
  listening,
  onListeningChange,
  panelOpen,
  onPanelOpenChange,
  onCaseCommand,
  onOpenInquiry,
  onOpenPrintPreview,
  onSetTheme,
  disabled = false,
}: VoiceNavigatorProps) {
  const [supported] = useState<boolean>(() => Boolean(getSpeechRecognitionCtor()));
  const [transcript, setTranscript] = useState('');
  const [status, setStatus] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [tourActive, setTourActive] = useState(false);
  const [tourPaused, setTourPaused] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const shouldListenRef = useRef(false);
  const tourIndexRef = useRef(0);
  const tourActiveRef = useRef(false);
  const tourPausedRef = useRef(false);
  const lastCommandRef = useRef<{ text: string; at: number }>({ text: '', at: 0 });
  const statusTimerRef = useRef<number | null>(null);
  const tourTimerRef = useRef<number | null>(null);

  tourIndexRef.current = tourIndex;
  tourActiveRef.current = tourActive;
  tourPausedRef.current = tourPaused;

  const showStatus = useCallback((message: string, autoClearMs = 4500) => {
    setErrorMsg('');
    setStatus(message);
    if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    if (autoClearMs > 0) {
      statusTimerRef.current = window.setTimeout(() => {
        setStatus((prev) => (prev === message ? '' : prev));
      }, autoClearMs);
    }
  }, []);

  const stopListening = useCallback(() => {
    shouldListenRef.current = false;
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore stop errors if already ended
    }
    onListeningChange(false);
  }, [onListeningChange]);

  const scrollToSection = useCallback((id: string) => {
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const selectTourCase = useCallback(
    (idx: number, announce = true) => {
      if (useCases.length === 0) return;
      const clamped = ((idx % useCases.length) + useCases.length) % useCases.length;
      const item = useCases[clamped];
      setTourIndex(clamped);
      onCaseCommand({ action: 'select', caseId: item.id, scroll: true });
      if (announce) {
        showStatus(`Use Case ${item.index} of ${String(useCases.length).padStart(2, '0')} · ${item.company}`, 0);
      }
    },
    [useCases, onCaseCommand, showStatus]
  );

  const startWalkthrough = useCallback(() => {
    if (useCases.length === 0) return;
    onPanelOpenChange(true);
    setTourActive(true);
    setTourPaused(false);
    selectTourCase(0, true);
  }, [useCases.length, onPanelOpenChange, selectTourCase]);

  const stopWalkthrough = useCallback(() => {
    setTourActive(false);
    setTourPaused(false);
    if (tourTimerRef.current) {
      window.clearTimeout(tourTimerRef.current);
      tourTimerRef.current = null;
    }
    showStatus('Walkthrough stopped.', 3000);
  }, [showStatus]);

  const stepWalkthrough = useCallback(
    (delta: number) => {
      if (useCases.length === 0) return;
      const next = tourActiveRef.current ? tourIndexRef.current + delta : delta >= 0 ? 0 : useCases.length - 1;
      onPanelOpenChange(true);
      setTourActive(true);
      selectTourCase(next, true);
    },
    [useCases.length, onPanelOpenChange, selectTourCase]
  );

  // Advance automatically while the walkthrough is active and unpaused
  useEffect(() => {
    if (!tourActive || tourPaused || useCases.length === 0) return;
    if (tourTimerRef.current) window.clearTimeout(tourTimerRef.current);

    tourTimerRef.current = window.setTimeout(() => {
      if (!tourActiveRef.current || tourPausedRef.current) return;
      const nextIdx = tourIndexRef.current + 1;
      if (nextIdx >= useCases.length) {
        setTourActive(false);
        setTourPaused(false);
        showStatus('Finished walking through all use cases.', 4500);
        return;
      }
      selectTourCase(nextIdx, true);
    }, WALKTHROUGH_INTERVAL_MS);

    return () => {
      if (tourTimerRef.current) {
        window.clearTimeout(tourTimerRef.current);
        tourTimerRef.current = null;
      }
    };
  }, [tourActive, tourPaused, tourIndex, useCases.length, selectTourCase, showStatus]);

  const runVoiceCommand = useCallback(
    (raw: string) => {
      const text = raw.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
      if (!text) return;

      // Avoid double-triggering identical transcripts within 1.4s
      const now = Date.now();
      if (lastCommandRef.current.text === text && now - lastCommandRef.current.at < 1400) {
        return;
      }

      // Stop / pause controls
      if (/\b(stop listening|mic off|microphone off|turn off voice)\b/.test(text)) {
        lastCommandRef.current = { text, at: now };
        stopListening();
        showStatus('Voice control stopped.', 3000);
        return;
      }

      if (/\b(pause|hold on|wait)\b/.test(text)) {
        if (tourActiveRef.current) {
          lastCommandRef.current = { text, at: now };
          setTourPaused(true);
          showStatus('Walkthrough paused.', 0);
        }
        return;
      }

      if (/\b(resume|continue|keep going)\b/.test(text)) {
        if (tourActiveRef.current) {
          lastCommandRef.current = { text, at: now };
          setTourPaused(false);
          const current = useCases[tourIndexRef.current];
          showStatus(
            current
              ? `Resumed · Use Case ${current.index} (${current.company})`
              : 'Walkthrough resumed.',
            0
          );
        }
        return;
      }

      if (/\b(stop tour|stop walkthrough|stop)\b/.test(text)) {
        lastCommandRef.current = { text, at: now };
        if (tourActiveRef.current) {
          stopWalkthrough();
        } else {
          stopListening();
          showStatus('Voice control stopped.', 3000);
        }
        return;
      }

      // Walkthrough trigger
      if (
        /\b(walk\s*through|walkthrough|tour|go through|step through|play)\b.*\b(use\s*cases?|cases?|programs?|page)\b/.test(text) ||
        /\b(start|begin|auto)\s+(walk\s*through|tour)\b/.test(text) ||
        /^walk\s*through$/.test(text)
      ) {
        lastCommandRef.current = { text, at: now };
        startWalkthrough();
        return;
      }

      // Next / previous case
      if (/\b(next|forward)\b/.test(text) && (tourActiveRef.current || /\b(case|one|item)\b/.test(text))) {
        lastCommandRef.current = { text, at: now };
        stepWalkthrough(1);
        return;
      }
      if (/\b(previous|prev|back)\b/.test(text) && (tourActiveRef.current || /\b(case|one|item)\b/.test(text))) {
        lastCommandRef.current = { text, at: now };
        stepWalkthrough(-1);
        return;
      }

      // Specific use case by number or company keyword
      const requestedNum = parseRequestedCaseNumber(text);
      if (requestedNum !== null && requestedNum >= 1 && requestedNum <= useCases.length) {
        lastCommandRef.current = { text, at: now };
        setTourActive(false);
        setTourPaused(false);
        selectTourCase(requestedNum - 1, true);
        return;
      }

      const matchedByCompany = useCases.find((item) => {
        const companyToken = item.company.toLowerCase().trim();
        return companyToken.length >= 3 && text.includes(companyToken);
      });
      if (matchedByCompany) {
        lastCommandRef.current = { text, at: now };
        const idx = useCases.indexOf(matchedByCompany);
        setTourActive(false);
        setTourPaused(false);
        selectTourCase(idx, true);
        return;
      }

      // Use Cases view modes & collapse
      if (/\b(matrix|all matrix|table view|show table)\b/.test(text)) {
        lastCommandRef.current = { text, at: now };
        setTourActive(false);
        onCaseCommand({ action: 'matrix', scroll: true });
        showStatus('Switched to All Matrix view.');
        return;
      }

      if (/\b(interactive view|focus view|interactive mode)\b/.test(text)) {
        lastCommandRef.current = { text, at: now };
        onCaseCommand({ action: 'focus', scroll: true });
        showStatus('Switched to Interactive Use Cases view.');
        return;
      }

      if (/\b(collapse|close case|fold)\b/.test(text)) {
        lastCommandRef.current = { text, at: now };
        setTourActive(false);
        onCaseCommand({ action: 'collapse' });
        showStatus('Collapsed use case details.');
        return;
      }

      // Section navigation
      if (/\b(use\s*cases?|programs?|mandates?)\b/.test(text)) {
        lastCommandRef.current = { text, at: now };
        scrollToSection('use-cases');
        showStatus('Scrolling to Use Cases.');
        return;
      }

      if (/\b(overview|top|home|beginning|start of page)\b/.test(text)) {
        lastCommandRef.current = { text, at: now };
        setTourActive(false);
        scrollToSection('top');
        showStatus('Scrolling to Overview.');
        return;
      }

      if (/\b(ledger|honors?|recognition|certifications?|credentials?|education)\b/.test(text)) {
        lastCommandRef.current = { text, at: now };
        scrollToSection('ledger');
        showStatus('Scrolling to Recognition & Credentials.');
        return;
      }

      if (/\b(footprint|map|poland|location|contact|phone|primary contact|reach)\b/.test(text)) {
        lastCommandRef.current = { text, at: now };
        scrollToSection('footprint');
        showStatus('Scrolling to Global Footprint & Contact.');
        return;
      }

      // Smooth relative scrolling
      if (/\b(scroll down|move down|go down|page down|down)\b/.test(text)) {
        lastCommandRef.current = { text, at: now };
        window.scrollBy({ top: Math.round(window.innerHeight * 0.78), behavior: 'smooth' });
        showStatus('Scrolling down.', 2500);
        return;
      }

      if (/\b(scroll up|move up|go up|page up|up)\b/.test(text)) {
        lastCommandRef.current = { text, at: now };
        window.scrollBy({ top: -Math.round(window.innerHeight * 0.78), behavior: 'smooth' });
        showStatus('Scrolling up.', 2500);
        return;
      }

      if (/\b(bottom|end of page|footer)\b/.test(text)) {
        lastCommandRef.current = { text, at: now };
        window.scrollTo({
          top: document.documentElement.scrollHeight,
          behavior: 'smooth',
        });
        showStatus('Scrolling to the bottom.');
        return;
      }

      // Page actions
      if (/\b(schedule|briefing|inquiry|message)\b/.test(text)) {
        lastCommandRef.current = { text, at: now };
        onOpenInquiry();
        showStatus('Opened briefing inquiry.');
        return;
      }

      if (/\b(print|two page|pdf preview)\b/.test(text)) {
        lastCommandRef.current = { text, at: now };
        onOpenPrintPreview();
        showStatus('Opened 2-page print preview.');
        return;
      }

      if (/\bdark mode\b/.test(text)) {
        lastCommandRef.current = { text, at: now };
        onSetTheme(true);
        showStatus('Switched to dark mode.');
        return;
      }

      if (/\blight mode\b/.test(text)) {
        lastCommandRef.current = { text, at: now };
        onSetTheme(false);
        showStatus('Switched to light mode.');
      }
    },
    [
      useCases,
      stopListening,
      stopWalkthrough,
      startWalkthrough,
      stepWalkthrough,
      selectTourCase,
      onCaseCommand,
      scrollToSection,
      onOpenInquiry,
      onOpenPrintPreview,
      onSetTheme,
      showStatus,
    ]
  );

  // Keep latest command runner available inside long-lived recognition callbacks
  const runCommandRef = useRef(runVoiceCommand);
  runCommandRef.current = runVoiceCommand;

  useEffect(() => {
    if (disabled && listening) {
      stopListening();
    }
  }, [disabled, listening, stopListening]);

  // Start / stop browser SpeechRecognition when `listening` changes
  useEffect(() => {
    if (!listening) {
      shouldListenRef.current = false;
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop errors
      }
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      onPanelOpenChange(true);
      onListeningChange(false);
      setErrorMsg('Voice input is not supported in this browser. Try Chrome, Edge, or Safari.');
      return;
    }

    shouldListenRef.current = true;
    onPanelOpenChange(true);
    setErrorMsg('');
    setTranscript('');
    showStatus('Listening… say “walk through use cases” or a section name.', 0);

    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let interim = '';
      let finalText = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i][0]?.transcript ?? '';
        if (event.results[i].isFinal) {
          finalText += `${chunk} `;
        } else {
          interim += chunk;
        }
      }
      const display = (finalText || interim).trim();
      if (display) setTranscript(display);
      if (finalText.trim()) {
        runCommandRef.current(finalText);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'no-speech' || event.error === 'aborted') return;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        shouldListenRef.current = false;
        onListeningChange(false);
        setErrorMsg('Microphone permission was blocked. Allow access in your browser to use voice scroll.');
        return;
      }
      setErrorMsg('Voice recognition paused. Tap the mic to try again.');
    };

    recognition.onend = () => {
      if (shouldListenRef.current) {
        try {
          recognition.start();
        } catch {
          shouldListenRef.current = false;
          onListeningChange(false);
        }
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      shouldListenRef.current = false;
      onListeningChange(false);
      setErrorMsg('Could not start the microphone. Tap the mic to try again.');
    }

    return () => {
      shouldListenRef.current = false;
      try {
        recognition.abort();
      } catch {
        // Ignore cleanup errors
      }
      recognitionRef.current = null;
    };
  }, [listening, onListeningChange, onPanelOpenChange, showStatus]);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
      if (tourTimerRef.current) window.clearTimeout(tourTimerRef.current);
    };
  }, []);

  if (!panelOpen && !listening && !tourActive && !status && !errorMsg) {
    return null;
  }

  const currentTourItem = tourActive ? useCases[tourIndex] : null;

  return (
    <aside
      aria-label="Voice navigation"
      className="no-print animate-fade-in fixed bottom-5 left-5 right-5 z-40 max-w-[360px] border border-[var(--border-strong)] bg-[var(--surface)]/95 p-3.5 text-[var(--ink)] shadow-lg backdrop-blur-xs sm:right-auto"
    >
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {errorMsg || status}
      </div>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border ${
              listening
                ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]'
                : 'border-[var(--border)] text-[var(--ink-secondary)]'
            }`}
          >
            {listening ? (
              <Mic className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
            ) : (
              <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
              {listening ? 'Voice Control Active' : tourActive ? 'Guided Walkthrough' : 'Voice Navigation'}
            </p>
            {errorMsg ? (
              <p className="mt-0.5 text-[12px] leading-snug text-[var(--ink-secondary)]">
                {errorMsg}
              </p>
            ) : (
              <p className="mt-0.5 truncate text-[12px] text-[var(--ink-secondary)]">
                {status || (transcript ? `“${transcript}”` : 'Ready for a command.')}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            stopListening();
            setTourActive(false);
            setTourPaused(false);
            setStatus('');
            setErrorMsg('');
            onPanelOpenChange(false);
          }}
          aria-label="Close voice navigation"
          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {listening && transcript && !errorMsg && (
        <p className="mt-2 border-l-2 border-[var(--accent)] pl-2.5 text-[11.5px] italic text-[var(--ink)]">
          “{transcript}”
        </p>
      )}

      {tourActive && currentTourItem && (
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5">
          <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
            {currentTourItem.index} / {String(useCases.length).padStart(2, '0')} {tourPaused ? '· Paused' : ''}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => stepWalkthrough(-1)}
              aria-label="Previous use case"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-[var(--border)] text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <SkipBack className="h-3 w-3" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setTourPaused((prev) => {
                  const next = !prev;
                  showStatus(
                    next
                      ? 'Walkthrough paused.'
                      : `Resumed · Use Case ${currentTourItem.index} (${currentTourItem.company})`,
                    0
                  );
                  return next;
                });
              }}
              aria-label={tourPaused ? 'Resume walkthrough' : 'Pause walkthrough'}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-[var(--border)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {tourPaused ? (
                <Play className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Pause className="h-3 w-3" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => stepWalkthrough(1)}
              aria-label="Next use case"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-[var(--border)] text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <SkipForward className="h-3 w-3" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={stopWalkthrough}
              aria-label="Stop walkthrough"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-[var(--border)] text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <Square className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Quiet quick prompts / fallback tap action */}
      {!tourActive && (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[var(--border)] pt-2.5 text-[11px] text-[var(--ink-muted)]">
          <button
            type="button"
            onClick={startWalkthrough}
            className="cursor-pointer border-b border-[var(--accent)]/60 font-medium text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
          >
            Walk through use cases
          </button>
          <span>“Footprint”</span>
          <span>“Ledger”</span>
          {supported && !listening && (
            <button
              type="button"
              onClick={() => onListeningChange(true)}
              className="ml-auto cursor-pointer font-medium text-[var(--ink)] hover:text-[var(--accent)]"
            >
              Start mic
            </button>
          )}
        </div>
      )}
    </aside>
  );
}
