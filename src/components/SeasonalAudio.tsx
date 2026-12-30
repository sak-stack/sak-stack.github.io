import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';

export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';
export type SeasonSelection = 'auto' | SeasonId;

export interface SeasonProfile {
  id: SeasonId;
  label: string;
  mood: string;
  months: string;
  padFreqs: number[];
  chimeFreqs: number[];
  filterHz: number;
  chimeGain: number;
  chimeIntervalMs: [number, number];
  breezeGain: number;
  breezeHz: number;
  oscType: OscillatorType;
}

export const SEASON_PROFILES: Record<SeasonId, SeasonProfile> = {
  winter: {
    id: 'winter',
    label: 'Winter',
    mood: 'Frost & Hearth',
    months: 'Dec – Feb',
    // Warm Cmaj9 / Am11 stillness with crystalline soft celesta drops
    padFreqs: [130.81, 196.0, 246.94, 293.66],
    chimeFreqs: [523.25, 587.33, 659.25, 783.99, 987.77, 1046.5],
    filterHz: 420,
    chimeGain: 0.045,
    chimeIntervalMs: [3400, 6200],
    breezeGain: 0.008,
    breezeHz: 320,
    oscType: 'sine',
  },
  spring: {
    id: 'spring',
    label: 'Spring',
    mood: 'First Light',
    months: 'Mar – May',
    // Airy F-Lydian pad with delicate light harmonic plucks
    padFreqs: [174.61, 220.0, 261.63, 329.63],
    chimeFreqs: [392.0, 440.0, 523.25, 659.25, 783.99, 880.0],
    filterHz: 560,
    chimeGain: 0.048,
    chimeIntervalMs: [2800, 5200],
    breezeGain: 0.011,
    breezeHz: 480,
    oscType: 'triangle',
  },
  summer: {
    id: 'summer',
    label: 'Summer',
    mood: 'Open Horizon',
    months: 'Jun – Aug',
    // Golden Dmaj9 warmth with soft coastal air
    padFreqs: [146.83, 220.0, 277.18, 329.63],
    chimeFreqs: [440.0, 493.88, 554.37, 659.25, 739.99, 880.0],
    filterHz: 520,
    chimeGain: 0.038,
    chimeIntervalMs: [3600, 6800],
    breezeGain: 0.016,
    breezeHz: 420,
    oscType: 'sine',
  },
  autumn: {
    id: 'autumn',
    label: 'Autumn',
    mood: 'Amber Dusk',
    months: 'Sep – Nov',
    // Mellow Gm9 cello-warm filtered bed with contemplative mid chimes
    padFreqs: [98.0, 146.83, 174.61, 233.08],
    chimeFreqs: [293.66, 349.23, 392.0, 440.0, 466.16, 587.33],
    filterHz: 360,
    chimeGain: 0.052,
    chimeIntervalMs: [3800, 7200],
    breezeGain: 0.012,
    breezeHz: 290,
    oscType: 'triangle',
  },
};

const SEASON_ORDER: SeasonId[] = ['spring', 'summer', 'autumn', 'winter'];
const SEASON_PREF_KEY = 'sak-monograph-audio-season';
const VOLUME_PREF_KEY = 'sak-monograph-audio-volume';

export function detectCurrentSeason(date = new Date()): SeasonId {
  const month = date.getMonth(); // 0 = Jan ... 11 = Dec
  if (month === 11 || month === 0 || month === 1) return 'winter';
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  return 'autumn';
}

