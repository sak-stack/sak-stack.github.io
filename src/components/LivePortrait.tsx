import { useEffect, useRef, useState } from 'react';

interface LivePortraitProps {
  src: string;
  alt: string;
  dark: boolean;
  motionEnabled: boolean;
}

interface EyeSpec {
  id: string;
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
  rotateDeg: number;
}

// Measured directly from the 1024x1024 graphite portrait eye openings
const PORTRAIT_EYES: EyeSpec[] = [
  {
    id: 'left-eye',
    leftPct: 39.8,
    topPct: 45.4,
    widthPct: 9.8,
    heightPct: 2.9,
    rotateDeg: -4.2,
  },
  {
    id: 'right-eye',
    leftPct: 62.2,
    topPct: 43.7,
    widthPct: 9.6,
    heightPct: 2.9,
    rotateDeg: -4.5,
  },
];

export function LivePortrait({ src, alt, dark, motionEnabled }: LivePortraitProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [gaze, setGaze] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const alive = motionEnabled && !reducedMotion;

  // Subtle pointer gaze tracking + graceful idle glance loop
  useEffect(() => {
    if (!alive) {
      setGaze({ x: 0, y: 0 });
      return;
    }

    let lastPointerAt = 0;
    const onPointerMove = (e: PointerEvent) => {
      const el = frameRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.51;
      const cy = rect.top + rect.height * 0.445;
      const dx = (e.clientX - cx) / Math.max(220, window.innerWidth * 0.42);
      const dy = (e.clientY - cy) / Math.max(180, window.innerHeight * 0.42);
      const clampedX = Math.max(-1, Math.min(1, dx));
      const clampedY = Math.max(-1, Math.min(1, dy));
      lastPointerAt = Date.now();
      setGaze({ x: clampedX * 18, y: clampedY * 11 });
    };

    // When pointer rests or on touch devices, gently look around every few seconds
    const idleSequence: Array<{ x: number; y: number }> = [
      { x: 0, y: 0 },
      { x: -12, y: 0 },
      { x: -12, y: 0 },
      { x: 12, y: -1 },
      { x: 0, y: 0 },
      { x: 7, y: 2 },
    ];
    let step = 0;
    const idleTimer = window.setInterval(() => {
      if (Date.now() - lastPointerAt < 3200) return;
      step = (step + 1) % idleSequence.length;
      setGaze(idleSequence[step]);
    }, 2100);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.clearInterval(idleTimer);
    };
  }, [alive]);

  const scleraBase = dark ? '#ece6da' : '#f4f1ea';
  const scleraEdge = dark ? '#cbc3b4' : '#d6d0c4';
  const lidColor = dark ? '#ddd6c7' : '#e6e1d7';

  return (
    <div ref={frameRef} className="relative h-full w-full select-none">
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        draggable={false}
        className="h-full w-full object-cover object-center"
      />

      {alive && (
        <div aria-hidden="true" className="no-print pointer-events-none absolute inset-0">
          {PORTRAIT_EYES.map((eye) => (
            <div
              key={eye.id}
              className="absolute overflow-hidden"
              style={{
                left: `${eye.leftPct}%`,
                top: `${eye.topPct}%`,
                width: `${eye.widthPct}%`,
                height: `${eye.heightPct}%`,
                transform: `translate(-50%, -50%) rotate(${eye.rotateDeg}deg)`,
                borderRadius: '52% 48% 50% 50% / 62% 58% 42% 38%',
                background: `radial-gradient(ellipse at 50% 58%, ${scleraBase} 45%, ${scleraEdge} 100%)`,
                boxShadow: 'inset 0 1.4px 1.6px rgba(20, 20, 20, 0.42), inset 0 -0.7px 1px rgba(30, 30, 30, 0.25)',
              }}
            >
              {/* Graphite-rendered moving iris, pupil & natural catchlight */}
              <div
                className="absolute left-1/2 top-1/2 h-[145%] w-[44%] transition-transform duration-300 ease-out"
                style={{
                  transform: `translate(calc(-50% + ${gaze.x}%), calc(-50% + ${gaze.y}%))`,
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle at 48% 48%, #0f0f0f 0%, #1c1c1b 38%, #343330 68%, #1e1d1b 100%)',
                }}
              >
                {/* Tiny paper highlight glint matching the original pencil sketch */}
                <span
                  className="absolute rounded-full bg-[#f7f3ea]"
                  style={{
                    left: '26%',
                    top: '28%',
                    width: '28%',
                    height: '28%',
                    opacity: 0.9,
                  }}
                />
              </div>

              {/* Occasional soft blinking upper eyelid drawn in matching graphite shading */}
              <div
                className="portrait-eye-lid absolute inset-x-0 top-0 h-full"
                style={{
                  background: `linear-gradient(to bottom, ${scleraEdge} 0%, ${lidColor} 78%, rgba(28, 28, 26, 0.85) 100%)`,
                  borderBottom: '1.25px solid rgba(26, 26, 24, 0.9)',
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
