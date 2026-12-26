import { useEffect, useRef } from 'react';
import type { EditionId } from '../data/portfolioData';

interface KineticBackdropProps {
  edition: EditionId;
}

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hueIndex: 0 | 1 | 2;
  phase: number;
}

interface SignalPulse {
  from: number;
  to: number;
  t: number;
  speed: number;
  hueIndex: 0 | 1 | 2;
}

export function KineticBackdrop({ edition }: KineticBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const styles = getComputedStyle(document.documentElement);
    const hues = [
      styles.getPropertyValue('--canvas-hue-1').trim() || '15, 35, 71',
      styles.getPropertyValue('--canvas-hue-2').trim() || '138, 103, 48',
      styles.getPropertyValue('--canvas-hue-3').trim() || '75, 92, 120',
    ];
    const lineAlphaBase =
      parseFloat(styles.getPropertyValue('--canvas-line-alpha').trim()) || 0.11;

    // Restrained, architectural density — crisp precision network, never cluttered
    const count = Math.min(Math.max(Math.floor((width * height) / 36000), 22), 42);
    const nodes: NodePoint[] = Array.from({ length: count }, (_, i) => ({
      x: (((i * 197.3 + 17) % 100) / 100) * width,
      y: (((i * 131.7 + 31) % 100) / 100) * height,
      vx: Math.sin(i * 2.1) * 0.14,
      vy: Math.cos(i * 1.7) * 0.12,
      r: 1.5 + (i % 3) * 0.5,
      hueIndex: (i % 3 === 0 ? 1 : i % 2 === 0 ? 0 : 2) as 0 | 1 | 2,
      phase: i * 0.9,
    }));

    const pulses: SignalPulse[] = [];
    const pointer = { x: -9999, y: -9999, active: false };

    const handleMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handleLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerleave', handleLeave, { passive: true });

    let frame = 0;
    let tick = 0;
    const maxDist = 178;

    const draw = () => {
      frame += 0.006;
      tick++;
      ctx.clearRect(0, 0, width, height);

      for (const n of nodes) {
        if (!reducedMotion) {
          n.x += n.vx + Math.sin(frame + n.phase) * 0.06;
          n.y += n.vy + Math.cos(frame * 0.8 + n.phase) * 0.05;

          if (pointer.active) {
            const dx = pointer.x - n.x;
            const dy = pointer.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 180 && dist > 16) {
              const force = (1 - dist / 180) * 0.16;
              n.x -= (dx / dist) * force;
              n.y -= (dy / dist) * force;
            }
          }

          if (n.x < -30) n.x = width + 30;
          if (n.x > width + 30) n.x = -30;
          if (n.y < -30) n.y = height + 30;
          if (n.y > height + 30) n.y = -30;
        }
      }

      const canSpawn = !reducedMotion && pulses.length < 7 && tick % 40 === 0;
      let spawned = false;

      // Crisp hairline strategic network connections
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const strength = 1 - dist / maxDist;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${hues[0]}, ${(strength * lineAlphaBase).toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();

            if (canSpawn && !spawned && strength > 0.35 && Math.random() < 0.14) {
              pulses.push({
                from: i,
                to: j,
                t: 0,
                speed: 0.008 + Math.random() * 0.006,
                hueIndex: 1,
              });
              spawned = true;
            }
          }
        }

        // Subtle pointer alignment line
        if (pointer.active && !reducedMotion) {
          const pdx = pointer.x - a.x;
          const pdy = pointer.y - a.y;
          const pDist = Math.hypot(pdx, pdy);
          if (pDist < 185) {
            const strength = 1 - pDist / 185;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${hues[1]}, ${(strength * 0.22).toFixed(3)})`;
            ctx.lineWidth = 0.75;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }

        // Crisp node point
        ctx.beginPath();
        ctx.fillStyle = `rgba(${hues[a.hueIndex]}, ${a.hueIndex === 1 ? '0.42' : '0.26'})`;
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rare, dignified brass/accent signal dots moving between nodes
      for (let k = pulses.length - 1; k >= 0; k--) {
        const p = pulses[k];
        p.t += p.speed;
        const a = nodes[p.from];
        const b = nodes[p.to];
        if (!a || !b || p.t >= 1 || Math.hypot(a.x - b.x, a.y - b.y) > maxDist * 1.15) {
          pulses.splice(k, 1);
          continue;
        }
        const px = a.x + (b.x - a.x) * p.t;
        const py = a.y + (b.y - a.y) * p.t;
        const fade = Math.sin(p.t * Math.PI);
        ctx.beginPath();
        ctx.fillStyle = `rgba(${hues[p.hueIndex]}, ${(fade * 0.55).toFixed(3)})`;
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerleave', handleLeave);
    };
  }, [edition]);

  return (
    <div
      aria-hidden="true"
      className="kinetic-backdrop pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle architectural tonal lighting — zero milky neon blur clouds */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 15% 10%, var(--wash-1), transparent 70%), radial-gradient(ellipse 60% 45% at 88% 85%, var(--wash-2), transparent 70%)',
        }}
      />

      {/* Fine precision architectural dot grid */}
      <div className="spatial-grid absolute inset-0 opacity-85" />

      {/* Delicate rotating architectural drafting ring in far right corner */}
      <svg
        viewBox="0 0 600 600"
        className="animate-orbit-slow absolute -right-[140px] top-[6vh] h-[540px] w-[540px] opacity-[0.14]"
      >
        <circle
          cx="300"
          cy="300"
          r="250"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="0.9"
          strokeDasharray="4 10"
        />
        <circle
          cx="300"
          cy="300"
          r="185"
          fill="none"
          stroke="var(--accent-2)"
          strokeWidth="0.7"
        />
      </svg>

      {/* Subtle strategic node network canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