export function getInitialSeasonSelection(): SeasonSelection {
  try {
    const saved = window.localStorage.getItem(SEASON_PREF_KEY);
    if (
      saved === 'auto' ||
      saved === 'spring' ||
      saved === 'summer' ||
      saved === 'autumn' ||
      saved === 'winter'
    ) {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'auto';
}

export function getInitialVolume(): number {
  try {
    const raw = window.localStorage.getItem(VOLUME_PREF_KEY);
    const num = raw === null ? NaN : Number(raw);
    if (Number.isFinite(num) && num >= 0 && num <= 1) return num;
  } catch {
    // Ignore storage errors
  }
  return 0.45;
}

interface AudioGraph {
  ctx: AudioContext;
  masterGain: GainNode;
  cleanupNodes: () => void;
}

function buildSeasonGraph(ctx: AudioContext, profile: SeasonProfile): AudioGraph {
  const masterGain = ctx.createGain();
  masterGain.gain.value = 0;

  // Soft warm stereo-style feedback echo for gentle hall bloom
  const dryGain = ctx.createGain();
  dryGain.gain.value = 0.72;
  const wetGain = ctx.createGain();
  wetGain.gain.value = 0.36;

  const delay = ctx.createDelay(1.2);
  delay.delayTime.value = 0.48;
  const delayFilter = ctx.createBiquadFilter();
  delayFilter.type = 'lowpass';
  delayFilter.frequency.value = 900;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.42;

  delay.connect(delayFilter);
  delayFilter.connect(feedback);
  feedback.connect(delay);
  delayFilter.connect(wetGain);

  dryGain.connect(masterGain);
  wetGain.connect(masterGain);
  masterGain.connect(ctx.destination);

  // Main low-pass bus for warm, non-fatiguing pad
  const padFilter = ctx.createBiquadFilter();
  padFilter.type = 'lowpass';
  padFilter.frequency.value = profile.filterHz;
  padFilter.Q.value = 0.7;

  const padBus = ctx.createGain();
  padBus.gain.value = 0.14;
  padBus.connect(padFilter);
  padFilter.connect(dryGain);
  padFilter.connect(delay);

  // Subtle slow breath LFO on the filter cutoff
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.type = 'sine';
  lfo.frequency.value = 0.075;
  lfoGain.gain.value = 65;
  lfo.connect(lfoGain);
  lfoGain.connect(padFilter.frequency);
  lfo.start();

  // Layer warm slightly detuned oscillators for the chord bed
  const activeOscs: OscillatorNode[] = [lfo];
  profile.padFreqs.forEach((freq, idx) => {
    const oscA = ctx.createOscillator();
    oscA.type = idx % 2 === 0 ? profile.oscType : 'sine';
    oscA.frequency.value = freq;
    oscA.detune.value = -4 + idx * 1.5;

    const oscB = ctx.createOscillator();
    oscB.type = 'sine';
    oscB.frequency.value = freq * (idx === 0 ? 1 : 0.9985);
    oscB.detune.value = 4.5 - idx * 1.2;

    const voiceGain = ctx.createGain();
    voiceGain.gain.value = idx === 0 ? 0.36 : 0.24;

    oscA.connect(voiceGain);
    oscB.connect(voiceGain);
    voiceGain.connect(padBus);

    oscA.start();
    oscB.start();
    activeOscs.push(oscA, oscB);
  });

  // Gentle filtered pink-ish air breeze bed
  const noiseBufferSize = ctx.sampleRate * 3;
  const noiseBuffer = ctx.createBuffer(1, noiseBufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < noiseBufferSize; i++) {
    const white = Math.random() * 2 - 1;
    data[i] = (lastOut + 0.02 * white) / 1.02;
    lastOut = data[i];
    data[i] *= 1.6;
  }

  const breezeSource = ctx.createBufferSource();
  breezeSource.buffer = noiseBuffer;
  breezeSource.loop = true;

  const breezeFilter = ctx.createBiquadFilter();
  breezeFilter.type = 'bandpass';
  breezeFilter.frequency.value = profile.breezeHz;
  breezeFilter.Q.value = 0.65;

  const breezeGainNode = ctx.createGain();
  breezeGainNode.gain.value = profile.breezeGain;

  breezeSource.connect(breezeFilter);
  breezeFilter.connect(breezeGainNode);
  breezeGainNode.connect(dryGain);
  breezeSource.start();

  // Sparse melodic chime / harp accents blooming into the delay tail
  let disposed = false;
  let chimeTimer: number | null = null;
  let lastNoteIdx = -1;

  const scheduleChime = () => {
    if (disposed) return;
    const [minMs, maxMs] = profile.chimeIntervalMs;
    const wait = minMs + Math.random() * (maxMs - minMs);
    chimeTimer = window.setTimeout(() => {
      if (disposed) return;
      if (ctx.state === 'running') {
        let pick = Math.floor(Math.random() * profile.chimeFreqs.length);
        if (pick === lastNoteIdx && profile.chimeFreqs.length > 1) {
          pick = (pick + 1) % profile.chimeFreqs.length;
        }
        lastNoteIdx = pick;

        const now = ctx.currentTime;
        const noteFreq = profile.chimeFreqs[pick];
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const env = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.value = noteFreq;

        overtone.type = 'sine';
        overtone.frequency.value = noteFreq * 2;
        const overtoneGain = ctx.createGain();
        overtoneGain.gain.value = 0.14;

        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(profile.chimeGain, now + 0.14);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);

        osc.connect(env);
        overtone.connect(overtoneGain);
        overtoneGain.connect(env);
        env.connect(dryGain);
        env.connect(delay);

        osc.start(now);
        overtone.start(now);
        osc.stop(now + 4.0);
        overtone.stop(now + 4.0);
      }
      scheduleChime();
    }, wait);
  };

  scheduleChime();

  const cleanupNodes = () => {
    disposed = true;
    if (chimeTimer !== null) window.clearTimeout(chimeTimer);
    activeOscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore stopped oscillators
      }
    });
    try {
      breezeSource.stop();
      breezeSource.disconnect();
    } catch {
      // Ignore stopped buffer sources
    }
    try {
      masterGain.disconnect();
      dryGain.disconnect();
      wetGain.disconnect();
      delay.disconnect();
      delayFilter.disconnect();
      feedback.disconnect();
      padFilter.disconnect();
      padBus.disconnect();
      breezeFilter.disconnect();
      breezeGainNode.disconnect();
    } catch {
      // Ignore disconnect errors
    }
  };

  return { ctx, masterGain, cleanupNodes };
}

interface SeasonalAudioProps {
  playing: boolean;
  onPlayingChange: (next: boolean) => void;
  panelOpen: boolean;
  onPanelOpenChange: (open: boolean) => void;
  seasonSelection: SeasonSelection;
  onSeasonSelectionChange: (next: SeasonSelection) => void;
  ducked?: boolean;
}

export function SeasonalAudio({
  playing,
  onPlayingChange,
  panelOpen,
  onPanelOpenChange,
  seasonSelection,
  onSeasonSelectionChange,
  ducked = false,
}: SeasonalAudioProps) {
  const [volume, setVolume] = useState<number>(getInitialVolume);
  const [tabHidden, setTabHidden] = useState<boolean>(
    () => typeof document !== 'undefined' && document.visibilityState === 'hidden'
  );
  const [audioError, setAudioError] = useState('');

  const ctxRef = useRef<AudioContext | null>(null);
  const graphRef = useRef<AudioGraph | null>(null);
  const activeSeasonRef = useRef<SeasonId | null>(null);
  const pendingCleanupRef = useRef<Array<{ timer: number; graph: AudioGraph }>>([]);
  const panelRef = useRef<HTMLElement | null>(null);
  const [panelPaused, setPanelPaused] = useState(false);
  const [activityTick, setActivityTick] = useState(0);

  const detectedSeason = detectCurrentSeason();
  const activeSeason: SeasonId =
    seasonSelection === 'auto' ? detectedSeason : seasonSelection;
  const profile = SEASON_PROFILES[activeSeason];

  // Track visibility so sound smoothly rests while user is on another tab
  useEffect(() => {
    const onVisibility = () => setTabHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Persist preference choices
  useEffect(() => {
    try {
      window.localStorage.setItem(SEASON_PREF_KEY, seasonSelection);
    } catch {
      // Ignore storage errors
    }
  }, [seasonSelection]);

  useEffect(() => {
    try {
      window.localStorage.setItem(VOLUME_PREF_KEY, String(volume));
    } catch {
      // Ignore storage errors
    }
  }, [volume]);

  const shouldSound = playing && !ducked && !tabHidden;

  // Manage AudioContext lifecycle + crossfade cleanly when season switches
  useEffect(() => {
    if (!shouldSound) {
      if (graphRef.current && ctxRef.current) {
        const { masterGain } = graphRef.current;
        const now = ctxRef.current.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setTargetAtTime(0, now, 0.28);
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioCtx) {
      setAudioError('Ambient audio is not supported in this browser.');
      onPlayingChange(false);
      return;
    }

    setAudioError('');
    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    const ctx = ctxRef.current;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {
        setAudioError('Tap play again to enable audio in this browser.');
        onPlayingChange(false);
      });
    }

    // Rebuild graph only when season changes or on first start
    if (!graphRef.current || activeSeasonRef.current !== activeSeason) {
      const prevGraph = graphRef.current;
      if (prevGraph) {
        const now = ctx.currentTime;
        prevGraph.masterGain.gain.cancelScheduledValues(now);
        prevGraph.masterGain.gain.setTargetAtTime(0, now, 0.25);
        const timer = window.setTimeout(() => {
          prevGraph.cleanupNodes();
          pendingCleanupRef.current = pendingCleanupRef.current.filter(
            (entry) => entry.timer !== timer
          );
        }, 1200);
        pendingCleanupRef.current.push({ timer, graph: prevGraph });
      }
      graphRef.current = buildSeasonGraph(ctx, profile);
      activeSeasonRef.current = activeSeason;
    }

    const targetGain = Math.max(0, Math.min(1, volume)) * 0.34;
    const now = ctx.currentTime;
    graphRef.current.masterGain.gain.cancelScheduledValues(now);
    graphRef.current.masterGain.gain.setTargetAtTime(targetGain, now, 0.65);
  }, [shouldSound, activeSeason, profile, volume, onPlayingChange]);

  // Dispose audio resources on unmount
  useEffect(() => {
    return () => {
      pendingCleanupRef.current.forEach(({ timer, graph }) => {
        window.clearTimeout(timer);
        graph.cleanupNodes();
      });
      pendingCleanupRef.current = [];
      graphRef.current?.cleanupNodes();
      graphRef.current = null;
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);

  // Auto-collapse the soundscape panel after a quiet pause, or when clicking outside / pressing Escape
  useEffect(() => {
    if (!panelOpen) {
      setPanelPaused(false);
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onPanelOpenChange(false);
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (target.closest('[aria-label*="ambient sound"]')) return;
      onPanelOpenChange(false);
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);

    let timer: number | null = null;
    if (!panelPaused) {
      timer = window.setTimeout(() => {
        onPanelOpenChange(false);
      }, 3500);
    }

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [panelOpen, panelPaused, activityTick, onPanelOpenChange]);

  if (!panelOpen) return null;

  return (
    <aside
      ref={panelRef}
      aria-label="Seasonal ambient sound controls"
      onMouseEnter={() => setPanelPaused(true)}
      onMouseLeave={() => {
        setPanelPaused(false);
        setActivityTick((n) => n + 1);
      }}
      onFocusCapture={() => setPanelPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPanelPaused(false);
          setActivityTick((n) => n + 1);
        }
      }}
      className="no-print animate-fade-in fixed top-[72px] right-4 z-40 w-[292px] border border-[var(--border-strong)] bg-[var(--surface)]/95 p-4 text-[var(--ink)] shadow-lg backdrop-blur-xs sm:right-6 md:right-10"
    >
      <div role="status" aria-live="polite" className="sr-only">
        {playing
          ? ducked
            ? 'Ambient sound paused while voice navigation is listening.'
            : `Playing ${profile.label} ambient soundscape: ${profile.mood}.`
          : 'Ambient sound off.'}
      </div>

      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
            {profile.label} Soundscape
          </p>
          <p className="mt-0.5 text-[12px] text-[var(--ink-secondary)]">
            {profile.mood} · {profile.months}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onPanelOpenChange(false)}
          aria-label="Close ambient sound panel"
          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-3.5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => onPlayingChange(!playing)}
          aria-pressed={playing}
          className={`inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border px-3 py-1 text-[12px] font-medium transition-colors ${
            playing
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
              : 'border-[var(--border-strong)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
          }`}
        >
          {playing ? (
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{playing ? 'On' : 'Play'}</span>
        </button>

        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => {
            setVolume(Number(e.target.value));
            setActivityTick((n) => n + 1);
          }}
          aria-label="Ambient volume"
          className="h-1 flex-1 cursor-pointer accent-[var(--accent)]"
        />
      </div>

      {audioError && (
        <p className="mt-2.5 text-[11.5px] leading-snug text-[var(--ink-secondary)]">
          {audioError}
        </p>
      )}

      {playing && ducked && (
        <p className="mt-2.5 text-[11.5px] leading-snug text-[var(--ink-muted)]">
          Quietly paused while voice control is listening.
        </p>
      )}

      <div className="mt-3.5 border-t border-[var(--border)] pt-3">
        <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
          <span>Season</span>
          <button
            type="button"
            onClick={() => onSeasonSelectionChange('auto')}
            className={`cursor-pointer transition-colors ${
              seasonSelection === 'auto'
                ? 'font-semibold text-[var(--accent)]'
                : 'hover:text-[var(--ink)]'
            }`}
          >
            Auto ({SEASON_PROFILES[detectedSeason].label})
          </button>
        </div>

        <div className="mt-2 grid grid-cols-4 gap-1" role="group" aria-label="Choose seasonal soundscape">
          {SEASON_ORDER.map((id) => {
            const isSelected = activeSeason === id && seasonSelection !== 'auto';
            const isActiveAuto = activeSeason === id && seasonSelection === 'auto';
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onSeasonSelectionChange(id);
                  if (!playing) onPlayingChange(true);
                  setActivityTick((n) => n + 1);
                }}
                aria-pressed={activeSeason === id}
                className={`min-h-[30px] cursor-pointer rounded-sm border px-1.5 py-1 text-[11px] font-medium transition-colors ${
                  isSelected
                    ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]'
                    : isActiveAuto
                      ? 'border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--ink)]'
                      : 'border-[var(--border)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]'
                }`}
              >
                {SEASON_PROFILES[id].label}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
